import { useState, useCallback } from 'react';
import { useDuctapeContext } from '../context';
import { useQuery, QueryOptions, QueryResult } from './useQuery';
import { useMutation, MutationOptions, MutationResult } from './useMutation';
import { useSubscription, SubscriptionOptions, SubscriptionResult } from './useSubscription';
import type {
  IQueryOptions,
  IQueryResult,
  IInsertResult,
  IUpdateResult,
  IDeleteResult,
} from '@ductape/client';

/**
 * Database connection state
 */
export interface DatabaseConnectionState {
  /** Whether database is connected */
  isConnected: boolean;
  /** Whether connecting */
  isConnecting: boolean;
  /** Connection error */
  error: Error | null;
}

/**
 * Database connection result
 */
export interface UseDatabaseResult extends DatabaseConnectionState {
  /** Connect to database */
  connect: () => Promise<void>;
  /** Disconnect from database */
  disconnect: () => Promise<void>;
}

/**
 * Hook to manage database connection
 *
 * @example
 * ```tsx
 * function App() {
 *   const { isConnected, isConnecting, error, connect } = useDatabase('main');
 *
 *   useEffect(() => {
 *     connect();
 *   }, [connect]);
 *
 *   if (isConnecting) return <div>Connecting...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *   if (!isConnected) return <div>Disconnected</div>;
 *
 *   return <div>Connected to database!</div>;
 * }
 * ```
 */
export function useDatabase(database: string): UseDatabaseResult {
  const { client, isReady } = useDuctapeContext();

  const [state, setState] = useState<DatabaseConnectionState>({
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  const connect = useCallback(async () => {
    if (!isReady) return;

    setState((prev) => ({
      ...prev,
      isConnecting: true,
      error: null,
    }));

    try {
      await client.databases.connect({ database });
      setState({
        isConnected: true,
        isConnecting: false,
        error: null,
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({
        isConnected: false,
        isConnecting: false,
        error,
      });
    }
  }, [client, database, isReady]);

  const disconnect = useCallback(async () => {
    await client.databases.disconnect();
    setState({
      isConnected: false,
      isConnecting: false,
      error: null,
    });
  }, [client]);

  return {
    ...state,
    connect,
    disconnect,
  };
}

// ============================================
// DATABASE QUERY HOOKS
// ============================================

/**
 * Database query options - re-export from client for convenience
 */
export type DatabaseQueryOptions = IQueryOptions;

/**
 * Hook for database queries
 *
 * @example
 * ```tsx
 * function UsersList() {
 *   const { data, isLoading, error } = useDatabaseQuery(
 *     'users',
 *     { table: 'users', where: { active: true }, limit: 10 }
 *   );
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <ul>
 *       {data?.rows.map(user => (
 *         <li key={user.id}>{user.name}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useDatabaseQuery<T = Record<string, unknown>>(
  key: string | string[],
  queryOptions: IQueryOptions,
  hookOptions: QueryOptions<IQueryResult<T>> = {}
): QueryResult<IQueryResult<T>> {
  return useQuery(
    key,
    async (client) => {
      return client.databases.query<T>(queryOptions);
    },
    hookOptions
  );
}

// ============================================
// DATABASE MUTATION HOOKS
// ============================================

/**
 * Insert options
 */
export interface InsertInput<T = Record<string, unknown>> {
  table: string;
  data: T | T[];
}

/**
 * Hook for database inserts
 *
 * @example
 * ```tsx
 * function CreateUser() {
 *   const { mutate, isLoading } = useDatabaseInsert({
 *     onSuccess: () => console.log('User created!')
 *   });
 *
 *   return (
 *     <button
 *       onClick={() => mutate({ table: 'users', data: { name: 'John' } })}
 *       disabled={isLoading}
 *     >
 *       Create User
 *     </button>
 *   );
 * }
 * ```
 */
export function useDatabaseInsert<T extends Record<string, unknown> = Record<string, unknown>>(
  options: MutationOptions<IInsertResult<T>, InsertInput<T>> = {}
): MutationResult<IInsertResult<T>, InsertInput<T>> {
  return useMutation(
    async (client, { table, data }) => {
      return client.databases.insert<T>({ table, data: data as T | T[] });
    },
    options
  );
}

/**
 * Update options
 */
export interface UpdateInput {
  table: string;
  where: Record<string, unknown>;
  data: Record<string, unknown>;
}

/**
 * Hook for database updates
 */
export function useDatabaseUpdate<T extends Record<string, unknown> = Record<string, unknown>>(
  options: MutationOptions<IUpdateResult<T>, UpdateInput> = {}
): MutationResult<IUpdateResult<T>, UpdateInput> {
  return useMutation(
    async (client, { table, where, data }) => {
      return client.databases.update<T>({ table, where, data });
    },
    options
  );
}

/**
 * Delete options
 */
export interface DeleteInput {
  table: string;
  where: Record<string, unknown>;
}

/**
 * Hook for database deletes
 */
export function useDatabaseDelete(
  options: MutationOptions<IDeleteResult, DeleteInput> = {}
): MutationResult<IDeleteResult, DeleteInput> {
  return useMutation(
    async (client, { table, where }) => {
      return client.databases.delete({ table, where });
    },
    options
  );
}

// ============================================
// DATABASE SUBSCRIPTION HOOK
// ============================================

/**
 * Subscription options
 */
export interface DatabaseSubscriptionOptions {
  table: string;
  where?: Record<string, unknown>;
  select?: string[];
}

/**
 * Hook for database subscriptions (real-time updates)
 *
 * @example
 * ```tsx
 * function LiveUsers() {
 *   const { data, isSubscribed } = useDatabaseSubscription(
 *     { table: 'users', where: { status: 'online' } },
 *     { onData: (users) => console.log('Users updated:', users) }
 *   );
 *
 *   return (
 *     <div>
 *       <p>Subscribed: {isSubscribed ? 'Yes' : 'No'}</p>
 *       <ul>
 *         {data?.map(user => (
 *           <li key={user.id}>{user.name}</li>
 *         ))}
 *       </ul>
 *     </div>
 *   );
 * }
 * ```
 */
export function useDatabaseSubscription<T = Record<string, unknown>>(
  subscribeOptions: DatabaseSubscriptionOptions,
  hookOptions: SubscriptionOptions<T> = {}
): SubscriptionResult<T> {
  return useSubscription<T, DatabaseSubscriptionOptions>(
    (client, options, callback) => {
      return client.databases.subscribe<T>(options, callback);
    },
    subscribeOptions,
    hookOptions
  );
}

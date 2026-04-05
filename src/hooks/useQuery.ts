import { useState, useEffect, useCallback, useRef } from 'react';
import { useDuctapeContext } from '../context';

/**
 * Query state
 */
export interface QueryState<T> {
  /** Query result data */
  data: T | null;
  /** Whether query is loading */
  isLoading: boolean;
  /** Query error */
  error: Error | null;
  /** Whether data has been fetched at least once */
  isFetched: boolean;
  /** Whether query is currently refetching */
  isRefetching: boolean;
}

/**
 * Query options
 */
export interface QueryOptions<T> {
  /** Whether to enable the query */
  enabled?: boolean;
  /** Refetch interval in milliseconds */
  refetchInterval?: number;
  /** Refetch on window focus */
  refetchOnFocus?: boolean;
  /** Refetch on reconnect */
  refetchOnReconnect?: boolean;
  /** Initial data */
  initialData?: T;
  /** On success callback */
  onSuccess?: (data: T) => void;
  /** On error callback */
  onError?: (error: Error) => void;
  /** Stale time in milliseconds */
  staleTime?: number;
}

/**
 * Query result
 */
export interface QueryResult<T> extends QueryState<T> {
  /** Refetch the query */
  refetch: () => Promise<void>;
}

/**
 * Hook for data fetching with caching and automatic refetching
 *
 * @example
 * ```tsx
 * function UsersList() {
 *   const { data, isLoading, error, refetch } = useQuery(
 *     'users',
 *     async (client) => {
 *       await client.databases.connect({ database: 'main' });
 *       return client.databases.query({ table: 'users' });
 *     },
 *     { refetchInterval: 30000 }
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
export function useQuery<T>(
  key: string | string[],
  queryFn: (client: ReturnType<typeof useDuctapeContext>['client']) => Promise<T>,
  options: QueryOptions<T> = {}
): QueryResult<T> {
  const { client, isConnected, isReady } = useDuctapeContext();

  const {
    enabled = true,
    refetchInterval,
    refetchOnFocus = false,
    refetchOnReconnect = true,
    initialData,
    onSuccess,
    onError,
    staleTime = 0,
  } = options;

  const [state, setState] = useState<QueryState<T>>({
    data: initialData ?? null,
    isLoading: enabled,
    error: null,
    isFetched: false,
    isRefetching: false,
  });

  const lastFetchTime = useRef<number>(0);
  const queryKeyRef = useRef(typeof key === 'string' ? key : key.join(':'));
  const wasConnected = useRef(isConnected);
  const fetchDataRef = useRef<((isRefetch?: boolean) => Promise<void>) | null>(null);

  // Update query key ref
  useEffect(() => {
    queryKeyRef.current = typeof key === 'string' ? key : key.join(':');
  }, [key]);

  const fetchData = useCallback(
    async (isRefetch = false) => {
      if (!isReady) return;

      // Check stale time
      if (staleTime > 0 && Date.now() - lastFetchTime.current < staleTime) {
        return;
      }

      setState((prev) => ({
        ...prev,
        isLoading: !isRefetch && !prev.isFetched,
        isRefetching: isRefetch,
        error: null,
      }));

      try {
        const data = await queryFn(client);
        lastFetchTime.current = Date.now();

        setState((prev) => ({
          ...prev,
          data,
          isLoading: false,
          isRefetching: false,
          isFetched: true,
          error: null,
        }));

        onSuccess?.(data);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));

        setState((prev) => ({
          ...prev,
          isLoading: false,
          isRefetching: false,
          error,
        }));

        onError?.(error);
      }
    },
    [client, isReady, queryFn, onSuccess, onError, staleTime]
  );

  fetchDataRef.current = fetchData;

  const refetch = useCallback(async () => {
    await fetchData(true);
  }, [fetchData]);

  // Initial fetch: only when enabled, isReady, or key change (NOT fetchData – avoid infinite refetch loop)
  const stableKey = typeof key === 'string' ? key : key.join(':');
  useEffect(() => {
    if (enabled && isReady && fetchDataRef.current) {
      fetchDataRef.current();
    }
  }, [enabled, isReady, stableKey]);

  // Refetch interval
  useEffect(() => {
    if (!enabled || !refetchInterval || refetchInterval <= 0) return;

    const intervalId = setInterval(() => {
      fetchDataRef.current?.(true);
    }, refetchInterval);

    return () => clearInterval(intervalId);
  }, [enabled, refetchInterval]);

  // Refetch on focus
  useEffect(() => {
    if (!enabled || !refetchOnFocus) return;

    const handleFocus = () => {
      fetchDataRef.current?.(true);
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [enabled, refetchOnFocus]);

  // Refetch on reconnect
  useEffect(() => {
    if (!enabled || !refetchOnReconnect) return;

    if (isConnected && !wasConnected.current) {
      fetchDataRef.current?.(true);
    }

    wasConnected.current = isConnected;
  }, [enabled, refetchOnReconnect, isConnected]);

  return {
    ...state,
    refetch,
  };
}

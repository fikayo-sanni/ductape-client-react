import { useState, useCallback } from 'react';
import { useDuctapeContext } from '../context';

/**
 * Mutation state
 */
export interface MutationState<TData> {
  /** Mutation result data */
  data: TData | null;
  /** Whether mutation is in progress */
  isLoading: boolean;
  /** Mutation error */
  error: Error | null;
  /** Whether mutation was successful */
  isSuccess: boolean;
  /** Whether mutation failed */
  isError: boolean;
}

/**
 * Mutation options
 */
export interface MutationOptions<TData, TVariables> {
  /** On success callback */
  onSuccess?: (data: TData, variables: TVariables) => void;
  /** On error callback */
  onError?: (error: Error, variables: TVariables) => void;
  /** On settled callback (called after success or error) */
  onSettled?: (data: TData | null, error: Error | null, variables: TVariables) => void;
  /** On mutate callback (called before mutation) */
  onMutate?: (variables: TVariables) => void | Promise<void>;
}

/**
 * Mutation result
 */
export interface MutationResult<TData, TVariables> extends MutationState<TData> {
  /** Execute the mutation */
  mutate: (variables: TVariables) => void;
  /** Execute the mutation and return a promise */
  mutateAsync: (variables: TVariables) => Promise<TData>;
  /** Reset mutation state */
  reset: () => void;
}

/**
 * Hook for data mutations (create, update, delete)
 *
 * @example
 * ```tsx
 * function CreateUser() {
 *   const { mutate, isLoading, error } = useMutation(
 *     async (client, { name, email }) => {
 *       await client.databases.connect({ database: 'main' });
 *       return client.databases.insert({
 *         table: 'users',
 *         data: { name, email }
 *       });
 *     },
 *     {
 *       onSuccess: (data) => {
 *         console.log('User created:', data);
 *       }
 *     }
 *   );
 *
 *   const handleSubmit = (e) => {
 *     e.preventDefault();
 *     mutate({ name: 'John', email: 'john@example.com' });
 *   };
 *
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       <button type="submit" disabled={isLoading}>
 *         {isLoading ? 'Creating...' : 'Create User'}
 *       </button>
 *       {error && <p>Error: {error.message}</p>}
 *     </form>
 *   );
 * }
 * ```
 */
export function useMutation<TData, TVariables = void>(
  mutationFn: (
    client: ReturnType<typeof useDuctapeContext>['client'],
    variables: TVariables
  ) => Promise<TData>,
  options: MutationOptions<TData, TVariables> = {}
): MutationResult<TData, TVariables> {
  const { client } = useDuctapeContext();

  const { onSuccess, onError, onSettled, onMutate } = options;

  const [state, setState] = useState<MutationState<TData>>({
    data: null,
    isLoading: false,
    error: null,
    isSuccess: false,
    isError: false,
  });

  const reset = useCallback(() => {
    setState({
      data: null,
      isLoading: false,
      error: null,
      isSuccess: false,
      isError: false,
    });
  }, []);

  const mutateAsync = useCallback(
    async (variables: TVariables): Promise<TData> => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        isSuccess: false,
        isError: false,
      }));

      try {
        await onMutate?.(variables);

        const data = await mutationFn(client, variables);

        setState({
          data,
          isLoading: false,
          error: null,
          isSuccess: true,
          isError: false,
        });

        onSuccess?.(data, variables);
        onSettled?.(data, null, variables);

        return data;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));

        setState((prev) => ({
          ...prev,
          isLoading: false,
          error,
          isSuccess: false,
          isError: true,
        }));

        onError?.(error, variables);
        onSettled?.(null, error, variables);

        throw error;
      }
    },
    [client, mutationFn, onSuccess, onError, onSettled, onMutate]
  );

  const mutate = useCallback(
    (variables: TVariables) => {
      mutateAsync(variables).catch(() => {
        // Error is already handled in state
      });
    },
    [mutateAsync]
  );

  return {
    ...state,
    mutate,
    mutateAsync,
    reset,
  };
}

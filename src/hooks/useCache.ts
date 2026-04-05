import { useMutation, MutationOptions, MutationResult } from './useMutation';
import { useQuery, QueryOptions, QueryResult } from './useQuery';
import type { ICacheValue } from '@ductape/client';

/**
 * Cache get result
 */
export interface CacheGetResult {
  exists: boolean;
  value?: ICacheValue;
  ttl?: number;
}

/**
 * Cache get input
 */
export interface CacheGetInput {
  key: string;
}

/**
 * Hook for getting cached values
 *
 * @example
 * ```tsx
 * function CachedData() {
 *   const { data, isLoading, refetch } = useCacheGet('user-preferences', {
 *     staleTime: 60000, // 1 minute
 *   });
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!data?.exists) return <div>No cached data</div>;
 *
 *   return <div>{JSON.stringify(data.value)}</div>;
 * }
 * ```
 */
export function useCacheGet(
  key: string,
  options: QueryOptions<CacheGetResult> = {}
): QueryResult<CacheGetResult> {
  return useQuery(
    ['cache', key],
    async (client) => {
      return client.cache.get({ key }) as Promise<CacheGetResult>;
    },
    options
  );
}

/**
 * Cache set input
 */
export interface CacheSetInput {
  key: string;
  value: unknown;
  ttl?: number;
}

/**
 * Hook for setting cached values
 */
export function useCacheSet(
  options: MutationOptions<void, CacheSetInput> = {}
): MutationResult<void, CacheSetInput> {
  return useMutation(
    async (client, input) => {
      return client.cache.set(input);
    },
    options
  );
}

/**
 * Cache delete input
 */
export interface CacheDeleteInput {
  key: string;
}

/**
 * Hook for deleting cached values
 */
export function useCacheDelete(
  options: MutationOptions<boolean, CacheDeleteInput> = {}
): MutationResult<boolean, CacheDeleteInput> {
  return useMutation(
    async (client, input) => {
      return client.cache.delete(input);
    },
    options
  );
}

/**
 * Cache exists input
 */
export interface CacheExistsInput {
  key: string;
}

/**
 * Hook for checking cache existence
 */
export function useCacheExists(
  options: MutationOptions<boolean, CacheExistsInput> = {}
): MutationResult<boolean, CacheExistsInput> {
  return useMutation(
    async (client, input) => {
      return client.cache.exists(input);
    },
    options
  );
}

/**
 * Cache get many input
 */
export interface CacheGetManyInput {
  keys: string[];
}

/**
 * Hook for getting multiple cached values
 */
export function useCacheGetMany(
  options: MutationOptions<Record<string, ICacheValue | null>, CacheGetManyInput> = {}
): MutationResult<Record<string, ICacheValue | null>, CacheGetManyInput> {
  return useMutation(
    async (client, input) => {
      return client.cache.getMany(input);
    },
    options
  );
}

/**
 * Cache set many input
 */
export interface CacheSetManyInput {
  entries: Array<{ key: string; value: unknown; ttl?: number }>;
}

/**
 * Hook for setting multiple cached values
 */
export function useCacheSetMany(
  options: MutationOptions<void, CacheSetManyInput> = {}
): MutationResult<void, CacheSetManyInput> {
  return useMutation(
    async (client, input) => {
      return client.cache.setMany(input);
    },
    options
  );
}

/**
 * Cache delete many input
 */
export interface CacheDeleteManyInput {
  keys: string[];
}

/**
 * Hook for deleting multiple cached values
 */
export function useCacheDeleteMany(
  options: MutationOptions<number, CacheDeleteManyInput> = {}
): MutationResult<number, CacheDeleteManyInput> {
  return useMutation(
    async (client, input) => {
      return client.cache.deleteMany(input);
    },
    options
  );
}

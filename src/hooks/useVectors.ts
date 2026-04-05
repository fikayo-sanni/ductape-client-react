/**
 * Vector database hooks
 */

import { useState, useCallback } from 'react';
import { useDuctapeContext } from '../context';
import { useMutation, MutationOptions, MutationResult } from './useMutation';
import type {
  IUpsertVectorsResult,
  IQueryVectorsResult,
  IMetadataFilter,
} from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface VectorConnectionState {
  isConnected: boolean;
  vector: string | null;
  isConnecting: boolean;
  error: Error | null;
}

export interface UseVectorResult {
  connectionState: VectorConnectionState;
  connect: (vector: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

export interface VectorQueryInput {
  vector?: number[];
  text?: string;
  topK?: number;
  filter?: IMetadataFilter;
  namespace?: string;
  includeMetadata?: boolean;
  includeVectors?: boolean;
  product?: string;
  env?: string;
}

export interface VectorSearchInput {
  text: string;
  topK?: number;
  filter?: IMetadataFilter;
  namespace?: string;
  includeMetadata?: boolean;
  product?: string;
  env?: string;
}

export interface VectorUpsertInput {
  vectors: Array<{
    id: string;
    values: number[];
    metadata?: Record<string, unknown>;
  }>;
  namespace?: string;
  product?: string;
  env?: string;
}

export interface VectorDeleteInput {
  ids?: string[];
  filter?: IMetadataFilter;
  deleteAll?: boolean;
  namespace?: string;
  product?: string;
  env?: string;
}

export interface VectorFetchInput {
  ids: string[];
  namespace?: string;
  product?: string;
  env?: string;
}

export interface VectorFetchResult {
  vectors: Array<{
    id: string;
    values: number[];
    metadata?: Record<string, unknown>;
  }>;
}

export interface VectorStatsResult {
  totalVectors: number;
  dimensions: number;
  namespaces: string[];
  indexFullness?: number;
}

// ============================================
// HOOKS
// ============================================

/**
 * Hook for managing vector database connection
 */
export function useVector(): UseVectorResult {
  const { client } = useDuctapeContext();
  const [connectionState, setConnectionState] = useState<VectorConnectionState>({
    isConnected: false,
    vector: null,
    isConnecting: false,
    error: null,
  });

  const connect = useCallback(async (vector: string) => {
    if (!client) {
      throw new Error('Ductape client not available');
    }

    setConnectionState((prev) => ({
      ...prev,
      isConnecting: true,
      error: null,
    }));

    try {
      await client.vectors.connect({ vector });
      setConnectionState({
        isConnected: true,
        vector,
        isConnecting: false,
        error: null,
      });
    } catch (error) {
      setConnectionState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error : new Error('Failed to connect'),
      }));
      throw error;
    }
  }, [client]);

  const disconnect = useCallback(async () => {
    if (!client) return;

    try {
      await client.vectors.disconnect();
      setConnectionState({
        isConnected: false,
        vector: null,
        isConnecting: false,
        error: null,
      });
    } catch (error) {
      setConnectionState((prev) => ({
        ...prev,
        error: error instanceof Error ? error : new Error('Failed to disconnect'),
      }));
      throw error;
    }
  }, [client]);

  return {
    connectionState,
    connect,
    disconnect,
  };
}

/**
 * Hook for querying vectors by similarity
 */
export function useVectorQuery(
  options: MutationOptions<IQueryVectorsResult, VectorQueryInput> = {}
): MutationResult<IQueryVectorsResult, VectorQueryInput> {
  return useMutation(
    (client, input) => client.vectors.query(input),
    options
  );
}

/**
 * Hook for searching vectors by text
 */
export function useVectorSearch(
  options: MutationOptions<IQueryVectorsResult, VectorSearchInput> = {}
): MutationResult<IQueryVectorsResult, VectorSearchInput> {
  return useMutation(
    (client, input) => client.vectors.search(input),
    options
  );
}

/**
 * Hook for upserting vectors
 */
export function useVectorUpsert(
  options: MutationOptions<IUpsertVectorsResult, VectorUpsertInput> = {}
): MutationResult<IUpsertVectorsResult, VectorUpsertInput> {
  return useMutation(
    (client, input) => client.vectors.upsert(input),
    options
  );
}

/**
 * Hook for deleting vectors
 */
export function useVectorDelete(
  options: MutationOptions<{ deletedCount: number }, VectorDeleteInput> = {}
): MutationResult<{ deletedCount: number }, VectorDeleteInput> {
  return useMutation(
    (client, input) => client.vectors.delete(input),
    options
  );
}

/**
 * Hook for fetching vectors by ID
 */
export function useVectorFetch(
  options: MutationOptions<VectorFetchResult, VectorFetchInput> = {}
): MutationResult<VectorFetchResult, VectorFetchInput> {
  return useMutation(
    (client, input) => client.vectors.fetch(input),
    options
  );
}

/**
 * Hook for getting vector index stats
 */
export function useVectorStats(
  options: MutationOptions<VectorStatsResult, void> = {}
): MutationResult<VectorStatsResult, void> {
  return useMutation(
    (client) => client.vectors.getStats(),
    options
  );
}

/**
 * Hook for listing namespaces
 */
export function useVectorNamespaces(
  options: MutationOptions<string[], void> = {}
): MutationResult<string[], void> {
  return useMutation(
    (client) => client.vectors.listNamespaces(),
    options
  );
}

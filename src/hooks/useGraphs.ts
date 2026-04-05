/**
 * Graph database hooks
 */

import { useState, useCallback } from 'react';
import { useDuctapeContext } from '../context';
import { useMutation, MutationOptions, MutationResult } from './useMutation';
import { useSubscription, SubscriptionOptions, SubscriptionResult } from './useSubscription';
import type {
  IFindNodesResult,
  IUpdateNodeResult,
  IDeleteNodeResult,
  ICreateRelationshipResult,
  IUpdateRelationshipResult,
  IFindRelationshipsResult,
  ITraverseResult,
  IShortestPathResult,
} from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface GraphConnectionState {
  isConnected: boolean;
  graph: string | null;
  isConnecting: boolean;
  error: Error | null;
}

export interface UseGraphResult {
  connectionState: GraphConnectionState;
  connect: (graph: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

export interface GraphConnectInput {
  graph: string;
  product?: string;
  env?: string;
}

export interface CreateNodeInput {
  label: string;
  properties: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface CreateNodeResult {
  id: string | number;
  label: string;
  properties: Record<string, unknown>;
}

export interface UpdateNodeInput {
  label: string;
  id: string | number;
  properties: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface DeleteNodeInput {
  label: string;
  id: string | number;
  detach?: boolean;
  product?: string;
  env?: string;
}

export interface QueryNodesInput {
  label: string;
  where?: Record<string, unknown>;
  orderBy?: { property: string; direction: 'ASC' | 'DESC' }[];
  limit?: number;
  skip?: number;
  product?: string;
  env?: string;
}

export interface CreateRelationshipInput {
  type: string;
  from: { label: string; id: string | number };
  to: { label: string; id: string | number };
  properties?: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface UpdateRelationshipInput {
  type?: string;
  id: string | number;
  properties: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface DeleteRelationshipInput {
  type: string;
  id: string | number;
  product?: string;
  env?: string;
}

export interface QueryRelationshipsInput {
  type?: string;
  from?: { label: string; id: string | number };
  to?: { label: string; id: string | number };
  where?: Record<string, unknown>;
  limit?: number;
  product?: string;
  env?: string;
}

export interface TraverseInput {
  startNode: { label: string; id: string | number };
  relationship?: string | string[];
  direction?: 'outgoing' | 'incoming' | 'both';
  depth?: number;
  nodeFilter?: Record<string, unknown>;
  limit?: number;
  product?: string;
  env?: string;
}

export interface ShortestPathInput {
  from: { label: string; id: string | number };
  to: { label: string; id: string | number };
  relationship?: string | string[];
  maxDepth?: number;
  weightProperty?: string;
  product?: string;
  env?: string;
}

export interface GraphSubscriptionOptions {
  label: string;
  where?: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface GraphChangeEvent {
  type: 'node_created' | 'node_updated' | 'node_deleted' | 'relationship_created' | 'relationship_deleted';
  label?: string;
  relationshipType?: string;
  id: string | number;
  properties?: Record<string, unknown>;
}

// ============================================
// HOOKS
// ============================================

/**
 * Hook for managing graph database connection
 */
export function useGraph(): UseGraphResult {
  const { client } = useDuctapeContext();
  const [connectionState, setConnectionState] = useState<GraphConnectionState>({
    isConnected: false,
    graph: null,
    isConnecting: false,
    error: null,
  });

  const connect = useCallback(async (graph: string) => {
    if (!client) {
      throw new Error('Ductape client not available');
    }

    setConnectionState((prev) => ({
      ...prev,
      isConnecting: true,
      error: null,
    }));

    try {
      await client.graphs.connect({ graph });
      setConnectionState({
        isConnected: true,
        graph,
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
      await client.graphs.disconnect();
      setConnectionState({
        isConnected: false,
        graph: null,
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
 * Hook for creating nodes
 */
export function useCreateNode(
  options: MutationOptions<CreateNodeResult, CreateNodeInput> = {}
): MutationResult<CreateNodeResult, CreateNodeInput> {
  return useMutation(
    (client, input) => client.graphs.createNode(input),
    options
  );
}

/**
 * Hook for updating nodes
 */
export function useUpdateNode(
  options: MutationOptions<IUpdateNodeResult, UpdateNodeInput> = {}
): MutationResult<IUpdateNodeResult, UpdateNodeInput> {
  return useMutation(
    (client, input) => client.graphs.updateNode(input),
    options
  );
}

/**
 * Hook for deleting nodes
 */
export function useDeleteNode(
  options: MutationOptions<IDeleteNodeResult, DeleteNodeInput> = {}
): MutationResult<IDeleteNodeResult, DeleteNodeInput> {
  return useMutation(
    (client, input) => client.graphs.deleteNode(input),
    options
  );
}

/**
 * Hook for querying nodes
 */
export function useQueryNodes(
  options: MutationOptions<IFindNodesResult, QueryNodesInput> = {}
): MutationResult<IFindNodesResult, QueryNodesInput> {
  return useMutation(
    (client, input) => client.graphs.queryNodes(input),
    options
  );
}

/**
 * Hook for creating relationships
 */
export function useCreateRelationship(
  options: MutationOptions<ICreateRelationshipResult, CreateRelationshipInput> = {}
): MutationResult<ICreateRelationshipResult, CreateRelationshipInput> {
  return useMutation(
    (client, input) => client.graphs.createRelationship(input),
    options
  );
}

/**
 * Hook for updating relationships
 */
export function useUpdateRelationship(
  options: MutationOptions<IUpdateRelationshipResult, UpdateRelationshipInput> = {}
): MutationResult<IUpdateRelationshipResult, UpdateRelationshipInput> {
  return useMutation(
    (client, input) => client.graphs.updateRelationship(input),
    options
  );
}

/**
 * Hook for deleting relationships
 */
export function useDeleteRelationship(
  options: MutationOptions<void, DeleteRelationshipInput> = {}
): MutationResult<void, DeleteRelationshipInput> {
  return useMutation(
    (client, input) => client.graphs.deleteRelationship(input),
    options
  );
}

/**
 * Hook for querying relationships
 */
export function useQueryRelationships(
  options: MutationOptions<IFindRelationshipsResult, QueryRelationshipsInput> = {}
): MutationResult<IFindRelationshipsResult, QueryRelationshipsInput> {
  return useMutation(
    (client, input) => client.graphs.queryRelationships(input),
    options
  );
}

/**
 * Hook for traversing graph
 */
export function useTraverse(
  options: MutationOptions<ITraverseResult, TraverseInput> = {}
): MutationResult<ITraverseResult, TraverseInput> {
  return useMutation(
    (client, input) => client.graphs.traverse(input),
    options
  );
}

/**
 * Hook for finding shortest path
 */
export function useShortestPath(
  options: MutationOptions<IShortestPathResult, ShortestPathInput> = {}
): MutationResult<IShortestPathResult, ShortestPathInput> {
  return useMutation(
    (client, input) => client.graphs.shortestPath(input),
    options
  );
}

/**
 * Hook for subscribing to graph changes
 */
export function useGraphSubscription(
  subscribeOptions: GraphSubscriptionOptions,
  hookOptions: SubscriptionOptions<GraphChangeEvent> = {}
): SubscriptionResult<GraphChangeEvent> {
  return useSubscription(
    (client, options, callback) => client.graphs.subscribe(options, callback),
    subscribeOptions,
    hookOptions
  );
}

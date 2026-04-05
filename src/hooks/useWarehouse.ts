/**
 * Warehouse (cross-database) hooks
 */

import { useMutation, MutationOptions, MutationResult } from './useMutation';
import type { IWarehouseQuery, IDataSource } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface WarehouseQueryInput {
  query: IWarehouseQuery;
  product?: string;
  env?: string;
}

export interface WarehouseSelectInput {
  source: IDataSource;
  fields?: string[];
  where?: Record<string, unknown>;
  orderBy?: { field: string; direction: 'ASC' | 'DESC' }[];
  limit?: number;
  offset?: number;
  product?: string;
  env?: string;
}

export interface WarehouseInsertInput {
  source: IDataSource;
  data: Record<string, unknown> | Record<string, unknown>[];
  returning?: boolean;
  product?: string;
  env?: string;
}

export interface WarehouseUpdateInput {
  source: IDataSource;
  data: Record<string, unknown>;
  where: Record<string, unknown>;
  returning?: boolean;
  product?: string;
  env?: string;
}

export interface WarehouseDeleteInput {
  source: IDataSource;
  where: Record<string, unknown>;
  returning?: boolean;
  product?: string;
  env?: string;
}

export interface WarehouseUpsertInput {
  source: IDataSource;
  data: Record<string, unknown>;
  returning?: boolean;
  product?: string;
  env?: string;
}

export interface WarehouseTransactionInput {
  operations: Omit<IWarehouseQuery, 'transaction'>[];
  product?: string;
  env?: string;
}

export interface WarehouseResult<T = Record<string, unknown>> {
  data: T[];
  count?: number;
  meta?: {
    duration: number;
    sources: string[];
    joinStrategy?: string;
  };
}

// ============================================
// HOOKS
// ============================================

/**
 * Hook for executing unified warehouse queries
 */
export function useWarehouseQuery<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseQueryInput> = {}
): MutationResult<WarehouseResult<T>, WarehouseQueryInput> {
  return useMutation(
    (client, input) => client.warehouse.query<T>(input),
    options
  );
}

/**
 * Hook for selecting from a single data source
 */
export function useWarehouseSelect<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseSelectInput> = {}
): MutationResult<WarehouseResult<T>, WarehouseSelectInput> {
  return useMutation(
    (client, input) => client.warehouse.select<T>(input),
    options
  );
}

/**
 * Hook for inserting into a data source
 */
export function useWarehouseInsert<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseInsertInput> = {}
): MutationResult<WarehouseResult<T>, WarehouseInsertInput> {
  return useMutation(
    (client, input) => client.warehouse.insert<T>(input),
    options
  );
}

/**
 * Hook for updating in a data source
 */
export function useWarehouseUpdate<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseUpdateInput> = {}
): MutationResult<WarehouseResult<T>, WarehouseUpdateInput> {
  return useMutation(
    (client, input) => client.warehouse.update<T>(input),
    options
  );
}

/**
 * Hook for deleting from a data source
 */
export function useWarehouseDelete<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseDeleteInput> = {}
): MutationResult<WarehouseResult<T>, WarehouseDeleteInput> {
  return useMutation(
    (client, input) => client.warehouse.delete<T>(input),
    options
  );
}

/**
 * Hook for upserting into a data source
 */
export function useWarehouseUpsert<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseUpsertInput> = {}
): MutationResult<WarehouseResult<T>, WarehouseUpsertInput> {
  return useMutation(
    (client, input) => client.warehouse.upsert<T>(input),
    options
  );
}

/**
 * Hook for executing warehouse transactions
 */
export function useWarehouseTransaction<T = Record<string, unknown>>(
  options: MutationOptions<WarehouseResult<T>, WarehouseTransactionInput> = {}
): MutationResult<WarehouseResult<T>, WarehouseTransactionInput> {
  return useMutation(
    (client, input) => client.warehouse.transaction<T>(input),
    options
  );
}

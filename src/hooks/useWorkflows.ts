import { useMutation, MutationOptions, MutationResult } from './useMutation';
import { useQuery, QueryOptions, QueryResult } from './useQuery';
import { useSubscription, SubscriptionOptions, SubscriptionResult } from './useSubscription';
import type { IWorkflowExecutionResult } from '@ductape/client';

/**
 * Workflow execution input
 */
export interface WorkflowExecuteInput {
  workflow: string;
  input?: Record<string, unknown>;
  product?: string;
  env?: string;
}

/**
 * Workflow status
 */
export interface WorkflowStatus {
  executionId: string;
  workflow: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
  input?: Record<string, unknown>;
  output?: unknown;
  error?: string;
  currentStep?: string;
  startedAt: string;
  completedAt?: string;
}

/**
 * Workflow history event
 */
export interface WorkflowHistoryEvent {
  timestamp: string;
  type: 'started' | 'step_started' | 'step_completed' | 'step_failed' | 'signal_received' | 'completed' | 'failed' | 'cancelled';
  step?: string;
  data?: unknown;
  error?: string;
}

/**
 * Hook for executing workflows
 *
 * @example
 * ```tsx
 * function ProcessOrder() {
 *   const { mutate, isLoading, data } = useWorkflowExecute({
 *     onSuccess: (result) => console.log('Workflow started:', result.executionId)
 *   });
 *
 *   return (
 *     <button
 *       onClick={() => mutate({ workflow: 'process-order', input: { orderId: '123' } })}
 *       disabled={isLoading}
 *     >
 *       Process Order
 *     </button>
 *   );
 * }
 * ```
 */
export function useWorkflowExecute(
  options: MutationOptions<IWorkflowExecutionResult, WorkflowExecuteInput> = {}
): MutationResult<IWorkflowExecutionResult, WorkflowExecuteInput> {
  return useMutation(
    async (client, input) => {
      return client.workflows.execute(input);
    },
    options
  );
}

/**
 * Workflow status input
 */
export interface WorkflowStatusInput {
  workflow: string;
  executionId: string;
  product?: string;
  env?: string;
}

/**
 * Hook for getting workflow status
 */
export function useWorkflowStatus(
  statusOptions: WorkflowStatusInput,
  queryOptions: QueryOptions<WorkflowStatus> = {}
): QueryResult<WorkflowStatus> {
  return useQuery(
    ['workflow-status', statusOptions.workflow, statusOptions.executionId],
    async (client) => {
      return client.workflows.status(statusOptions) as Promise<WorkflowStatus>;
    },
    queryOptions
  );
}

/**
 * Workflow subscription options
 */
export interface WorkflowSubscriptionOptions {
  workflow: string;
  executionId: string;
  product?: string;
  env?: string;
}

/**
 * Workflow status event (from subscriptions)
 */
export interface WorkflowStatusEvent {
  executionId: string;
  workflow: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
  currentStep?: string;
  output?: unknown;
  error?: string;
}

/**
 * Hook for subscribing to workflow events
 */
export function useWorkflowSubscription(
  subscribeOptions: WorkflowSubscriptionOptions,
  hookOptions: SubscriptionOptions<WorkflowStatusEvent> = {}
): SubscriptionResult<WorkflowStatusEvent> {
  return useSubscription<WorkflowStatusEvent, WorkflowSubscriptionOptions>(
    (client, opts, callback) => {
      return client.workflows.subscribe(opts, callback);
    },
    subscribeOptions,
    hookOptions
  );
}

/**
 * Workflow signal input
 */
export interface WorkflowSignalInput {
  workflow: string;
  executionId: string;
  signal: string;
  data?: unknown;
  product?: string;
  env?: string;
}

/**
 * Hook for sending workflow signals
 */
export function useWorkflowSignal(
  options: MutationOptions<void, WorkflowSignalInput> = {}
): MutationResult<void, WorkflowSignalInput> {
  return useMutation(
    async (client, input) => {
      return client.workflows.signal(input);
    },
    options
  );
}

/**
 * Workflow cancel input
 */
export interface WorkflowCancelInput {
  workflow: string;
  executionId: string;
  reason?: string;
  product?: string;
  env?: string;
}

/**
 * Hook for cancelling workflows
 */
export function useWorkflowCancel(
  options: MutationOptions<void, WorkflowCancelInput> = {}
): MutationResult<void, WorkflowCancelInput> {
  return useMutation(
    async (client, input) => {
      return client.workflows.cancel(input);
    },
    options
  );
}

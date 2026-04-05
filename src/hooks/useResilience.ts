/**
 * Resilience (quotas and health) hooks
 */

import { useMutation, MutationOptions, MutationResult } from './useMutation';
import { useSubscription, SubscriptionOptions, SubscriptionResult } from './useSubscription';

// ============================================
// TYPES
// ============================================

// Quota types
export interface QuotaRunInput {
  tag: string;
  input: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface QuotaRunResult<T = unknown> {
  data: T;
  provider: string;
  latency: number;
  wasHealthy: boolean;
  retriesUsed: number;
}

export interface QuotaCheckInput {
  tag: string;
  identifier: string;
  amount?: number;
  product?: string;
  env?: string;
}

export interface QuotaStatusInput {
  tag: string;
  identifier: string;
  product?: string;
  env?: string;
}

export interface QuotaCheckResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetsAt: number;
  used: number;
}

export interface QuotaSubscribeOptions {
  tag: string;
  identifier: string;
  product?: string;
  env?: string;
}

export interface QuotaChangeEvent {
  tag: string;
  identifier: string;
  remaining: number;
  limit: number;
  resetsAt: number;
}

// Fallback types
export interface FallbackRunInput {
  tag: string;
  input: Record<string, unknown>;
  product?: string;
  env?: string;
}

export interface FallbackRunResult<T = unknown> {
  data: T;
  provider: string;
  latency: number;
  wasHealthy: boolean;
  providersTried: number;
}

// Health types
export interface HealthStatusInput {
  tag: string;
  product?: string;
  env?: string;
}

export interface HealthStatusResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastCheck: string;
  probes: Array<{
    name: string;
    status: 'healthy' | 'unhealthy';
    latency?: number;
    error?: string;
  }>;
}

export interface HealthSubscribeOptions {
  tag: string;
  product?: string;
  env?: string;
}

export interface HealthChangeEvent {
  tag: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastCheck: string;
}

// ============================================
// QUOTA HOOKS
// ============================================

/**
 * Hook for running a quota operation with weighted provider distribution
 *
 * @example
 * ```tsx
 * function PaymentProcessor() {
 *   const { mutate: processPayment, isLoading, data, error } = useQuotaRun({
 *     onSuccess: (result) => console.log(`Payment processed by ${result.provider}`)
 *   });
 *
 *   const handlePayment = (amount, currency) => {
 *     processPayment({
 *       tag: 'payment-quota',
 *       input: { amount, currency, customer: 'cus_123' }
 *     });
 *   };
 *
 *   return (
 *     <button onClick={() => handlePayment(1000, 'usd')} disabled={isLoading}>
 *       Process Payment
 *     </button>
 *   );
 * }
 * ```
 */
export function useQuotaRun<T = unknown>(
  options: MutationOptions<QuotaRunResult<T>, QuotaRunInput> = {}
): MutationResult<QuotaRunResult<T>, QuotaRunInput> {
  return useMutation(
    (client, input) => client.resilience.quotas.run<T>(input),
    options
  );
}

/**
 * Hook for checking and consuming quota
 */
export function useQuotaCheck(
  options: MutationOptions<QuotaCheckResult, QuotaCheckInput> = {}
): MutationResult<QuotaCheckResult, QuotaCheckInput> {
  return useMutation(
    (client, input) => client.resilience.quotas.check(input),
    options
  );
}

/**
 * Hook for getting quota status without consuming
 */
export function useQuotaStatus(
  options: MutationOptions<QuotaCheckResult, QuotaStatusInput> = {}
): MutationResult<QuotaCheckResult, QuotaStatusInput> {
  return useMutation(
    (client, input) => client.resilience.quotas.status(input),
    options
  );
}

/**
 * Hook for subscribing to quota changes
 */
export function useQuotaSubscription(
  subscribeOptions: QuotaSubscribeOptions,
  hookOptions: SubscriptionOptions<QuotaChangeEvent> = {}
): SubscriptionResult<QuotaChangeEvent> {
  return useSubscription(
    (client, options, callback) => client.resilience.quotas.subscribe(options, callback),
    subscribeOptions,
    hookOptions
  );
}

// ============================================
// FALLBACK HOOKS
// ============================================

/**
 * Hook for running a fallback operation with automatic failover
 *
 * @example
 * ```tsx
 * function EmailSender() {
 *   const { mutate: sendEmail, isLoading, data, error } = useFallbackRun({
 *     onSuccess: (result) => console.log(`Email sent via ${result.provider}`)
 *   });
 *
 *   const handleSendEmail = (to, subject, body) => {
 *     sendEmail({
 *       tag: 'email-fallback',
 *       input: { to, subject, body }
 *     });
 *   };
 *
 *   return (
 *     <button onClick={() => handleSendEmail('user@example.com', 'Hello', 'World')} disabled={isLoading}>
 *       Send Email
 *     </button>
 *   );
 * }
 * ```
 */
export function useFallbackRun<T = unknown>(
  options: MutationOptions<FallbackRunResult<T>, FallbackRunInput> = {}
): MutationResult<FallbackRunResult<T>, FallbackRunInput> {
  return useMutation(
    (client, input) => client.resilience.fallbacks.run<T>(input),
    options
  );
}

// ============================================
// HEALTH HOOKS
// ============================================

/**
 * Hook for getting health status
 */
export function useHealthStatus(
  options: MutationOptions<HealthStatusResult, HealthStatusInput> = {}
): MutationResult<HealthStatusResult, HealthStatusInput> {
  return useMutation(
    (client, input) => client.resilience.health.status(input),
    options
  );
}

/**
 * Hook for subscribing to health status changes
 */
export function useHealthSubscription(
  subscribeOptions: HealthSubscribeOptions,
  hookOptions: SubscriptionOptions<HealthChangeEvent> = {}
): SubscriptionResult<HealthChangeEvent> {
  return useSubscription(
    (client, options, callback) => client.resilience.health.subscribe(options, callback),
    subscribeOptions,
    hookOptions
  );
}

import { useState, useEffect, useCallback, useRef } from 'react';
import { useDuctapeContext } from '../context';
import type { ISubscription } from '@ductape/client';

/**
 * Subscription state
 */
export interface SubscriptionState<T> {
  /** Latest subscription data */
  data: T[] | null;
  /** Whether subscription is active */
  isSubscribed: boolean;
  /** Subscription error */
  error: Error | null;
}

/**
 * Subscription options
 */
export interface SubscriptionOptions<T> {
  /** Whether to enable the subscription */
  enabled?: boolean;
  /** On data callback */
  onData?: (data: T[]) => void;
  /** On error callback */
  onError?: (error: Error) => void;
  /** On subscribe callback */
  onSubscribe?: () => void;
  /** On unsubscribe callback */
  onUnsubscribe?: () => void;
}

/**
 * Subscription result
 */
export interface SubscriptionResult<T> extends SubscriptionState<T> {
  /** Manually unsubscribe */
  unsubscribe: () => void;
  /** Manually resubscribe */
  resubscribe: () => void;
}

/**
 * Generic subscription hook factory
 */
export function useSubscription<T, TOptions>(
  subscribeFn: (
    client: ReturnType<typeof useDuctapeContext>['client'],
    options: TOptions,
    callback: (data: T[]) => void
  ) => ISubscription,
  subscribeOptions: TOptions,
  hookOptions: SubscriptionOptions<T> = {}
): SubscriptionResult<T> {
  const { client, isConnected } = useDuctapeContext();

  const {
    enabled = true,
    onData,
    onError,
    onSubscribe,
    onUnsubscribe,
  } = hookOptions;

  const [state, setState] = useState<SubscriptionState<T>>({
    data: null,
    isSubscribed: false,
    error: null,
  });

  const subscriptionRef = useRef<ISubscription | null>(null);
  const optionsRef = useRef(subscribeOptions);

  // Update options ref
  useEffect(() => {
    optionsRef.current = subscribeOptions;
  }, [subscribeOptions]);

  const handleData = useCallback(
    (data: T[]) => {
      setState((prev) => ({
        ...prev,
        data,
        error: null,
      }));
      onData?.(data);
    },
    [onData]
  );

  const subscribe = useCallback(() => {
    if (!isConnected) return;

    try {
      subscriptionRef.current = subscribeFn(client, optionsRef.current, handleData);

      setState((prev) => ({
        ...prev,
        isSubscribed: true,
        error: null,
      }));

      onSubscribe?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState((prev) => ({
        ...prev,
        isSubscribed: false,
        error,
      }));
      onError?.(error);
    }
  }, [client, isConnected, subscribeFn, handleData, onSubscribe, onError]);

  const unsubscribe = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
      subscriptionRef.current = null;

      setState((prev) => ({
        ...prev,
        isSubscribed: false,
      }));

      onUnsubscribe?.();
    }
  }, [onUnsubscribe]);

  const resubscribe = useCallback(() => {
    unsubscribe();
    subscribe();
  }, [unsubscribe, subscribe]);

  // Subscribe/unsubscribe based on enabled and connection state
  useEffect(() => {
    if (enabled && isConnected) {
      subscribe();
    } else {
      unsubscribe();
    }

    return () => {
      unsubscribe();
    };
  }, [enabled, isConnected, subscribe, unsubscribe]);

  return {
    ...state,
    unsubscribe,
    resubscribe,
  };
}

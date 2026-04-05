/**
 * Message broker hooks
 */

import { useState, useCallback } from 'react';
import { useDuctapeContext } from '../context';
import { useMutation, MutationOptions, MutationResult } from './useMutation';
import { useSubscription, SubscriptionOptions, SubscriptionResult } from './useSubscription';
import type { IPublishResult } from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface BrokerConnectionState {
  isConnected: boolean;
  broker: string | null;
  isConnecting: boolean;
  error: Error | null;
}

export interface UseBrokerResult {
  connectionState: BrokerConnectionState;
  connect: (broker: string) => Promise<void>;
  disconnect: () => Promise<void>;
}

export interface BrokerPublishInput {
  /** Broker tag (required when not connected) */
  broker?: string;
  topic: string;
  message: unknown;
  headers?: Record<string, string>;
  key?: string;
  delay?: number;
  product?: string;
  env?: string;
  /** Session token (required when using publishable key). */
  session?: string;
}

export interface BrokerSubscribeOptions {
  topic: string;
  group?: string;
  product?: string;
  env?: string;
}

export interface BrokerMessage {
  topic: string;
  message: unknown;
  headers?: Record<string, string>;
  key?: string;
  timestamp: string;
  offset?: number;
  partition?: number;
}

// ============================================
// HOOKS
// ============================================

/**
 * Hook for managing message broker connection
 */
export function useBroker(): UseBrokerResult {
  const { client } = useDuctapeContext();
  const [connectionState, setConnectionState] = useState<BrokerConnectionState>({
    isConnected: false,
    broker: null,
    isConnecting: false,
    error: null,
  });

  const connect = useCallback(async (broker: string) => {
    if (!client) {
      throw new Error('Ductape client not available');
    }

    setConnectionState((prev) => ({
      ...prev,
      isConnecting: true,
      error: null,
    }));

    try {
      await client.brokers.connect({ broker });
      setConnectionState({
        isConnected: true,
        broker,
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
      await client.brokers.disconnect();
      setConnectionState({
        isConnected: false,
        broker: null,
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
 * Hook for publishing messages to a topic
 */
export function useBrokerPublish(
  options: MutationOptions<IPublishResult, BrokerPublishInput> = {}
): MutationResult<IPublishResult, BrokerPublishInput> {
  return useMutation(
    (client, input) => client.brokers.publish(input),
    options
  );
}

/**
 * Hook for subscribing to broker messages
 */
export function useBrokerSubscription(
  subscribeOptions: BrokerSubscribeOptions,
  hookOptions: SubscriptionOptions<BrokerMessage> = {}
): SubscriptionResult<BrokerMessage> {
  return useSubscription(
    (client, options, callback) => client.brokers.subscribe(options, callback),
    subscribeOptions,
    hookOptions
  );
}

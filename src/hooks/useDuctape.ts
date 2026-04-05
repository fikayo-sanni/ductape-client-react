import { useDuctapeContext } from '../context';
import type { Ductape, ConnectionState } from '@ductape/client';

/**
 * Result of useDuctape hook
 */
export interface UseDuctapeResult {
  /** The Ductape client instance */
  client: Ductape;
  /** Current WebSocket connection state */
  connectionState: ConnectionState;
  /** Whether WebSocket is connected */
  isConnected: boolean;
  /** Whether the client is ready to use */
  isReady: boolean;
  /** Connect to real-time service */
  connect: () => Promise<void>;
  /** Disconnect from real-time service */
  disconnect: () => void;
}

/**
 * Hook to access the Ductape client
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { client, isConnected, connect } = useDuctape();
 *
 *   useEffect(() => {
 *     if (!isConnected) {
 *       connect();
 *     }
 *   }, [isConnected, connect]);
 *
 *   return <div>Connected: {isConnected ? 'Yes' : 'No'}</div>;
 * }
 * ```
 */
export function useDuctape(): UseDuctapeResult {
  const context = useDuctapeContext();

  return {
    client: context.client,
    connectionState: context.connectionState,
    isConnected: context.isConnected,
    isReady: context.isReady,
    connect: context.connect,
    disconnect: context.disconnect,
  };
}

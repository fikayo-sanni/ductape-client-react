import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import {
  Ductape,
  IDuctapeClientConfig,
  ConnectionState,
} from '@ductape/client';

/**
 * Ductape context value
 */
export interface DuctapeContextValue {
  /** The Ductape client instance */
  client: Ductape;
  /** Current WebSocket connection state */
  connectionState: ConnectionState;
  /** Whether WebSocket is connected */
  isConnected: boolean;
  /** Connect to real-time service */
  connect: () => Promise<void>;
  /** Disconnect from real-time service */
  disconnect: () => void;
  /** Whether the client is ready to use */
  isReady: boolean;
}

const DuctapeContext = createContext<DuctapeContextValue | null>(null);

/**
 * Props for DuctapeProvider
 */
export interface DuctapeProviderProps {
  /** Ductape client configuration */
  config: IDuctapeClientConfig;
  /** Whether to auto-connect on mount */
  autoConnect?: boolean;
  /** Children to render */
  children: ReactNode;
  /** Callback when connection state changes */
  onConnectionChange?: (state: ConnectionState) => void;
  /** Callback when connected */
  onConnected?: () => void;
  /** Callback when disconnected */
  onDisconnected?: () => void;
  /** Callback on connection error */
  onError?: (error: Error) => void;
}

/**
 * DuctapeProvider - Provides Ductape client context to React components.
 * For frontend use only publishableKey is required (baseUrl, product, env are optional).
 *
 * @example
 * ```tsx
 * import { DuctapeProvider } from '@ductape/react';
 *
 * function App() {
 *   return (
 *     <DuctapeProvider
 *       config={{ publishableKey: import.meta.env.VITE_PUBLISHABLE_KEY }}
 *       autoConnect={false}
 *     >
 *       <MyApp />
 *     </DuctapeProvider>
 *   );
 * }
 * ```
 */
export function DuctapeProvider({
  config,
  autoConnect = false,
  children,
  onConnectionChange,
  onConnected,
  onDisconnected,
  onError,
}: DuctapeProviderProps) {
  // Create client instance (memoized based on config)
  const client = useMemo(() => {
    return new Ductape(config);
  }, [config.accessKey, config.publishableKey, config.baseUrl, config.wsUrl, config.product, config.env]);

  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [isReady, setIsReady] = useState(false);

  // Handle connection state changes
  useEffect(() => {
    const unsubscribe = client.onConnectionChange((event) => {
      setConnectionState(event.state);
      onConnectionChange?.(event.state);

      if (event.state === 'connected') {
        setIsReady(true);
        onConnected?.();
      } else if (event.state === 'disconnected') {
        onDisconnected?.();
      } else if (event.state === 'error' && event.error) {
        onError?.(event.error);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [client, onConnectionChange, onConnected, onDisconnected, onError]);

  // Auto-connect on mount if enabled
  useEffect(() => {
    if (autoConnect) {
      client.connect().catch((error) => {
        onError?.(error);
      });
    }

    // Mark as ready even without connection for non-realtime operations
    setIsReady(true);

    return () => {
      client.disconnect();
    };
  }, [client, autoConnect, onError]);

  const connect = useCallback(async () => {
    await client.connect();
  }, [client]);

  const disconnect = useCallback(() => {
    client.disconnect();
  }, [client]);

  const value = useMemo<DuctapeContextValue>(
    () => ({
      client,
      connectionState,
      isConnected: connectionState === 'connected',
      connect,
      disconnect,
      isReady,
    }),
    [client, connectionState, connect, disconnect, isReady]
  );

  return (
    <DuctapeContext.Provider value={value}>
      {children}
    </DuctapeContext.Provider>
  );
}

/**
 * Hook to access Ductape context
 *
 * @throws Error if used outside DuctapeProvider
 */
export function useDuctapeContext(): DuctapeContextValue {
  const context = useContext(DuctapeContext);

  if (!context) {
    throw new Error('useDuctapeContext must be used within a DuctapeProvider');
  }

  return context;
}

export { DuctapeContext };

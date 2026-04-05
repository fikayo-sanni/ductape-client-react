import { useCallback } from 'react';
import { useDuctapeContext } from '../context';
import { useMutation, MutationOptions, MutationResult } from './useMutation';
import type {
  ISessionResult,
  IVerifyResult,
  IListSessionsResult,
} from '@ductape/client';

/**
 * Session start input
 */
export interface SessionStartInput {
  tag: string;
  data?: Record<string, unknown>;
  identifier?: string;
  expiresIn?: number;
}

/**
 * Hook for starting sessions
 *
 * @example
 * ```tsx
 * function Login() {
 *   const { mutate, isLoading, data } = useSessionStart({
 *     onSuccess: (result) => {
 *       localStorage.setItem('token', result.token);
 *       localStorage.setItem('refreshToken', result.refreshToken);
 *     }
 *   });
 *
 *   const handleLogin = async (credentials) => {
 *     // Verify credentials first, then start session
 *     mutate({
 *       tag: 'user-session',
 *       data: { userId: credentials.userId, role: 'user' },
 *       identifier: credentials.userId
 *     });
 *   };
 *
 *   return <button onClick={() => handleLogin({ userId: '123' })}>Login</button>;
 * }
 * ```
 */
export function useSessionStart(
  options: MutationOptions<ISessionResult, SessionStartInput> = {}
): MutationResult<ISessionResult, SessionStartInput> {
  return useMutation(
    async (client, input) => {
      return client.sessions.start(input);
    },
    options
  );
}

/**
 * Session verify input
 */
export interface SessionVerifyInput {
  tag: string;
  token: string;
}

/**
 * Hook for verifying sessions
 */
export function useSessionVerify(
  options: MutationOptions<IVerifyResult, SessionVerifyInput> = {}
): MutationResult<IVerifyResult, SessionVerifyInput> {
  return useMutation(
    async (client, input) => {
      return client.sessions.verify(input);
    },
    options
  );
}

/**
 * Session refresh input
 */
export interface SessionRefreshInput {
  tag: string;
  refreshToken: string;
}

/**
 * Hook for refreshing sessions
 */
export function useSessionRefresh(
  options: MutationOptions<ISessionResult, SessionRefreshInput> = {}
): MutationResult<ISessionResult, SessionRefreshInput> {
  return useMutation(
    async (client, input) => {
      return client.sessions.refresh(input);
    },
    options
  );
}

/**
 * Session revoke input
 */
export interface SessionRevokeInput {
  tag: string;
  sessionId: string;
}

/**
 * Hook for revoking sessions
 */
export function useSessionRevoke(
  options: MutationOptions<void, SessionRevokeInput> = {}
): MutationResult<void, SessionRevokeInput> {
  return useMutation(
    async (client, input) => {
      return client.sessions.revoke(input);
    },
    options
  );
}

/**
 * Session revoke all input
 */
export interface SessionRevokeAllInput {
  tag: string;
  identifier: string;
  excludeCurrentSession?: string;
}

/**
 * Hook for revoking all sessions for a user
 */
export function useSessionRevokeAll(
  options: MutationOptions<{ revokedCount: number }, SessionRevokeAllInput> = {}
): MutationResult<{ revokedCount: number }, SessionRevokeAllInput> {
  return useMutation(
    async (client, input) => {
      return client.sessions.revokeAll(input);
    },
    options
  );
}

/**
 * Session list input
 */
export interface SessionListInput {
  tag: string;
  identifier?: string;
  limit?: number;
}

/**
 * Hook for listing active sessions
 */
export function useSessionList(
  options: MutationOptions<IListSessionsResult, SessionListInput> = {}
): MutationResult<IListSessionsResult, SessionListInput> {
  return useMutation(
    async (client, input) => {
      return client.sessions.listActive(input);
    },
    options
  );
}

/**
 * Auto-refresh configuration
 */
export interface AutoRefreshConfig {
  tag: string;
  refreshToken: string;
  refreshBefore?: number;
  onRefresh?: (result: ISessionResult) => void;
  onError?: (error: Error) => void;
}

/**
 * Hook for managing session auto-refresh
 *
 * @example
 * ```tsx
 * function AuthProvider({ children }) {
 *   const { enableAutoRefresh, stopAutoRefresh, currentToken, setToken } = useSessionAutoRefresh();
 *
 *   useEffect(() => {
 *     const storedToken = localStorage.getItem('token');
 *     const refreshToken = localStorage.getItem('refreshToken');
 *
 *     if (storedToken && refreshToken) {
 *       setToken(storedToken);
 *       enableAutoRefresh({
 *         tag: 'user-session',
 *         refreshToken,
 *         onRefresh: (result) => {
 *           localStorage.setItem('token', result.token);
 *           localStorage.setItem('refreshToken', result.refreshToken);
 *         }
 *       });
 *     }
 *
 *     return () => stopAutoRefresh();
 *   }, []);
 *
 *   return children;
 * }
 * ```
 */
export function useSessionAutoRefresh() {
  const { client } = useDuctapeContext();

  const enableAutoRefresh = useCallback(
    (config: AutoRefreshConfig) => {
      client.sessions.enableAutoRefresh(config);
    },
    [client]
  );

  const stopAutoRefresh = useCallback(() => {
    client.sessions.stopAutoRefresh();
  }, [client]);

  const setToken = useCallback(
    (token: string) => {
      client.sessions.setCurrentToken(token);
    },
    [client]
  );

  const getCurrentToken = useCallback(() => {
    return client.sessions.getCurrentToken();
  }, [client]);

  return {
    enableAutoRefresh,
    stopAutoRefresh,
    setToken,
    getCurrentToken,
  };
}

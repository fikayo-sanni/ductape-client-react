import { useCallback } from 'react';
import { useDuctapeContext } from '../context';
import { useMutation, MutationOptions, MutationResult } from './useMutation';
import type {
  IShareCredentialsConfig,
  IOAuthConfig,
} from '@ductape/client';

/**
 * Action run input
 */
export interface ActionRunInput {
  app: string;
  action: string;
  input?: Record<string, unknown>;
  /** Session token (required when using publishable key). */
  session?: string;
}

/**
 * Action result
 */
export interface ActionResult {
  data: unknown;
  statusCode?: number;
  headers?: Record<string, string>;
  meta?: {
    duration: number;
    cached: boolean;
  };
}

/**
 * Use actions result
 */
export interface UseActionsResult {
  /** Share credentials for an app */
  share: (config: Omit<IShareCredentialsConfig, 'product' | 'env'> & { product?: string; env?: string }) => void;
  /** Register OAuth configuration */
  oauth: (config: Omit<IOAuthConfig, 'product' | 'env'> & { product?: string; env?: string }) => Promise<void>;
  /** Check if shared credentials exist */
  hasSharedCredentials: (app: string, product?: string, env?: string) => boolean;
  /** Check if OAuth is configured */
  hasOAuth: (app: string, product?: string, env?: string) => boolean;
  /** Remove shared credentials */
  removeSharedCredentials: (app: string, product?: string, env?: string) => boolean;
  /** Remove OAuth configuration */
  removeOAuth: (app: string, product?: string, env?: string) => boolean;
}

/**
 * Hook for action credential management
 *
 * @example
 * ```tsx
 * function AppSetup() {
 *   const { share, oauth } = useActions();
 *
 *   useEffect(() => {
 *     // Share static credentials
 *     share({
 *       app: 'stripe',
 *       credentials: { 'headers:Authorization': 'Bearer sk_xxx' }
 *     });
 *
 *     // Or setup OAuth
 *     oauth({
 *       app: 'salesforce',
 *       tokens: { accessToken: 'xxx', refreshToken: 'yyy' },
 *       expiresIn: 3600,
 *       credentials: (tokens) => ({ 'headers:Authorization': `Bearer ${tokens.accessToken}` }),
 *       onExpiry: async (tokens) => {
 *         // Refresh tokens...
 *         return { tokens: { accessToken: 'new' }, expiresIn: 3600 };
 *       }
 *     });
 *   }, []);
 *
 *   return <div>Credentials configured</div>;
 * }
 * ```
 */
export function useActions(): UseActionsResult {
  const { client } = useDuctapeContext();

  const share = useCallback(
    (config: Omit<IShareCredentialsConfig, 'product' | 'env'> & { product?: string; env?: string }) => {
      // TypeScript workaround - the service handles defaults
      client.actions.share(config as IShareCredentialsConfig);
    },
    [client]
  );

  const oauth = useCallback(
    async (config: Omit<IOAuthConfig, 'product' | 'env'> & { product?: string; env?: string }) => {
      await client.actions.oauth(config as IOAuthConfig);
    },
    [client]
  );

  const hasSharedCredentials = useCallback(
    (app: string, product?: string, env?: string) => {
      const p = product || '';
      const e = env || '';
      return client.actions.hasSharedCredentials(p, app, e);
    },
    [client]
  );

  const hasOAuth = useCallback(
    (app: string, product?: string, env?: string) => {
      const p = product || '';
      const e = env || '';
      return client.actions.hasOAuth(p, app, e);
    },
    [client]
  );

  const removeSharedCredentials = useCallback(
    (app: string, product?: string, env?: string) => {
      const p = product || '';
      const e = env || '';
      return client.actions.removeSharedCredentials(p, app, e);
    },
    [client]
  );

  const removeOAuth = useCallback(
    (app: string, product?: string, env?: string) => {
      const p = product || '';
      const e = env || '';
      return client.actions.removeOAuth(p, app, e);
    },
    [client]
  );

  return {
    share,
    oauth,
    hasSharedCredentials,
    hasOAuth,
    removeSharedCredentials,
    removeOAuth,
  };
}

/**
 * Hook for running actions
 *
 * @example
 * ```tsx
 * function CreateCharge() {
 *   const { mutate, isLoading, data, error } = useActionRun({
 *     onSuccess: (result) => console.log('Charge created:', result)
 *   });
 *
 *   return (
 *     <button
 *       onClick={() => mutate({
 *         app: 'stripe',
 *         action: 'create-charge',
 *         input: { 'body:amount': 1000, 'body:currency': 'usd' }
 *       })}
 *       disabled={isLoading}
 *     >
 *       Create Charge
 *     </button>
 *   );
 * }
 * ```
 */
export function useActionRun(
  options: MutationOptions<ActionResult, ActionRunInput> = {}
): MutationResult<ActionResult, ActionRunInput> {
  return useMutation(
    async (client, { app, action, input, session }) => {
      return client.actions.run({ app, action, input, session }) as Promise<ActionResult>;
    },
    options
  );
}

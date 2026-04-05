import * as react_jsx_runtime from 'react/jsx-runtime';
import * as react from 'react';
import { ReactNode } from 'react';
import { IDuctapeClientConfig, ConnectionState, Ductape, ISubscription, IQueryOptions, IQueryResult, IInsertResult, IUpdateResult, IDeleteResult, IShareCredentialsConfig, IOAuthConfig, IWorkflowExecutionResult, IAgentExecutionResult, IAgentStreamEvent, IAgentState, IStorageResult, IDownloadResult, IListFilesResult, ISignedUrlResult, ISessionResult, IVerifyResult, IListSessionsResult, ICacheValue, IUpdateNodeResult, IDeleteNodeResult, IFindNodesResult, ICreateRelationshipResult, IUpdateRelationshipResult, IFindRelationshipsResult, ITraverseResult, IShortestPathResult, IQueryVectorsResult, IMetadataFilter, IUpsertVectorsResult, IPublishResult, IWarehouseQuery, IDataSource } from '@ductape/client';
export { ConnectionState, IConnectionStateEvent, IDuctapeClientConfig, ISubscription } from '@ductape/client';

/**
 * Ductape context value
 */
interface DuctapeContextValue {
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
declare const DuctapeContext: react.Context<DuctapeContextValue | null>;
/**
 * Props for DuctapeProvider
 */
interface DuctapeProviderProps {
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
declare function DuctapeProvider({ config, autoConnect, children, onConnectionChange, onConnected, onDisconnected, onError, }: DuctapeProviderProps): react_jsx_runtime.JSX.Element;
/**
 * Hook to access Ductape context
 *
 * @throws Error if used outside DuctapeProvider
 */
declare function useDuctapeContext(): DuctapeContextValue;

/**
 * Result of useDuctape hook
 */
interface UseDuctapeResult {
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
declare function useDuctape(): UseDuctapeResult;

/**
 * Query state
 */
interface QueryState<T> {
    /** Query result data */
    data: T | null;
    /** Whether query is loading */
    isLoading: boolean;
    /** Query error */
    error: Error | null;
    /** Whether data has been fetched at least once */
    isFetched: boolean;
    /** Whether query is currently refetching */
    isRefetching: boolean;
}
/**
 * Query options
 */
interface QueryOptions<T> {
    /** Whether to enable the query */
    enabled?: boolean;
    /** Refetch interval in milliseconds */
    refetchInterval?: number;
    /** Refetch on window focus */
    refetchOnFocus?: boolean;
    /** Refetch on reconnect */
    refetchOnReconnect?: boolean;
    /** Initial data */
    initialData?: T;
    /** On success callback */
    onSuccess?: (data: T) => void;
    /** On error callback */
    onError?: (error: Error) => void;
    /** Stale time in milliseconds */
    staleTime?: number;
}
/**
 * Query result
 */
interface QueryResult<T> extends QueryState<T> {
    /** Refetch the query */
    refetch: () => Promise<void>;
}
/**
 * Hook for data fetching with caching and automatic refetching
 *
 * @example
 * ```tsx
 * function UsersList() {
 *   const { data, isLoading, error, refetch } = useQuery(
 *     'users',
 *     async (client) => {
 *       await client.databases.connect({ database: 'main' });
 *       return client.databases.query({ table: 'users' });
 *     },
 *     { refetchInterval: 30000 }
 *   );
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <ul>
 *       {data?.rows.map(user => (
 *         <li key={user.id}>{user.name}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
declare function useQuery<T>(key: string | string[], queryFn: (client: ReturnType<typeof useDuctapeContext>['client']) => Promise<T>, options?: QueryOptions<T>): QueryResult<T>;

/**
 * Mutation state
 */
interface MutationState<TData> {
    /** Mutation result data */
    data: TData | null;
    /** Whether mutation is in progress */
    isLoading: boolean;
    /** Mutation error */
    error: Error | null;
    /** Whether mutation was successful */
    isSuccess: boolean;
    /** Whether mutation failed */
    isError: boolean;
}
/**
 * Mutation options
 */
interface MutationOptions<TData, TVariables> {
    /** On success callback */
    onSuccess?: (data: TData, variables: TVariables) => void;
    /** On error callback */
    onError?: (error: Error, variables: TVariables) => void;
    /** On settled callback (called after success or error) */
    onSettled?: (data: TData | null, error: Error | null, variables: TVariables) => void;
    /** On mutate callback (called before mutation) */
    onMutate?: (variables: TVariables) => void | Promise<void>;
}
/**
 * Mutation result
 */
interface MutationResult<TData, TVariables> extends MutationState<TData> {
    /** Execute the mutation */
    mutate: (variables: TVariables) => void;
    /** Execute the mutation and return a promise */
    mutateAsync: (variables: TVariables) => Promise<TData>;
    /** Reset mutation state */
    reset: () => void;
}
/**
 * Hook for data mutations (create, update, delete)
 *
 * @example
 * ```tsx
 * function CreateUser() {
 *   const { mutate, isLoading, error } = useMutation(
 *     async (client, { name, email }) => {
 *       await client.databases.connect({ database: 'main' });
 *       return client.databases.insert({
 *         table: 'users',
 *         data: { name, email }
 *       });
 *     },
 *     {
 *       onSuccess: (data) => {
 *         console.log('User created:', data);
 *       }
 *     }
 *   );
 *
 *   const handleSubmit = (e) => {
 *     e.preventDefault();
 *     mutate({ name: 'John', email: 'john@example.com' });
 *   };
 *
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       <button type="submit" disabled={isLoading}>
 *         {isLoading ? 'Creating...' : 'Create User'}
 *       </button>
 *       {error && <p>Error: {error.message}</p>}
 *     </form>
 *   );
 * }
 * ```
 */
declare function useMutation<TData, TVariables = void>(mutationFn: (client: ReturnType<typeof useDuctapeContext>['client'], variables: TVariables) => Promise<TData>, options?: MutationOptions<TData, TVariables>): MutationResult<TData, TVariables>;

/**
 * Subscription state
 */
interface SubscriptionState<T> {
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
interface SubscriptionOptions<T> {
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
interface SubscriptionResult<T> extends SubscriptionState<T> {
    /** Manually unsubscribe */
    unsubscribe: () => void;
    /** Manually resubscribe */
    resubscribe: () => void;
}
/**
 * Generic subscription hook factory
 */
declare function useSubscription<T, TOptions>(subscribeFn: (client: ReturnType<typeof useDuctapeContext>['client'], options: TOptions, callback: (data: T[]) => void) => ISubscription, subscribeOptions: TOptions, hookOptions?: SubscriptionOptions<T>): SubscriptionResult<T>;

/**
 * Database connection state
 */
interface DatabaseConnectionState {
    /** Whether database is connected */
    isConnected: boolean;
    /** Whether connecting */
    isConnecting: boolean;
    /** Connection error */
    error: Error | null;
}
/**
 * Database connection result
 */
interface UseDatabaseResult extends DatabaseConnectionState {
    /** Connect to database */
    connect: () => Promise<void>;
    /** Disconnect from database */
    disconnect: () => Promise<void>;
}
/**
 * Hook to manage database connection
 *
 * @example
 * ```tsx
 * function App() {
 *   const { isConnected, isConnecting, error, connect } = useDatabase('main');
 *
 *   useEffect(() => {
 *     connect();
 *   }, [connect]);
 *
 *   if (isConnecting) return <div>Connecting...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *   if (!isConnected) return <div>Disconnected</div>;
 *
 *   return <div>Connected to database!</div>;
 * }
 * ```
 */
declare function useDatabase(database: string): UseDatabaseResult;
/**
 * Database query options - re-export from client for convenience
 */
type DatabaseQueryOptions = IQueryOptions;
/**
 * Hook for database queries
 *
 * @example
 * ```tsx
 * function UsersList() {
 *   const { data, isLoading, error } = useDatabaseQuery(
 *     'users',
 *     { table: 'users', where: { active: true }, limit: 10 }
 *   );
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <ul>
 *       {data?.rows.map(user => (
 *         <li key={user.id}>{user.name}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
declare function useDatabaseQuery<T = Record<string, unknown>>(key: string | string[], queryOptions: IQueryOptions, hookOptions?: QueryOptions<IQueryResult<T>>): QueryResult<IQueryResult<T>>;
/**
 * Insert options
 */
interface InsertInput<T = Record<string, unknown>> {
    table: string;
    data: T | T[];
}
/**
 * Hook for database inserts
 *
 * @example
 * ```tsx
 * function CreateUser() {
 *   const { mutate, isLoading } = useDatabaseInsert({
 *     onSuccess: () => console.log('User created!')
 *   });
 *
 *   return (
 *     <button
 *       onClick={() => mutate({ table: 'users', data: { name: 'John' } })}
 *       disabled={isLoading}
 *     >
 *       Create User
 *     </button>
 *   );
 * }
 * ```
 */
declare function useDatabaseInsert<T extends Record<string, unknown> = Record<string, unknown>>(options?: MutationOptions<IInsertResult<T>, InsertInput<T>>): MutationResult<IInsertResult<T>, InsertInput<T>>;
/**
 * Update options
 */
interface UpdateInput {
    table: string;
    where: Record<string, unknown>;
    data: Record<string, unknown>;
}
/**
 * Hook for database updates
 */
declare function useDatabaseUpdate<T extends Record<string, unknown> = Record<string, unknown>>(options?: MutationOptions<IUpdateResult<T>, UpdateInput>): MutationResult<IUpdateResult<T>, UpdateInput>;
/**
 * Delete options
 */
interface DeleteInput {
    table: string;
    where: Record<string, unknown>;
}
/**
 * Hook for database deletes
 */
declare function useDatabaseDelete(options?: MutationOptions<IDeleteResult, DeleteInput>): MutationResult<IDeleteResult, DeleteInput>;
/**
 * Subscription options
 */
interface DatabaseSubscriptionOptions {
    table: string;
    where?: Record<string, unknown>;
    select?: string[];
}
/**
 * Hook for database subscriptions (real-time updates)
 *
 * @example
 * ```tsx
 * function LiveUsers() {
 *   const { data, isSubscribed } = useDatabaseSubscription(
 *     { table: 'users', where: { status: 'online' } },
 *     { onData: (users) => console.log('Users updated:', users) }
 *   );
 *
 *   return (
 *     <div>
 *       <p>Subscribed: {isSubscribed ? 'Yes' : 'No'}</p>
 *       <ul>
 *         {data?.map(user => (
 *           <li key={user.id}>{user.name}</li>
 *         ))}
 *       </ul>
 *     </div>
 *   );
 * }
 * ```
 */
declare function useDatabaseSubscription<T = Record<string, unknown>>(subscribeOptions: DatabaseSubscriptionOptions, hookOptions?: SubscriptionOptions<T>): SubscriptionResult<T>;

/**
 * Action run input
 */
interface ActionRunInput {
    app: string;
    action: string;
    input?: Record<string, unknown>;
    /** Session token (required when using publishable key). */
    session?: string;
}
/**
 * Action result
 */
interface ActionResult {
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
interface UseActionsResult {
    /** Share credentials for an app */
    share: (config: Omit<IShareCredentialsConfig, 'product' | 'env'> & {
        product?: string;
        env?: string;
    }) => void;
    /** Register OAuth configuration */
    oauth: (config: Omit<IOAuthConfig, 'product' | 'env'> & {
        product?: string;
        env?: string;
    }) => Promise<void>;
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
declare function useActions(): UseActionsResult;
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
declare function useActionRun(options?: MutationOptions<ActionResult, ActionRunInput>): MutationResult<ActionResult, ActionRunInput>;

/**
 * Workflow execution input
 */
interface WorkflowExecuteInput {
    workflow: string;
    input?: Record<string, unknown>;
    product?: string;
    env?: string;
}
/**
 * Workflow status
 */
interface WorkflowStatus {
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
interface WorkflowHistoryEvent {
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
declare function useWorkflowExecute(options?: MutationOptions<IWorkflowExecutionResult, WorkflowExecuteInput>): MutationResult<IWorkflowExecutionResult, WorkflowExecuteInput>;
/**
 * Workflow status input
 */
interface WorkflowStatusInput {
    workflow: string;
    executionId: string;
    product?: string;
    env?: string;
}
/**
 * Hook for getting workflow status
 */
declare function useWorkflowStatus(statusOptions: WorkflowStatusInput, queryOptions?: QueryOptions<WorkflowStatus>): QueryResult<WorkflowStatus>;
/**
 * Workflow subscription options
 */
interface WorkflowSubscriptionOptions {
    workflow: string;
    executionId: string;
    product?: string;
    env?: string;
}
/**
 * Workflow status event (from subscriptions)
 */
interface WorkflowStatusEvent {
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
declare function useWorkflowSubscription(subscribeOptions: WorkflowSubscriptionOptions, hookOptions?: SubscriptionOptions<WorkflowStatusEvent>): SubscriptionResult<WorkflowStatusEvent>;
/**
 * Workflow signal input
 */
interface WorkflowSignalInput {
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
declare function useWorkflowSignal(options?: MutationOptions<void, WorkflowSignalInput>): MutationResult<void, WorkflowSignalInput>;
/**
 * Workflow cancel input
 */
interface WorkflowCancelInput {
    workflow: string;
    executionId: string;
    reason?: string;
    product?: string;
    env?: string;
}
/**
 * Hook for cancelling workflows
 */
declare function useWorkflowCancel(options?: MutationOptions<void, WorkflowCancelInput>): MutationResult<void, WorkflowCancelInput>;

/**
 * Agent run input
 */
interface AgentRunInput {
    tag: string;
    input?: Record<string, unknown>;
    sessionId?: string;
}
/**
 * Hook for running agents (non-streaming)
 *
 * @example
 * ```tsx
 * function ChatBot() {
 *   const { mutate, isLoading, data } = useAgentRun({
 *     onSuccess: (result) => console.log('Agent response:', result)
 *   });
 *
 *   return (
 *     <button
 *       onClick={() => mutate({ tag: 'chat-agent', input: { message: 'Hello!' } })}
 *       disabled={isLoading}
 *     >
 *       Send Message
 *     </button>
 *   );
 * }
 * ```
 */
declare function useAgentRun(options?: MutationOptions<IAgentExecutionResult, AgentRunInput>): MutationResult<IAgentExecutionResult, AgentRunInput>;
/**
 * Agent stream state
 */
interface AgentStreamState {
    /** All stream events received */
    events: IAgentStreamEvent[];
    /** Current text content (accumulated from message events) */
    content: string;
    /** Whether streaming is in progress */
    isStreaming: boolean;
    /** Whether streaming has completed */
    isComplete: boolean;
    /** Stream error */
    error: Error | null;
    /** Current thinking content */
    thinking: string;
    /** Whether agent is currently thinking */
    isThinking: boolean;
}
/**
 * Agent stream options
 */
interface AgentStreamOptions {
    /** On event callback */
    onEvent?: (event: IAgentStreamEvent) => void;
    /** On message callback (text chunks) */
    onMessage?: (content: string) => void;
    /** On thinking callback */
    onThinking?: (content: string) => void;
    /** On complete callback */
    onComplete?: (events: IAgentStreamEvent[]) => void;
    /** On error callback */
    onError?: (error: Error) => void;
}
/**
 * Agent stream result
 */
interface AgentStreamResult extends AgentStreamState {
    /** Start streaming */
    stream: (input: AgentRunInput) => Promise<void>;
    /** Stop streaming */
    stop: () => void;
    /** Reset state */
    reset: () => void;
}
/**
 * Hook for streaming agent responses
 *
 * @example
 * ```tsx
 * function StreamingChat() {
 *   const { stream, content, isStreaming, thinking, isThinking } = useAgentStream({
 *     onMessage: (text) => console.log('Message:', text),
 *     onComplete: () => console.log('Done!')
 *   });
 *
 *   return (
 *     <div>
 *       {isThinking && <p>Thinking: {thinking}</p>}
 *       <p>{content}</p>
 *       <button
 *         onClick={() => stream({ tag: 'chat-agent', input: { message: 'Tell me a story' } })}
 *         disabled={isStreaming}
 *       >
 *         {isStreaming ? 'Streaming...' : 'Start'}
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */
declare function useAgentStream(options?: AgentStreamOptions): AgentStreamResult;
/**
 * Hook for getting agent execution status
 */
declare function useAgentStatus(options: {
    tag: string;
    executionId: string;
}, enabled?: boolean): {
    data: IAgentState | null;
    isLoading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
};
/**
 * Hook for sending agent signals (e.g., human-in-loop approval)
 */
declare function useAgentSignal(options?: MutationOptions<void, {
    tag: string;
    executionId: string;
    signal: string;
    data?: unknown;
}>): MutationResult<void, {
    tag: string;
    executionId: string;
    signal: string;
    data?: unknown;
}>;

/**
 * Upload progress info
 */
interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}
/**
 * Upload input
 */
interface UploadInput {
    storage: string;
    fileName: string;
    data: ArrayBuffer | Blob | File | string;
    mimeType?: string;
    metadata?: Record<string, string>;
    public?: boolean;
    /** Session token (required when using publishable key). */
    session?: string;
}
/**
 * Upload state
 */
interface UploadState {
    isUploading: boolean;
    progress: UploadProgress | null;
    result: IStorageResult | null;
    error: Error | null;
}
/**
 * Upload result
 */
interface UseUploadResult extends UploadState {
    upload: (input: UploadInput) => Promise<IStorageResult>;
    reset: () => void;
}
/**
 * Hook for file uploads with progress tracking
 *
 * @example
 * ```tsx
 * function FileUploader() {
 *   const { upload, isUploading, progress, error } = useUpload();
 *
 *   const handleFile = async (e) => {
 *     const file = e.target.files[0];
 *     await upload({
 *       storage: 'main',
 *       fileName: file.name,
 *       data: file,
 *     });
 *   };
 *
 *   return (
 *     <div>
 *       <input type="file" onChange={handleFile} disabled={isUploading} />
 *       {isUploading && progress && (
 *         <progress value={progress.percentage} max={100} />
 *       )}
 *       {error && <p>Error: {error.message}</p>}
 *     </div>
 *   );
 * }
 * ```
 */
declare function useUpload(): UseUploadResult;
/**
 * Download input
 */
interface DownloadInput {
    storage: string;
    fileName: string;
    /** Session token (required when using publishable key). */
    session?: string;
}
/**
 * Hook for file downloads
 */
declare function useDownload(options?: MutationOptions<IDownloadResult, DownloadInput>): MutationResult<IDownloadResult, DownloadInput>;
/**
 * Result of reading a file from disk (local File/Blob)
 */
interface ReadFileResult {
    /** File content as base64 string */
    data: string;
    /** File name */
    fileName: string;
    /** MIME type */
    mimeType: string;
}
/**
 * Hook for reading a file from disk (local File or Blob).
 * Uses the FileReader API; does not call Ductape storage.
 * Use this to read a user-selected file before uploading or processing.
 */
declare function useReadFile(): {
    readFile: (file: File | Blob, options?: {
        fileName?: string;
    }) => Promise<ReadFileResult>;
    data: ReadFileResult | null;
    isLoading: boolean;
    error: Error | null;
    reset: () => void;
};
/**
 * Delete input
 */
interface StorageDeleteInput {
    storage: string;
    fileName: string;
    /** Session token (required when using publishable key). */
    session?: string;
}
/**
 * Hook for file deletion
 */
declare function useStorageDelete(options?: MutationOptions<void, StorageDeleteInput>): MutationResult<void, StorageDeleteInput>;
/**
 * List files input
 */
interface ListFilesInput {
    storage: string;
    prefix?: string;
    limit?: number;
    cursor?: string;
    /** Session token (required when using publishable key). */
    session?: string;
}
/**
 * Hook for listing files
 */
declare function useListFiles(options?: MutationOptions<IListFilesResult, ListFilesInput>): MutationResult<IListFilesResult, ListFilesInput>;
/**
 * Signed URL input
 */
interface SignedUrlInput {
    storage: string;
    fileName: string;
    expiresIn?: number;
    operation?: 'get' | 'put';
    /** Session token (required when using publishable key). */
    session?: string;
}
/**
 * Hook for generating signed URLs
 */
declare function useSignedUrl(options?: MutationOptions<ISignedUrlResult, SignedUrlInput>): MutationResult<ISignedUrlResult, SignedUrlInput>;

/**
 * Session start input
 */
interface SessionStartInput {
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
declare function useSessionStart(options?: MutationOptions<ISessionResult, SessionStartInput>): MutationResult<ISessionResult, SessionStartInput>;
/**
 * Session verify input
 */
interface SessionVerifyInput {
    tag: string;
    token: string;
}
/**
 * Hook for verifying sessions
 */
declare function useSessionVerify(options?: MutationOptions<IVerifyResult, SessionVerifyInput>): MutationResult<IVerifyResult, SessionVerifyInput>;
/**
 * Session refresh input
 */
interface SessionRefreshInput {
    tag: string;
    refreshToken: string;
}
/**
 * Hook for refreshing sessions
 */
declare function useSessionRefresh(options?: MutationOptions<ISessionResult, SessionRefreshInput>): MutationResult<ISessionResult, SessionRefreshInput>;
/**
 * Session revoke input
 */
interface SessionRevokeInput {
    tag: string;
    sessionId: string;
}
/**
 * Hook for revoking sessions
 */
declare function useSessionRevoke(options?: MutationOptions<void, SessionRevokeInput>): MutationResult<void, SessionRevokeInput>;
/**
 * Session revoke all input
 */
interface SessionRevokeAllInput {
    tag: string;
    identifier: string;
    excludeCurrentSession?: string;
}
/**
 * Hook for revoking all sessions for a user
 */
declare function useSessionRevokeAll(options?: MutationOptions<{
    revokedCount: number;
}, SessionRevokeAllInput>): MutationResult<{
    revokedCount: number;
}, SessionRevokeAllInput>;
/**
 * Session list input
 */
interface SessionListInput {
    tag: string;
    identifier?: string;
    limit?: number;
}
/**
 * Hook for listing active sessions
 */
declare function useSessionList(options?: MutationOptions<IListSessionsResult, SessionListInput>): MutationResult<IListSessionsResult, SessionListInput>;
/**
 * Auto-refresh configuration
 */
interface AutoRefreshConfig {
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
declare function useSessionAutoRefresh(): {
    enableAutoRefresh: (config: AutoRefreshConfig) => void;
    stopAutoRefresh: () => void;
    setToken: (token: string) => void;
    getCurrentToken: () => string | null;
};

/**
 * Cache get result
 */
interface CacheGetResult {
    exists: boolean;
    value?: ICacheValue;
    ttl?: number;
}
/**
 * Cache get input
 */
interface CacheGetInput {
    key: string;
}
/**
 * Hook for getting cached values
 *
 * @example
 * ```tsx
 * function CachedData() {
 *   const { data, isLoading, refetch } = useCacheGet('user-preferences', {
 *     staleTime: 60000, // 1 minute
 *   });
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!data?.exists) return <div>No cached data</div>;
 *
 *   return <div>{JSON.stringify(data.value)}</div>;
 * }
 * ```
 */
declare function useCacheGet(key: string, options?: QueryOptions<CacheGetResult>): QueryResult<CacheGetResult>;
/**
 * Cache set input
 */
interface CacheSetInput {
    key: string;
    value: unknown;
    ttl?: number;
}
/**
 * Hook for setting cached values
 */
declare function useCacheSet(options?: MutationOptions<void, CacheSetInput>): MutationResult<void, CacheSetInput>;
/**
 * Cache delete input
 */
interface CacheDeleteInput {
    key: string;
}
/**
 * Hook for deleting cached values
 */
declare function useCacheDelete(options?: MutationOptions<boolean, CacheDeleteInput>): MutationResult<boolean, CacheDeleteInput>;
/**
 * Cache exists input
 */
interface CacheExistsInput {
    key: string;
}
/**
 * Hook for checking cache existence
 */
declare function useCacheExists(options?: MutationOptions<boolean, CacheExistsInput>): MutationResult<boolean, CacheExistsInput>;
/**
 * Cache get many input
 */
interface CacheGetManyInput {
    keys: string[];
}
/**
 * Hook for getting multiple cached values
 */
declare function useCacheGetMany(options?: MutationOptions<Record<string, ICacheValue | null>, CacheGetManyInput>): MutationResult<Record<string, ICacheValue | null>, CacheGetManyInput>;
/**
 * Cache set many input
 */
interface CacheSetManyInput {
    entries: Array<{
        key: string;
        value: unknown;
        ttl?: number;
    }>;
}
/**
 * Hook for setting multiple cached values
 */
declare function useCacheSetMany(options?: MutationOptions<void, CacheSetManyInput>): MutationResult<void, CacheSetManyInput>;
/**
 * Cache delete many input
 */
interface CacheDeleteManyInput {
    keys: string[];
}
/**
 * Hook for deleting multiple cached values
 */
declare function useCacheDeleteMany(options?: MutationOptions<number, CacheDeleteManyInput>): MutationResult<number, CacheDeleteManyInput>;

/**
 * Graph database hooks
 */

interface GraphConnectionState {
    isConnected: boolean;
    graph: string | null;
    isConnecting: boolean;
    error: Error | null;
}
interface UseGraphResult {
    connectionState: GraphConnectionState;
    connect: (graph: string) => Promise<void>;
    disconnect: () => Promise<void>;
}
interface GraphConnectInput {
    graph: string;
    product?: string;
    env?: string;
}
interface CreateNodeInput {
    label: string;
    properties: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface CreateNodeResult {
    id: string | number;
    label: string;
    properties: Record<string, unknown>;
}
interface UpdateNodeInput {
    label: string;
    id: string | number;
    properties: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface DeleteNodeInput {
    label: string;
    id: string | number;
    detach?: boolean;
    product?: string;
    env?: string;
}
interface QueryNodesInput {
    label: string;
    where?: Record<string, unknown>;
    orderBy?: {
        property: string;
        direction: 'ASC' | 'DESC';
    }[];
    limit?: number;
    skip?: number;
    product?: string;
    env?: string;
}
interface CreateRelationshipInput {
    type: string;
    from: {
        label: string;
        id: string | number;
    };
    to: {
        label: string;
        id: string | number;
    };
    properties?: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface UpdateRelationshipInput {
    type?: string;
    id: string | number;
    properties: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface DeleteRelationshipInput {
    type: string;
    id: string | number;
    product?: string;
    env?: string;
}
interface QueryRelationshipsInput {
    type?: string;
    from?: {
        label: string;
        id: string | number;
    };
    to?: {
        label: string;
        id: string | number;
    };
    where?: Record<string, unknown>;
    limit?: number;
    product?: string;
    env?: string;
}
interface TraverseInput {
    startNode: {
        label: string;
        id: string | number;
    };
    relationship?: string | string[];
    direction?: 'outgoing' | 'incoming' | 'both';
    depth?: number;
    nodeFilter?: Record<string, unknown>;
    limit?: number;
    product?: string;
    env?: string;
}
interface ShortestPathInput {
    from: {
        label: string;
        id: string | number;
    };
    to: {
        label: string;
        id: string | number;
    };
    relationship?: string | string[];
    maxDepth?: number;
    weightProperty?: string;
    product?: string;
    env?: string;
}
interface GraphSubscriptionOptions {
    label: string;
    where?: Record<string, unknown>;
    product?: string;
    env?: string;
}
interface GraphChangeEvent {
    type: 'node_created' | 'node_updated' | 'node_deleted' | 'relationship_created' | 'relationship_deleted';
    label?: string;
    relationshipType?: string;
    id: string | number;
    properties?: Record<string, unknown>;
}
/**
 * Hook for managing graph database connection
 */
declare function useGraph(): UseGraphResult;
/**
 * Hook for creating nodes
 */
declare function useCreateNode(options?: MutationOptions<CreateNodeResult, CreateNodeInput>): MutationResult<CreateNodeResult, CreateNodeInput>;
/**
 * Hook for updating nodes
 */
declare function useUpdateNode(options?: MutationOptions<IUpdateNodeResult, UpdateNodeInput>): MutationResult<IUpdateNodeResult, UpdateNodeInput>;
/**
 * Hook for deleting nodes
 */
declare function useDeleteNode(options?: MutationOptions<IDeleteNodeResult, DeleteNodeInput>): MutationResult<IDeleteNodeResult, DeleteNodeInput>;
/**
 * Hook for querying nodes
 */
declare function useQueryNodes(options?: MutationOptions<IFindNodesResult, QueryNodesInput>): MutationResult<IFindNodesResult, QueryNodesInput>;
/**
 * Hook for creating relationships
 */
declare function useCreateRelationship(options?: MutationOptions<ICreateRelationshipResult, CreateRelationshipInput>): MutationResult<ICreateRelationshipResult, CreateRelationshipInput>;
/**
 * Hook for updating relationships
 */
declare function useUpdateRelationship(options?: MutationOptions<IUpdateRelationshipResult, UpdateRelationshipInput>): MutationResult<IUpdateRelationshipResult, UpdateRelationshipInput>;
/**
 * Hook for deleting relationships
 */
declare function useDeleteRelationship(options?: MutationOptions<void, DeleteRelationshipInput>): MutationResult<void, DeleteRelationshipInput>;
/**
 * Hook for querying relationships
 */
declare function useQueryRelationships(options?: MutationOptions<IFindRelationshipsResult, QueryRelationshipsInput>): MutationResult<IFindRelationshipsResult, QueryRelationshipsInput>;
/**
 * Hook for traversing graph
 */
declare function useTraverse(options?: MutationOptions<ITraverseResult, TraverseInput>): MutationResult<ITraverseResult, TraverseInput>;
/**
 * Hook for finding shortest path
 */
declare function useShortestPath(options?: MutationOptions<IShortestPathResult, ShortestPathInput>): MutationResult<IShortestPathResult, ShortestPathInput>;
/**
 * Hook for subscribing to graph changes
 */
declare function useGraphSubscription(subscribeOptions: GraphSubscriptionOptions, hookOptions?: SubscriptionOptions<GraphChangeEvent>): SubscriptionResult<GraphChangeEvent>;

/**
 * Vector database hooks
 */

interface VectorConnectionState {
    isConnected: boolean;
    vector: string | null;
    isConnecting: boolean;
    error: Error | null;
}
interface UseVectorResult {
    connectionState: VectorConnectionState;
    connect: (vector: string) => Promise<void>;
    disconnect: () => Promise<void>;
}
interface VectorQueryInput {
    vector?: number[];
    text?: string;
    topK?: number;
    filter?: IMetadataFilter;
    namespace?: string;
    includeMetadata?: boolean;
    includeVectors?: boolean;
    product?: string;
    env?: string;
}
interface VectorSearchInput {
    text: string;
    topK?: number;
    filter?: IMetadataFilter;
    namespace?: string;
    includeMetadata?: boolean;
    product?: string;
    env?: string;
}
interface VectorUpsertInput {
    vectors: Array<{
        id: string;
        values: number[];
        metadata?: Record<string, unknown>;
    }>;
    namespace?: string;
    product?: string;
    env?: string;
}
interface VectorDeleteInput {
    ids?: string[];
    filter?: IMetadataFilter;
    deleteAll?: boolean;
    namespace?: string;
    product?: string;
    env?: string;
}
interface VectorFetchInput {
    ids: string[];
    namespace?: string;
    product?: string;
    env?: string;
}
interface VectorFetchResult {
    vectors: Array<{
        id: string;
        values: number[];
        metadata?: Record<string, unknown>;
    }>;
}
interface VectorStatsResult {
    totalVectors: number;
    dimensions: number;
    namespaces: string[];
    indexFullness?: number;
}
/**
 * Hook for managing vector database connection
 */
declare function useVector(): UseVectorResult;
/**
 * Hook for querying vectors by similarity
 */
declare function useVectorQuery(options?: MutationOptions<IQueryVectorsResult, VectorQueryInput>): MutationResult<IQueryVectorsResult, VectorQueryInput>;
/**
 * Hook for searching vectors by text
 */
declare function useVectorSearch(options?: MutationOptions<IQueryVectorsResult, VectorSearchInput>): MutationResult<IQueryVectorsResult, VectorSearchInput>;
/**
 * Hook for upserting vectors
 */
declare function useVectorUpsert(options?: MutationOptions<IUpsertVectorsResult, VectorUpsertInput>): MutationResult<IUpsertVectorsResult, VectorUpsertInput>;
/**
 * Hook for deleting vectors
 */
declare function useVectorDelete(options?: MutationOptions<{
    deletedCount: number;
}, VectorDeleteInput>): MutationResult<{
    deletedCount: number;
}, VectorDeleteInput>;
/**
 * Hook for fetching vectors by ID
 */
declare function useVectorFetch(options?: MutationOptions<VectorFetchResult, VectorFetchInput>): MutationResult<VectorFetchResult, VectorFetchInput>;
/**
 * Hook for getting vector index stats
 */
declare function useVectorStats(options?: MutationOptions<VectorStatsResult, void>): MutationResult<VectorStatsResult, void>;
/**
 * Hook for listing namespaces
 */
declare function useVectorNamespaces(options?: MutationOptions<string[], void>): MutationResult<string[], void>;

/**
 * Message broker hooks
 */

interface BrokerConnectionState {
    isConnected: boolean;
    broker: string | null;
    isConnecting: boolean;
    error: Error | null;
}
interface UseBrokerResult {
    connectionState: BrokerConnectionState;
    connect: (broker: string) => Promise<void>;
    disconnect: () => Promise<void>;
}
interface BrokerPublishInput {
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
interface BrokerSubscribeOptions {
    topic: string;
    group?: string;
    product?: string;
    env?: string;
}
interface BrokerMessage {
    topic: string;
    message: unknown;
    headers?: Record<string, string>;
    key?: string;
    timestamp: string;
    offset?: number;
    partition?: number;
}
/**
 * Hook for managing message broker connection
 */
declare function useBroker(): UseBrokerResult;
/**
 * Hook for publishing messages to a topic
 */
declare function useBrokerPublish(options?: MutationOptions<IPublishResult, BrokerPublishInput>): MutationResult<IPublishResult, BrokerPublishInput>;
/**
 * Hook for subscribing to broker messages
 */
declare function useBrokerSubscription(subscribeOptions: BrokerSubscribeOptions, hookOptions?: SubscriptionOptions<BrokerMessage>): SubscriptionResult<BrokerMessage>;

/**
 * Warehouse (cross-database) hooks
 */

interface WarehouseQueryInput {
    query: IWarehouseQuery;
    product?: string;
    env?: string;
}
interface WarehouseSelectInput {
    source: IDataSource;
    fields?: string[];
    where?: Record<string, unknown>;
    orderBy?: {
        field: string;
        direction: 'ASC' | 'DESC';
    }[];
    limit?: number;
    offset?: number;
    product?: string;
    env?: string;
}
interface WarehouseInsertInput {
    source: IDataSource;
    data: Record<string, unknown> | Record<string, unknown>[];
    returning?: boolean;
    product?: string;
    env?: string;
}
interface WarehouseUpdateInput {
    source: IDataSource;
    data: Record<string, unknown>;
    where: Record<string, unknown>;
    returning?: boolean;
    product?: string;
    env?: string;
}
interface WarehouseDeleteInput {
    source: IDataSource;
    where: Record<string, unknown>;
    returning?: boolean;
    product?: string;
    env?: string;
}
interface WarehouseUpsertInput {
    source: IDataSource;
    data: Record<string, unknown>;
    returning?: boolean;
    product?: string;
    env?: string;
}
interface WarehouseTransactionInput {
    operations: Omit<IWarehouseQuery, 'transaction'>[];
    product?: string;
    env?: string;
}
interface WarehouseResult<T = Record<string, unknown>> {
    data: T[];
    count?: number;
    meta?: {
        duration: number;
        sources: string[];
        joinStrategy?: string;
    };
}
/**
 * Hook for executing unified warehouse queries
 */
declare function useWarehouseQuery<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseQueryInput>): MutationResult<WarehouseResult<T>, WarehouseQueryInput>;
/**
 * Hook for selecting from a single data source
 */
declare function useWarehouseSelect<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseSelectInput>): MutationResult<WarehouseResult<T>, WarehouseSelectInput>;
/**
 * Hook for inserting into a data source
 */
declare function useWarehouseInsert<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseInsertInput>): MutationResult<WarehouseResult<T>, WarehouseInsertInput>;
/**
 * Hook for updating in a data source
 */
declare function useWarehouseUpdate<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseUpdateInput>): MutationResult<WarehouseResult<T>, WarehouseUpdateInput>;
/**
 * Hook for deleting from a data source
 */
declare function useWarehouseDelete<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseDeleteInput>): MutationResult<WarehouseResult<T>, WarehouseDeleteInput>;
/**
 * Hook for upserting into a data source
 */
declare function useWarehouseUpsert<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseUpsertInput>): MutationResult<WarehouseResult<T>, WarehouseUpsertInput>;
/**
 * Hook for executing warehouse transactions
 */
declare function useWarehouseTransaction<T = Record<string, unknown>>(options?: MutationOptions<WarehouseResult<T>, WarehouseTransactionInput>): MutationResult<WarehouseResult<T>, WarehouseTransactionInput>;

/**
 * Resilience (quotas and health) hooks
 */

interface QuotaCheckInput {
    tag: string;
    identifier: string;
    amount?: number;
    product?: string;
    env?: string;
}
interface QuotaStatusInput {
    tag: string;
    identifier: string;
    product?: string;
    env?: string;
}
interface QuotaCheckResult {
    allowed: boolean;
    remaining: number;
    limit: number;
    resetsAt: number;
    used: number;
}
interface QuotaSubscribeOptions {
    tag: string;
    identifier: string;
    product?: string;
    env?: string;
}
interface QuotaChangeEvent {
    tag: string;
    identifier: string;
    remaining: number;
    limit: number;
    resetsAt: number;
}
interface HealthStatusInput {
    tag: string;
    product?: string;
    env?: string;
}
interface HealthStatusResult {
    status: 'healthy' | 'degraded' | 'unhealthy';
    lastCheck: string;
    probes: Array<{
        name: string;
        status: 'healthy' | 'unhealthy';
        latency?: number;
        error?: string;
    }>;
}
interface HealthSubscribeOptions {
    tag: string;
    product?: string;
    env?: string;
}
interface HealthChangeEvent {
    tag: string;
    status: 'healthy' | 'degraded' | 'unhealthy';
    lastCheck: string;
}
/**
 * Hook for checking and consuming quota
 */
declare function useQuotaCheck(options?: MutationOptions<QuotaCheckResult, QuotaCheckInput>): MutationResult<QuotaCheckResult, QuotaCheckInput>;
/**
 * Hook for getting quota status without consuming
 */
declare function useQuotaStatus(options?: MutationOptions<QuotaCheckResult, QuotaStatusInput>): MutationResult<QuotaCheckResult, QuotaStatusInput>;
/**
 * Hook for subscribing to quota changes
 */
declare function useQuotaSubscription(subscribeOptions: QuotaSubscribeOptions, hookOptions?: SubscriptionOptions<QuotaChangeEvent>): SubscriptionResult<QuotaChangeEvent>;
/**
 * Hook for getting health status
 */
declare function useHealthStatus(options?: MutationOptions<HealthStatusResult, HealthStatusInput>): MutationResult<HealthStatusResult, HealthStatusInput>;
/**
 * Hook for subscribing to health status changes
 */
declare function useHealthSubscription(subscribeOptions: HealthSubscribeOptions, hookOptions?: SubscriptionOptions<HealthChangeEvent>): SubscriptionResult<HealthChangeEvent>;

export { type ActionResult, type ActionRunInput, type AgentRunInput, type AgentStreamOptions, type AgentStreamResult, type AgentStreamState, type AutoRefreshConfig, type BrokerConnectionState, type BrokerMessage, type BrokerPublishInput, type BrokerSubscribeOptions, type CacheDeleteInput, type CacheDeleteManyInput, type CacheExistsInput, type CacheGetInput, type CacheGetManyInput, type CacheGetResult, type CacheSetInput, type CacheSetManyInput, type CreateNodeInput, type CreateNodeResult, type CreateRelationshipInput, type DatabaseConnectionState, type DatabaseQueryOptions, type DatabaseSubscriptionOptions, type DeleteInput, type DeleteNodeInput, type DeleteRelationshipInput, type DownloadInput, DuctapeContext, type DuctapeContextValue, DuctapeProvider, type DuctapeProviderProps, type GraphChangeEvent, type GraphConnectInput, type GraphConnectionState, type GraphSubscriptionOptions, type HealthChangeEvent, type HealthStatusInput, type HealthStatusResult, type HealthSubscribeOptions, type InsertInput, type ListFilesInput, type MutationOptions, type MutationResult, type MutationState, type QueryNodesInput, type QueryOptions, type QueryRelationshipsInput, type QueryResult, type QueryState, type QuotaChangeEvent, type QuotaCheckInput, type QuotaCheckResult, type QuotaStatusInput, type QuotaSubscribeOptions, type SessionListInput, type SessionRefreshInput, type SessionRevokeAllInput, type SessionRevokeInput, type SessionStartInput, type SessionVerifyInput, type ShortestPathInput, type SignedUrlInput, type StorageDeleteInput, type SubscriptionOptions, type SubscriptionResult, type SubscriptionState, type TraverseInput, type UpdateInput, type UpdateNodeInput, type UploadInput, type UploadProgress, type UploadState, type UseActionsResult, type UseBrokerResult, type UseDatabaseResult, type UseDuctapeResult, type UseGraphResult, type UseUploadResult, type UseVectorResult, type VectorConnectionState, type VectorDeleteInput, type VectorFetchInput, type VectorFetchResult, type VectorQueryInput, type VectorSearchInput, type VectorStatsResult, type VectorUpsertInput, type WarehouseDeleteInput, type WarehouseInsertInput, type WarehouseQueryInput, type WarehouseResult, type WarehouseSelectInput, type WarehouseTransactionInput, type WarehouseUpdateInput, type WarehouseUpsertInput, type WorkflowCancelInput, type WorkflowExecuteInput, type WorkflowHistoryEvent, type WorkflowSignalInput, type WorkflowStatus, type WorkflowStatusEvent, type WorkflowStatusInput, type WorkflowSubscriptionOptions, useActionRun, useActions, useAgentRun, useAgentSignal, useAgentStatus, useAgentStream, useBroker, useBrokerPublish, useBrokerSubscription, useCacheDelete, useCacheDeleteMany, useCacheExists, useCacheGet, useCacheGetMany, useCacheSet, useCacheSetMany, useCreateNode, useCreateRelationship, useDatabase, useDatabaseDelete, useDatabaseInsert, useDatabaseQuery, useDatabaseSubscription, useDatabaseUpdate, useDeleteNode, useDeleteRelationship, useDownload, useDuctape, useDuctapeContext, useGraph, useGraphSubscription, useHealthStatus, useHealthSubscription, useListFiles, useMutation, useQuery, useQueryNodes, useQueryRelationships, useQuotaCheck, useQuotaStatus, useQuotaSubscription, useReadFile, useSessionAutoRefresh, useSessionList, useSessionRefresh, useSessionRevoke, useSessionRevokeAll, useSessionStart, useSessionVerify, useShortestPath, useSignedUrl, useStorageDelete, useSubscription, useTraverse, useUpdateNode, useUpdateRelationship, useUpload, useVector, useVectorDelete, useVectorFetch, useVectorNamespaces, useVectorQuery, useVectorSearch, useVectorStats, useVectorUpsert, useWarehouseDelete, useWarehouseInsert, useWarehouseQuery, useWarehouseSelect, useWarehouseTransaction, useWarehouseUpdate, useWarehouseUpsert, useWorkflowCancel, useWorkflowExecute, useWorkflowSignal, useWorkflowStatus, useWorkflowSubscription };

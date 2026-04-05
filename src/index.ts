/**
 * @ductape/react - React hooks and components for Ductape
 *
 * This package provides React-specific bindings for the Ductape client,
 * including hooks for data fetching, mutations, subscriptions, and more.
 *
 * @example
 * ```tsx
 * import { DuctapeProvider, useDatabaseQuery, useDatabaseInsert } from '@ductape/react';
 *
 * function App() {
 *   return (
 *     <DuctapeProvider
 *       config={{
 *         accessKey: 'your-access-key',
 *         product: 'my-product',
 *         env: 'prd'
 *       }}
 *       autoConnect
 *     >
 *       <UsersList />
 *     </DuctapeProvider>
 *   );
 * }
 *
 * function UsersList() {
 *   const { data, isLoading, error } = useDatabaseQuery(
 *     'users',
 *     { table: 'users', limit: 10 }
 *   );
 *
 *   const { mutate: createUser } = useDatabaseInsert({
 *     onSuccess: () => console.log('User created!')
 *   });
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <div>
 *       <button onClick={() => createUser({ table: 'users', data: { name: 'New User' } })}>
 *         Add User
 *       </button>
 *       <ul>
 *         {data?.rows.map(user => <li key={user.id}>{user.name}</li>)}
 *       </ul>
 *     </div>
 *   );
 * }
 * ```
 */

// Context
export {
  DuctapeProvider,
  DuctapeContext,
  useDuctapeContext,
} from './context';
export type {
  DuctapeContextValue,
  DuctapeProviderProps,
} from './context';

// Hooks
export {
  // Core
  useDuctape,
  useQuery,
  useMutation,
  useSubscription,
  // Database
  useDatabase,
  useDatabaseQuery,
  useDatabaseInsert,
  useDatabaseUpdate,
  useDatabaseDelete,
  useDatabaseSubscription,
  // Actions
  useActions,
  useActionRun,
  // Workflows
  useWorkflowExecute,
  useWorkflowStatus,
  useWorkflowSubscription,
  useWorkflowSignal,
  useWorkflowCancel,
  // Agents
  useAgentRun,
  useAgentStream,
  useAgentStatus,
  useAgentSignal,
  // Storage
  useUpload,
  useDownload,
  useReadFile,
  useStorageDelete,
  useListFiles,
  useSignedUrl,
  // Sessions
  useSessionStart,
  useSessionVerify,
  useSessionRefresh,
  useSessionRevoke,
  useSessionRevokeAll,
  useSessionList,
  useSessionAutoRefresh,
  // Cache
  useCacheGet,
  useCacheSet,
  useCacheDelete,
  useCacheExists,
  useCacheGetMany,
  useCacheSetMany,
  useCacheDeleteMany,
  // Graphs
  useGraph,
  useCreateNode,
  useUpdateNode,
  useDeleteNode,
  useQueryNodes,
  useCreateRelationship,
  useUpdateRelationship,
  useDeleteRelationship,
  useQueryRelationships,
  useTraverse,
  useShortestPath,
  useGraphSubscription,
  // Vectors
  useVector,
  useVectorQuery,
  useVectorSearch,
  useVectorUpsert,
  useVectorDelete,
  useVectorFetch,
  useVectorStats,
  useVectorNamespaces,
  // Brokers
  useBroker,
  useBrokerPublish,
  useBrokerSubscription,
  // Warehouse
  useWarehouseQuery,
  useWarehouseSelect,
  useWarehouseInsert,
  useWarehouseUpdate,
  useWarehouseDelete,
  useWarehouseUpsert,
  useWarehouseTransaction,
  // Resilience
  useQuotaCheck,
  useQuotaStatus,
  useQuotaSubscription,
  useHealthStatus,
  useHealthSubscription,
} from './hooks';

// Hook types
export type {
  // Core
  UseDuctapeResult,
  QueryState,
  QueryOptions,
  QueryResult,
  MutationState,
  MutationOptions,
  MutationResult,
  SubscriptionState,
  SubscriptionOptions,
  SubscriptionResult,
  // Database
  DatabaseConnectionState,
  UseDatabaseResult,
  DatabaseQueryOptions,
  InsertInput,
  UpdateInput,
  DeleteInput,
  DatabaseSubscriptionOptions,
  // Actions
  UseActionsResult,
  ActionRunInput,
  ActionResult,
  // Workflows
  WorkflowExecuteInput,
  WorkflowStatus,
  WorkflowHistoryEvent,
  WorkflowStatusInput,
  WorkflowSubscriptionOptions,
  WorkflowStatusEvent,
  WorkflowSignalInput,
  WorkflowCancelInput,
  // Agents
  AgentRunInput,
  AgentStreamState,
  AgentStreamOptions,
  AgentStreamResult,
  // Storage
  UploadProgress,
  UploadInput,
  UploadState,
  UseUploadResult,
  DownloadInput,
  StorageDeleteInput,
  ListFilesInput,
  SignedUrlInput,
  // Sessions
  SessionStartInput,
  SessionVerifyInput,
  SessionRefreshInput,
  SessionRevokeInput,
  SessionRevokeAllInput,
  SessionListInput,
  AutoRefreshConfig,
  // Cache
  CacheGetResult,
  CacheGetInput,
  CacheSetInput,
  CacheDeleteInput,
  CacheExistsInput,
  CacheGetManyInput,
  CacheSetManyInput,
  CacheDeleteManyInput,
  // Graphs
  GraphConnectionState,
  UseGraphResult,
  GraphConnectInput,
  CreateNodeInput,
  CreateNodeResult,
  UpdateNodeInput,
  DeleteNodeInput,
  QueryNodesInput,
  CreateRelationshipInput,
  DeleteRelationshipInput,
  QueryRelationshipsInput,
  TraverseInput,
  ShortestPathInput,
  GraphSubscriptionOptions,
  GraphChangeEvent,
  // Vectors
  VectorConnectionState,
  UseVectorResult,
  VectorQueryInput,
  VectorSearchInput,
  VectorUpsertInput,
  VectorDeleteInput,
  VectorFetchInput,
  VectorFetchResult,
  VectorStatsResult,
  // Brokers
  BrokerConnectionState,
  UseBrokerResult,
  BrokerPublishInput,
  BrokerSubscribeOptions,
  BrokerMessage,
  // Warehouse
  WarehouseQueryInput,
  WarehouseSelectInput,
  WarehouseInsertInput,
  WarehouseUpdateInput,
  WarehouseDeleteInput,
  WarehouseUpsertInput,
  WarehouseTransactionInput,
  WarehouseResult,
  // Resilience
  QuotaCheckInput,
  QuotaStatusInput,
  QuotaCheckResult,
  QuotaSubscribeOptions,
  QuotaChangeEvent,
  HealthStatusInput,
  HealthStatusResult,
  HealthSubscribeOptions,
  HealthChangeEvent,
} from './hooks';

// Re-export commonly used types from client
export type {
  IDuctapeClientConfig,
  ConnectionState,
  IConnectionStateEvent,
  ISubscription,
} from '@ductape/client';

// Core hooks
export { useDuctape } from './useDuctape';
export type { UseDuctapeResult } from './useDuctape';

export { useQuery } from './useQuery';
export type { QueryState, QueryOptions, QueryResult } from './useQuery';

export { useMutation } from './useMutation';
export type { MutationState, MutationOptions, MutationResult } from './useMutation';

export { useSubscription } from './useSubscription';
export type { SubscriptionState, SubscriptionOptions, SubscriptionResult } from './useSubscription';

// Database hooks
export {
  useDatabase,
  useDatabaseQuery,
  useDatabaseInsert,
  useDatabaseUpdate,
  useDatabaseDelete,
  useDatabaseSubscription,
} from './useDatabase';
export type {
  DatabaseConnectionState,
  UseDatabaseResult,
  DatabaseQueryOptions,
  InsertInput,
  UpdateInput,
  DeleteInput,
  DatabaseSubscriptionOptions,
} from './useDatabase';

// Actions hooks
export { useActions, useActionRun } from './useActions';
export type {
  UseActionsResult,
  ActionRunInput,
  ActionResult,
} from './useActions';

// Workflows hooks
export {
  useWorkflowExecute,
  useWorkflowStatus,
  useWorkflowSubscription,
  useWorkflowSignal,
  useWorkflowCancel,
} from './useWorkflows';
export type {
  WorkflowExecuteInput,
  WorkflowStatus,
  WorkflowHistoryEvent,
  WorkflowStatusInput,
  WorkflowSubscriptionOptions,
  WorkflowStatusEvent,
  WorkflowSignalInput,
  WorkflowCancelInput,
} from './useWorkflows';

// Agents hooks
export {
  useAgentRun,
  useAgentStream,
  useAgentStatus,
  useAgentSignal,
} from './useAgents';
export type {
  AgentRunInput,
  AgentStreamState,
  AgentStreamOptions,
  AgentStreamResult,
} from './useAgents';

// Storage hooks
export {
  useUpload,
  useDownload,
  useReadFile,
  useStorageDelete,
  useListFiles,
  useSignedUrl,
} from './useStorage';
export type {
  UploadProgress,
  UploadInput,
  UploadState,
  UseUploadResult,
  DownloadInput,
  ReadFileResult,
  StorageDeleteInput,
  ListFilesInput,
  SignedUrlInput,
} from './useStorage';

// Sessions hooks
export {
  useSessionStart,
  useSessionVerify,
  useSessionRefresh,
  useSessionRevoke,
  useSessionRevokeAll,
  useSessionList,
  useSessionAutoRefresh,
} from './useSessions';
export type {
  SessionStartInput,
  SessionVerifyInput,
  SessionRefreshInput,
  SessionRevokeInput,
  SessionRevokeAllInput,
  SessionListInput,
  AutoRefreshConfig,
} from './useSessions';

// Cache hooks
export {
  useCacheGet,
  useCacheSet,
  useCacheDelete,
  useCacheExists,
  useCacheGetMany,
  useCacheSetMany,
  useCacheDeleteMany,
} from './useCache';
export type {
  CacheGetResult,
  CacheGetInput,
  CacheSetInput,
  CacheDeleteInput,
  CacheExistsInput,
  CacheGetManyInput,
  CacheSetManyInput,
  CacheDeleteManyInput,
} from './useCache';

// Graph hooks
export {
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
} from './useGraphs';
export type {
  GraphConnectionState,
  UseGraphResult,
  GraphConnectInput,
  CreateNodeInput,
  CreateNodeResult,
  UpdateNodeInput,
  DeleteNodeInput,
  QueryNodesInput,
  CreateRelationshipInput,
  UpdateRelationshipInput,
  DeleteRelationshipInput,
  QueryRelationshipsInput,
  TraverseInput,
  ShortestPathInput,
  GraphSubscriptionOptions,
  GraphChangeEvent,
} from './useGraphs';

// Vector hooks
export {
  useVector,
  useVectorQuery,
  useVectorSearch,
  useVectorUpsert,
  useVectorDelete,
  useVectorFetch,
  useVectorStats,
  useVectorNamespaces,
} from './useVectors';
export type {
  VectorConnectionState,
  UseVectorResult,
  VectorQueryInput,
  VectorSearchInput,
  VectorUpsertInput,
  VectorDeleteInput,
  VectorFetchInput,
  VectorFetchResult,
  VectorStatsResult,
} from './useVectors';

// Broker hooks
export {
  useBroker,
  useBrokerPublish,
  useBrokerSubscription,
} from './useBrokers';
export type {
  BrokerConnectionState,
  UseBrokerResult,
  BrokerPublishInput,
  BrokerSubscribeOptions,
  BrokerMessage,
} from './useBrokers';

// Warehouse hooks
export {
  useWarehouseQuery,
  useWarehouseSelect,
  useWarehouseInsert,
  useWarehouseUpdate,
  useWarehouseDelete,
  useWarehouseUpsert,
  useWarehouseTransaction,
} from './useWarehouse';
export type {
  WarehouseQueryInput,
  WarehouseSelectInput,
  WarehouseInsertInput,
  WarehouseUpdateInput,
  WarehouseDeleteInput,
  WarehouseUpsertInput,
  WarehouseTransactionInput,
  WarehouseResult,
} from './useWarehouse';

// Resilience hooks
export {
  useQuotaRun,
  useQuotaCheck,
  useQuotaStatus,
  useQuotaSubscription,
  useFallbackRun,
  useHealthStatus,
  useHealthSubscription,
} from './useResilience';
export type {
  QuotaRunInput,
  QuotaRunResult,
  QuotaCheckInput,
  QuotaStatusInput,
  QuotaCheckResult,
  QuotaSubscribeOptions,
  QuotaChangeEvent,
  FallbackRunInput,
  FallbackRunResult,
  HealthStatusInput,
  HealthStatusResult,
  HealthSubscribeOptions,
  HealthChangeEvent,
} from './useResilience';

// Notifications hooks
export {
  usePushNotification,
  useEmailNotification,
  useSmsNotification,
  useCallbackNotification,
  useMultiChannelNotification,
} from './useNotifications';
export type {
  PushNotificationInput,
  EmailNotificationInput,
  SmsNotificationInput,
  CallbackNotificationInput,
  MultiChannelNotificationInput,
} from './useNotifications';

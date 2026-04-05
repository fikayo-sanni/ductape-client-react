// src/context/DuctapeContext.tsx
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo
} from "react";
import {
  Ductape
} from "@ductape/client";
import { jsx } from "react/jsx-runtime";
var DuctapeContext = createContext(null);
function DuctapeProvider({
  config,
  autoConnect = false,
  children,
  onConnectionChange,
  onConnected,
  onDisconnected,
  onError
}) {
  const client = useMemo(() => {
    return new Ductape(config);
  }, [config.accessKey, config.publishableKey, config.baseUrl, config.wsUrl, config.product, config.env]);
  const [connectionState, setConnectionState] = useState("disconnected");
  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    const unsubscribe = client.onConnectionChange((event) => {
      setConnectionState(event.state);
      onConnectionChange?.(event.state);
      if (event.state === "connected") {
        setIsReady(true);
        onConnected?.();
      } else if (event.state === "disconnected") {
        onDisconnected?.();
      } else if (event.state === "error" && event.error) {
        onError?.(event.error);
      }
    });
    return () => {
      unsubscribe();
    };
  }, [client, onConnectionChange, onConnected, onDisconnected, onError]);
  useEffect(() => {
    if (autoConnect) {
      client.connect().catch((error) => {
        onError?.(error);
      });
    }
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
  const value = useMemo(
    () => ({
      client,
      connectionState,
      isConnected: connectionState === "connected",
      connect,
      disconnect,
      isReady
    }),
    [client, connectionState, connect, disconnect, isReady]
  );
  return /* @__PURE__ */ jsx(DuctapeContext.Provider, { value, children });
}
function useDuctapeContext() {
  const context = useContext(DuctapeContext);
  if (!context) {
    throw new Error("useDuctapeContext must be used within a DuctapeProvider");
  }
  return context;
}

// src/hooks/useDuctape.ts
function useDuctape() {
  const context = useDuctapeContext();
  return {
    client: context.client,
    connectionState: context.connectionState,
    isConnected: context.isConnected,
    isReady: context.isReady,
    connect: context.connect,
    disconnect: context.disconnect
  };
}

// src/hooks/useQuery.ts
import { useState as useState2, useEffect as useEffect2, useCallback as useCallback2, useRef } from "react";
function useQuery(key, queryFn, options = {}) {
  const { client, isConnected, isReady } = useDuctapeContext();
  const {
    enabled = true,
    refetchInterval,
    refetchOnFocus = false,
    refetchOnReconnect = true,
    initialData,
    onSuccess,
    onError,
    staleTime = 0
  } = options;
  const [state, setState] = useState2({
    data: initialData ?? null,
    isLoading: enabled,
    error: null,
    isFetched: false,
    isRefetching: false
  });
  const lastFetchTime = useRef(0);
  const queryKeyRef = useRef(typeof key === "string" ? key : key.join(":"));
  const wasConnected = useRef(isConnected);
  const fetchDataRef = useRef(null);
  useEffect2(() => {
    queryKeyRef.current = typeof key === "string" ? key : key.join(":");
  }, [key]);
  const fetchData = useCallback2(
    async (isRefetch = false) => {
      if (!isReady) return;
      if (staleTime > 0 && Date.now() - lastFetchTime.current < staleTime) {
        return;
      }
      setState((prev) => ({
        ...prev,
        isLoading: !isRefetch && !prev.isFetched,
        isRefetching: isRefetch,
        error: null
      }));
      try {
        const data = await queryFn(client);
        lastFetchTime.current = Date.now();
        setState((prev) => ({
          ...prev,
          data,
          isLoading: false,
          isRefetching: false,
          isFetched: true,
          error: null
        }));
        onSuccess?.(data);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setState((prev) => ({
          ...prev,
          isLoading: false,
          isRefetching: false,
          error
        }));
        onError?.(error);
      }
    },
    [client, isReady, queryFn, onSuccess, onError, staleTime]
  );
  fetchDataRef.current = fetchData;
  const refetch = useCallback2(async () => {
    await fetchData(true);
  }, [fetchData]);
  const stableKey = typeof key === "string" ? key : key.join(":");
  useEffect2(() => {
    if (enabled && isReady && fetchDataRef.current) {
      fetchDataRef.current();
    }
  }, [enabled, isReady, stableKey]);
  useEffect2(() => {
    if (!enabled || !refetchInterval || refetchInterval <= 0) return;
    const intervalId = setInterval(() => {
      fetchDataRef.current?.(true);
    }, refetchInterval);
    return () => clearInterval(intervalId);
  }, [enabled, refetchInterval]);
  useEffect2(() => {
    if (!enabled || !refetchOnFocus) return;
    const handleFocus = () => {
      fetchDataRef.current?.(true);
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [enabled, refetchOnFocus]);
  useEffect2(() => {
    if (!enabled || !refetchOnReconnect) return;
    if (isConnected && !wasConnected.current) {
      fetchDataRef.current?.(true);
    }
    wasConnected.current = isConnected;
  }, [enabled, refetchOnReconnect, isConnected]);
  return {
    ...state,
    refetch
  };
}

// src/hooks/useMutation.ts
import { useState as useState3, useCallback as useCallback3 } from "react";
function useMutation(mutationFn, options = {}) {
  const { client } = useDuctapeContext();
  const { onSuccess, onError, onSettled, onMutate } = options;
  const [state, setState] = useState3({
    data: null,
    isLoading: false,
    error: null,
    isSuccess: false,
    isError: false
  });
  const reset = useCallback3(() => {
    setState({
      data: null,
      isLoading: false,
      error: null,
      isSuccess: false,
      isError: false
    });
  }, []);
  const mutateAsync = useCallback3(
    async (variables) => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        isSuccess: false,
        isError: false
      }));
      try {
        await onMutate?.(variables);
        const data = await mutationFn(client, variables);
        setState({
          data,
          isLoading: false,
          error: null,
          isSuccess: true,
          isError: false
        });
        onSuccess?.(data, variables);
        onSettled?.(data, null, variables);
        return data;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error,
          isSuccess: false,
          isError: true
        }));
        onError?.(error, variables);
        onSettled?.(null, error, variables);
        throw error;
      }
    },
    [client, mutationFn, onSuccess, onError, onSettled, onMutate]
  );
  const mutate = useCallback3(
    (variables) => {
      mutateAsync(variables).catch(() => {
      });
    },
    [mutateAsync]
  );
  return {
    ...state,
    mutate,
    mutateAsync,
    reset
  };
}

// src/hooks/useSubscription.ts
import { useState as useState4, useEffect as useEffect3, useCallback as useCallback4, useRef as useRef2 } from "react";
function useSubscription(subscribeFn, subscribeOptions, hookOptions = {}) {
  const { client, isConnected } = useDuctapeContext();
  const {
    enabled = true,
    onData,
    onError,
    onSubscribe,
    onUnsubscribe
  } = hookOptions;
  const [state, setState] = useState4({
    data: null,
    isSubscribed: false,
    error: null
  });
  const subscriptionRef = useRef2(null);
  const optionsRef = useRef2(subscribeOptions);
  useEffect3(() => {
    optionsRef.current = subscribeOptions;
  }, [subscribeOptions]);
  const handleData = useCallback4(
    (data) => {
      setState((prev) => ({
        ...prev,
        data,
        error: null
      }));
      onData?.(data);
    },
    [onData]
  );
  const subscribe = useCallback4(() => {
    if (!isConnected) return;
    try {
      subscriptionRef.current = subscribeFn(client, optionsRef.current, handleData);
      setState((prev) => ({
        ...prev,
        isSubscribed: true,
        error: null
      }));
      onSubscribe?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState((prev) => ({
        ...prev,
        isSubscribed: false,
        error
      }));
      onError?.(error);
    }
  }, [client, isConnected, subscribeFn, handleData, onSubscribe, onError]);
  const unsubscribe = useCallback4(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
      subscriptionRef.current = null;
      setState((prev) => ({
        ...prev,
        isSubscribed: false
      }));
      onUnsubscribe?.();
    }
  }, [onUnsubscribe]);
  const resubscribe = useCallback4(() => {
    unsubscribe();
    subscribe();
  }, [unsubscribe, subscribe]);
  useEffect3(() => {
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
    resubscribe
  };
}

// src/hooks/useDatabase.ts
import { useState as useState5, useCallback as useCallback5 } from "react";
function useDatabase(database) {
  const { client, isReady } = useDuctapeContext();
  const [state, setState] = useState5({
    isConnected: false,
    isConnecting: false,
    error: null
  });
  const connect = useCallback5(async () => {
    if (!isReady) return;
    setState((prev) => ({
      ...prev,
      isConnecting: true,
      error: null
    }));
    try {
      await client.databases.connect({ database });
      setState({
        isConnected: true,
        isConnecting: false,
        error: null
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({
        isConnected: false,
        isConnecting: false,
        error
      });
    }
  }, [client, database, isReady]);
  const disconnect = useCallback5(async () => {
    await client.databases.disconnect();
    setState({
      isConnected: false,
      isConnecting: false,
      error: null
    });
  }, [client]);
  return {
    ...state,
    connect,
    disconnect
  };
}
function useDatabaseQuery(key, queryOptions, hookOptions = {}) {
  return useQuery(
    key,
    async (client) => {
      return client.databases.query(queryOptions);
    },
    hookOptions
  );
}
function useDatabaseInsert(options = {}) {
  return useMutation(
    async (client, { table, data }) => {
      return client.databases.insert({ table, data });
    },
    options
  );
}
function useDatabaseUpdate(options = {}) {
  return useMutation(
    async (client, { table, where, data }) => {
      return client.databases.update({ table, where, data });
    },
    options
  );
}
function useDatabaseDelete(options = {}) {
  return useMutation(
    async (client, { table, where }) => {
      return client.databases.delete({ table, where });
    },
    options
  );
}
function useDatabaseSubscription(subscribeOptions, hookOptions = {}) {
  return useSubscription(
    (client, options, callback) => {
      return client.databases.subscribe(options, callback);
    },
    subscribeOptions,
    hookOptions
  );
}

// src/hooks/useActions.ts
import { useCallback as useCallback6 } from "react";
function useActions() {
  const { client } = useDuctapeContext();
  const share = useCallback6(
    (config) => {
      client.actions.share(config);
    },
    [client]
  );
  const oauth = useCallback6(
    async (config) => {
      await client.actions.oauth(config);
    },
    [client]
  );
  const hasSharedCredentials = useCallback6(
    (app, product, env) => {
      const p = product || "";
      const e = env || "";
      return client.actions.hasSharedCredentials(p, app, e);
    },
    [client]
  );
  const hasOAuth = useCallback6(
    (app, product, env) => {
      const p = product || "";
      const e = env || "";
      return client.actions.hasOAuth(p, app, e);
    },
    [client]
  );
  const removeSharedCredentials = useCallback6(
    (app, product, env) => {
      const p = product || "";
      const e = env || "";
      return client.actions.removeSharedCredentials(p, app, e);
    },
    [client]
  );
  const removeOAuth = useCallback6(
    (app, product, env) => {
      const p = product || "";
      const e = env || "";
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
    removeOAuth
  };
}
function useActionRun(options = {}) {
  return useMutation(
    async (client, { app, action, input, session }) => {
      return client.actions.run({ app, action, input, session });
    },
    options
  );
}

// src/hooks/useWorkflows.ts
function useWorkflowExecute(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.workflows.execute(input);
    },
    options
  );
}
function useWorkflowStatus(statusOptions, queryOptions = {}) {
  return useQuery(
    ["workflow-status", statusOptions.workflow, statusOptions.executionId],
    async (client) => {
      return client.workflows.status(statusOptions);
    },
    queryOptions
  );
}
function useWorkflowSubscription(subscribeOptions, hookOptions = {}) {
  return useSubscription(
    (client, opts, callback) => {
      return client.workflows.subscribe(opts, callback);
    },
    subscribeOptions,
    hookOptions
  );
}
function useWorkflowSignal(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.workflows.signal(input);
    },
    options
  );
}
function useWorkflowCancel(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.workflows.cancel(input);
    },
    options
  );
}

// src/hooks/useAgents.ts
import { useState as useState6, useCallback as useCallback7, useRef as useRef3, useEffect as useEffect4 } from "react";
function useAgentRun(options = {}) {
  return useMutation(
    async (client, { tag, input, sessionId }) => {
      return client.agents.run({ tag, input, sessionId });
    },
    options
  );
}
function useAgentStream(options = {}) {
  const { client, isConnected } = useDuctapeContext();
  const { onEvent, onMessage, onThinking, onComplete, onError } = options;
  const [state, setState] = useState6({
    events: [],
    content: "",
    isStreaming: false,
    isComplete: false,
    error: null,
    thinking: "",
    isThinking: false
  });
  const abortRef = useRef3(false);
  const reset = useCallback7(() => {
    setState({
      events: [],
      content: "",
      isStreaming: false,
      isComplete: false,
      error: null,
      thinking: "",
      isThinking: false
    });
    abortRef.current = false;
  }, []);
  const stop = useCallback7(() => {
    abortRef.current = true;
  }, []);
  const stream = useCallback7(
    async (input) => {
      if (!isConnected) {
        const error = new Error("WebSocket not connected. Call connect() first.");
        setState((prev) => ({ ...prev, error }));
        onError?.(error);
        return;
      }
      reset();
      setState((prev) => ({ ...prev, isStreaming: true }));
      try {
        const generator = client.agents.stream({
          tag: input.tag,
          input: input.input,
          sessionId: input.sessionId
        });
        const allEvents = [];
        let accumulatedContent = "";
        let accumulatedThinking = "";
        for await (const event of generator) {
          if (abortRef.current) {
            break;
          }
          allEvents.push(event);
          onEvent?.(event);
          if (event.type === "thinking_start") {
            setState((prev) => ({ ...prev, isThinking: true, thinking: "" }));
          } else if (event.type === "thinking_delta") {
            const delta = event.data?.content || "";
            accumulatedThinking += delta;
            setState((prev) => ({ ...prev, thinking: accumulatedThinking }));
            onThinking?.(accumulatedThinking);
          } else if (event.type === "thinking_end") {
            setState((prev) => ({ ...prev, isThinking: false }));
          } else if (event.type === "message_delta") {
            const delta = event.data?.content || "";
            accumulatedContent += delta;
            setState((prev) => ({
              ...prev,
              content: accumulatedContent,
              events: allEvents
            }));
            onMessage?.(accumulatedContent);
          }
        }
        setState((prev) => ({
          ...prev,
          isStreaming: false,
          isComplete: true,
          events: allEvents
        }));
        onComplete?.(allEvents);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setState((prev) => ({
          ...prev,
          isStreaming: false,
          error
        }));
        onError?.(error);
      }
    },
    [client, isConnected, reset, onEvent, onMessage, onThinking, onComplete, onError]
  );
  return {
    ...state,
    stream,
    stop,
    reset
  };
}
function useAgentStatus(options, enabled = true) {
  const { client } = useDuctapeContext();
  const [data, setData] = useState6(null);
  const [isLoading, setIsLoading] = useState6(false);
  const [error, setError] = useState6(null);
  const fetch = useCallback7(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await client.agents.status(options);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [client, options.tag, options.executionId]);
  useEffect4(() => {
    if (enabled) {
      fetch();
    }
  }, [enabled, fetch]);
  return { data, isLoading, error, refetch: fetch };
}
function useAgentSignal(options = {}) {
  return useMutation(
    async (client, { tag, executionId, signal, data }) => {
      return client.agents.signal({ tag, executionId, signal, data });
    },
    options
  );
}

// src/hooks/useStorage.ts
import { useState as useState7, useCallback as useCallback8 } from "react";
function useUpload() {
  const { client } = useDuctapeContext();
  const [state, setState] = useState7({
    isUploading: false,
    progress: null,
    result: null,
    error: null
  });
  const reset = useCallback8(() => {
    setState({
      isUploading: false,
      progress: null,
      result: null,
      error: null
    });
  }, []);
  const upload = useCallback8(
    async (input) => {
      setState((prev) => ({
        ...prev,
        isUploading: true,
        progress: null,
        error: null
      }));
      try {
        const result = await client.storage.upload(input, (progress) => {
          setState((prev) => ({
            ...prev,
            progress
          }));
        });
        setState((prev) => ({
          ...prev,
          isUploading: false,
          result
        }));
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setState((prev) => ({
          ...prev,
          isUploading: false,
          error
        }));
        throw error;
      }
    },
    [client]
  );
  return {
    ...state,
    upload,
    reset
  };
}
function useDownload(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.storage.download(input);
    },
    options
  );
}
function useReadFile() {
  const [data, setData] = useState7(null);
  const [isLoading, setIsLoading] = useState7(false);
  const [error, setError] = useState7(null);
  const reset = useCallback8(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);
  const readFile = useCallback8(
    (file, options) => {
      setError(null);
      setIsLoading(true);
      const fileName = options?.fileName ?? (file instanceof File ? file.name : "file");
      const mimeType = file.type || "application/octet-stream";
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result;
          if (typeof result !== "string") {
            setError(new Error("Expected base64 result"));
            setIsLoading(false);
            reject(new Error("Expected base64 result"));
            return;
          }
          const base64 = result.startsWith("data:") ? result.split(",")[1] ?? result : result;
          const out = { data: base64, fileName, mimeType };
          setData(out);
          setIsLoading(false);
          resolve(out);
        };
        reader.onerror = () => {
          const err = new Error(reader.error?.message ?? "Failed to read file");
          setError(err);
          setIsLoading(false);
          reject(err);
        };
        reader.readAsDataURL(file);
      });
    },
    []
  );
  return { readFile, data, isLoading, error, reset };
}
function useStorageDelete(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.storage.remove(input);
    },
    options
  );
}
function useListFiles(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.storage.listFiles(input);
    },
    options
  );
}
function useSignedUrl(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.storage.getSignedUrl(input);
    },
    options
  );
}

// src/hooks/useSessions.ts
import { useCallback as useCallback9 } from "react";
function useSessionStart(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.sessions.start(input);
    },
    options
  );
}
function useSessionVerify(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.sessions.verify(input);
    },
    options
  );
}
function useSessionRefresh(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.sessions.refresh(input);
    },
    options
  );
}
function useSessionRevoke(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.sessions.revoke(input);
    },
    options
  );
}
function useSessionRevokeAll(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.sessions.revokeAll(input);
    },
    options
  );
}
function useSessionList(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.sessions.listActive(input);
    },
    options
  );
}
function useSessionAutoRefresh() {
  const { client } = useDuctapeContext();
  const enableAutoRefresh = useCallback9(
    (config) => {
      client.sessions.enableAutoRefresh(config);
    },
    [client]
  );
  const stopAutoRefresh = useCallback9(() => {
    client.sessions.stopAutoRefresh();
  }, [client]);
  const setToken = useCallback9(
    (token) => {
      client.sessions.setCurrentToken(token);
    },
    [client]
  );
  const getCurrentToken = useCallback9(() => {
    return client.sessions.getCurrentToken();
  }, [client]);
  return {
    enableAutoRefresh,
    stopAutoRefresh,
    setToken,
    getCurrentToken
  };
}

// src/hooks/useCache.ts
function useCacheGet(key, options = {}) {
  return useQuery(
    ["cache", key],
    async (client) => {
      return client.cache.get({ key });
    },
    options
  );
}
function useCacheSet(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.cache.set(input);
    },
    options
  );
}
function useCacheDelete(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.cache.delete(input);
    },
    options
  );
}
function useCacheExists(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.cache.exists(input);
    },
    options
  );
}
function useCacheGetMany(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.cache.getMany(input);
    },
    options
  );
}
function useCacheSetMany(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.cache.setMany(input);
    },
    options
  );
}
function useCacheDeleteMany(options = {}) {
  return useMutation(
    async (client, input) => {
      return client.cache.deleteMany(input);
    },
    options
  );
}

// src/hooks/useGraphs.ts
import { useState as useState8, useCallback as useCallback10 } from "react";
function useGraph() {
  const { client } = useDuctapeContext();
  const [connectionState, setConnectionState] = useState8({
    isConnected: false,
    graph: null,
    isConnecting: false,
    error: null
  });
  const connect = useCallback10(async (graph) => {
    if (!client) {
      throw new Error("Ductape client not available");
    }
    setConnectionState((prev) => ({
      ...prev,
      isConnecting: true,
      error: null
    }));
    try {
      await client.graphs.connect({ graph });
      setConnectionState({
        isConnected: true,
        graph,
        isConnecting: false,
        error: null
      });
    } catch (error) {
      setConnectionState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error : new Error("Failed to connect")
      }));
      throw error;
    }
  }, [client]);
  const disconnect = useCallback10(async () => {
    if (!client) return;
    try {
      await client.graphs.disconnect();
      setConnectionState({
        isConnected: false,
        graph: null,
        isConnecting: false,
        error: null
      });
    } catch (error) {
      setConnectionState((prev) => ({
        ...prev,
        error: error instanceof Error ? error : new Error("Failed to disconnect")
      }));
      throw error;
    }
  }, [client]);
  return {
    connectionState,
    connect,
    disconnect
  };
}
function useCreateNode(options = {}) {
  return useMutation(
    (client, input) => client.graphs.createNode(input),
    options
  );
}
function useUpdateNode(options = {}) {
  return useMutation(
    (client, input) => client.graphs.updateNode(input),
    options
  );
}
function useDeleteNode(options = {}) {
  return useMutation(
    (client, input) => client.graphs.deleteNode(input),
    options
  );
}
function useQueryNodes(options = {}) {
  return useMutation(
    (client, input) => client.graphs.queryNodes(input),
    options
  );
}
function useCreateRelationship(options = {}) {
  return useMutation(
    (client, input) => client.graphs.createRelationship(input),
    options
  );
}
function useUpdateRelationship(options = {}) {
  return useMutation(
    (client, input) => client.graphs.updateRelationship(input),
    options
  );
}
function useDeleteRelationship(options = {}) {
  return useMutation(
    (client, input) => client.graphs.deleteRelationship(input),
    options
  );
}
function useQueryRelationships(options = {}) {
  return useMutation(
    (client, input) => client.graphs.queryRelationships(input),
    options
  );
}
function useTraverse(options = {}) {
  return useMutation(
    (client, input) => client.graphs.traverse(input),
    options
  );
}
function useShortestPath(options = {}) {
  return useMutation(
    (client, input) => client.graphs.shortestPath(input),
    options
  );
}
function useGraphSubscription(subscribeOptions, hookOptions = {}) {
  return useSubscription(
    (client, options, callback) => client.graphs.subscribe(options, callback),
    subscribeOptions,
    hookOptions
  );
}

// src/hooks/useVectors.ts
import { useState as useState9, useCallback as useCallback11 } from "react";
function useVector() {
  const { client } = useDuctapeContext();
  const [connectionState, setConnectionState] = useState9({
    isConnected: false,
    vector: null,
    isConnecting: false,
    error: null
  });
  const connect = useCallback11(async (vector) => {
    if (!client) {
      throw new Error("Ductape client not available");
    }
    setConnectionState((prev) => ({
      ...prev,
      isConnecting: true,
      error: null
    }));
    try {
      await client.vectors.connect({ vector });
      setConnectionState({
        isConnected: true,
        vector,
        isConnecting: false,
        error: null
      });
    } catch (error) {
      setConnectionState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error : new Error("Failed to connect")
      }));
      throw error;
    }
  }, [client]);
  const disconnect = useCallback11(async () => {
    if (!client) return;
    try {
      await client.vectors.disconnect();
      setConnectionState({
        isConnected: false,
        vector: null,
        isConnecting: false,
        error: null
      });
    } catch (error) {
      setConnectionState((prev) => ({
        ...prev,
        error: error instanceof Error ? error : new Error("Failed to disconnect")
      }));
      throw error;
    }
  }, [client]);
  return {
    connectionState,
    connect,
    disconnect
  };
}
function useVectorQuery(options = {}) {
  return useMutation(
    (client, input) => client.vectors.query(input),
    options
  );
}
function useVectorSearch(options = {}) {
  return useMutation(
    (client, input) => client.vectors.search(input),
    options
  );
}
function useVectorUpsert(options = {}) {
  return useMutation(
    (client, input) => client.vectors.upsert(input),
    options
  );
}
function useVectorDelete(options = {}) {
  return useMutation(
    (client, input) => client.vectors.delete(input),
    options
  );
}
function useVectorFetch(options = {}) {
  return useMutation(
    (client, input) => client.vectors.fetch(input),
    options
  );
}
function useVectorStats(options = {}) {
  return useMutation(
    (client) => client.vectors.getStats(),
    options
  );
}
function useVectorNamespaces(options = {}) {
  return useMutation(
    (client) => client.vectors.listNamespaces(),
    options
  );
}

// src/hooks/useBrokers.ts
import { useState as useState10, useCallback as useCallback12 } from "react";
function useBroker() {
  const { client } = useDuctapeContext();
  const [connectionState, setConnectionState] = useState10({
    isConnected: false,
    broker: null,
    isConnecting: false,
    error: null
  });
  const connect = useCallback12(async (broker) => {
    if (!client) {
      throw new Error("Ductape client not available");
    }
    setConnectionState((prev) => ({
      ...prev,
      isConnecting: true,
      error: null
    }));
    try {
      await client.brokers.connect({ broker });
      setConnectionState({
        isConnected: true,
        broker,
        isConnecting: false,
        error: null
      });
    } catch (error) {
      setConnectionState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error : new Error("Failed to connect")
      }));
      throw error;
    }
  }, [client]);
  const disconnect = useCallback12(async () => {
    if (!client) return;
    try {
      await client.brokers.disconnect();
      setConnectionState({
        isConnected: false,
        broker: null,
        isConnecting: false,
        error: null
      });
    } catch (error) {
      setConnectionState((prev) => ({
        ...prev,
        error: error instanceof Error ? error : new Error("Failed to disconnect")
      }));
      throw error;
    }
  }, [client]);
  return {
    connectionState,
    connect,
    disconnect
  };
}
function useBrokerPublish(options = {}) {
  return useMutation(
    (client, input) => client.brokers.publish(input),
    options
  );
}
function useBrokerSubscription(subscribeOptions, hookOptions = {}) {
  return useSubscription(
    (client, options, callback) => client.brokers.subscribe(options, callback),
    subscribeOptions,
    hookOptions
  );
}

// src/hooks/useWarehouse.ts
function useWarehouseQuery(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.query(input),
    options
  );
}
function useWarehouseSelect(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.select(input),
    options
  );
}
function useWarehouseInsert(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.insert(input),
    options
  );
}
function useWarehouseUpdate(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.update(input),
    options
  );
}
function useWarehouseDelete(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.delete(input),
    options
  );
}
function useWarehouseUpsert(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.upsert(input),
    options
  );
}
function useWarehouseTransaction(options = {}) {
  return useMutation(
    (client, input) => client.warehouse.transaction(input),
    options
  );
}

// src/hooks/useResilience.ts
function useQuotaCheck(options = {}) {
  return useMutation(
    (client, input) => client.resilience.quotas.check(input),
    options
  );
}
function useQuotaStatus(options = {}) {
  return useMutation(
    (client, input) => client.resilience.quotas.status(input),
    options
  );
}
function useQuotaSubscription(subscribeOptions, hookOptions = {}) {
  return useSubscription(
    (client, options, callback) => client.resilience.quotas.subscribe(options, callback),
    subscribeOptions,
    hookOptions
  );
}
function useHealthStatus(options = {}) {
  return useMutation(
    (client, input) => client.resilience.health.status(input),
    options
  );
}
function useHealthSubscription(subscribeOptions, hookOptions = {}) {
  return useSubscription(
    (client, options, callback) => client.resilience.health.subscribe(options, callback),
    subscribeOptions,
    hookOptions
  );
}
export {
  DuctapeContext,
  DuctapeProvider,
  useActionRun,
  useActions,
  useAgentRun,
  useAgentSignal,
  useAgentStatus,
  useAgentStream,
  useBroker,
  useBrokerPublish,
  useBrokerSubscription,
  useCacheDelete,
  useCacheDeleteMany,
  useCacheExists,
  useCacheGet,
  useCacheGetMany,
  useCacheSet,
  useCacheSetMany,
  useCreateNode,
  useCreateRelationship,
  useDatabase,
  useDatabaseDelete,
  useDatabaseInsert,
  useDatabaseQuery,
  useDatabaseSubscription,
  useDatabaseUpdate,
  useDeleteNode,
  useDeleteRelationship,
  useDownload,
  useDuctape,
  useDuctapeContext,
  useGraph,
  useGraphSubscription,
  useHealthStatus,
  useHealthSubscription,
  useListFiles,
  useMutation,
  useQuery,
  useQueryNodes,
  useQueryRelationships,
  useQuotaCheck,
  useQuotaStatus,
  useQuotaSubscription,
  useReadFile,
  useSessionAutoRefresh,
  useSessionList,
  useSessionRefresh,
  useSessionRevoke,
  useSessionRevokeAll,
  useSessionStart,
  useSessionVerify,
  useShortestPath,
  useSignedUrl,
  useStorageDelete,
  useSubscription,
  useTraverse,
  useUpdateNode,
  useUpdateRelationship,
  useUpload,
  useVector,
  useVectorDelete,
  useVectorFetch,
  useVectorNamespaces,
  useVectorQuery,
  useVectorSearch,
  useVectorStats,
  useVectorUpsert,
  useWarehouseDelete,
  useWarehouseInsert,
  useWarehouseQuery,
  useWarehouseSelect,
  useWarehouseTransaction,
  useWarehouseUpdate,
  useWarehouseUpsert,
  useWorkflowCancel,
  useWorkflowExecute,
  useWorkflowSignal,
  useWorkflowStatus,
  useWorkflowSubscription
};

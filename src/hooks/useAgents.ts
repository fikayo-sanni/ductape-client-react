import { useState, useCallback, useRef, useEffect } from 'react';
import { useDuctapeContext } from '../context';
import { useMutation, MutationOptions, MutationResult } from './useMutation';
import type { IAgentExecutionResult, IAgentStreamEvent, IAgentState } from '@ductape/client';

/**
 * Agent run input
 */
export interface AgentRunInput {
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
export function useAgentRun(
  options: MutationOptions<IAgentExecutionResult, AgentRunInput> = {}
): MutationResult<IAgentExecutionResult, AgentRunInput> {
  return useMutation(
    async (client, { tag, input, sessionId }) => {
      return client.agents.run({ tag, input, sessionId });
    },
    options
  );
}

/**
 * Agent stream state
 */
export interface AgentStreamState {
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
export interface AgentStreamOptions {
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
export interface AgentStreamResult extends AgentStreamState {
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
export function useAgentStream(options: AgentStreamOptions = {}): AgentStreamResult {
  const { client, isConnected } = useDuctapeContext();
  const { onEvent, onMessage, onThinking, onComplete, onError } = options;

  const [state, setState] = useState<AgentStreamState>({
    events: [],
    content: '',
    isStreaming: false,
    isComplete: false,
    error: null,
    thinking: '',
    isThinking: false,
  });

  const abortRef = useRef(false);

  const reset = useCallback(() => {
    setState({
      events: [],
      content: '',
      isStreaming: false,
      isComplete: false,
      error: null,
      thinking: '',
      isThinking: false,
    });
    abortRef.current = false;
  }, []);

  const stop = useCallback(() => {
    abortRef.current = true;
  }, []);

  const stream = useCallback(
    async (input: AgentRunInput) => {
      if (!isConnected) {
        const error = new Error('WebSocket not connected. Call connect() first.');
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
          sessionId: input.sessionId,
        });

        const allEvents: IAgentStreamEvent[] = [];
        let accumulatedContent = '';
        let accumulatedThinking = '';

        for await (const event of generator) {
          if (abortRef.current) {
            break;
          }

          allEvents.push(event);
          onEvent?.(event);

          // Handle different event types
          if (event.type === 'thinking_start') {
            setState((prev) => ({ ...prev, isThinking: true, thinking: '' }));
          } else if (event.type === 'thinking_delta') {
            const delta = (event.data as { content?: string })?.content || '';
            accumulatedThinking += delta;
            setState((prev) => ({ ...prev, thinking: accumulatedThinking }));
            onThinking?.(accumulatedThinking);
          } else if (event.type === 'thinking_end') {
            setState((prev) => ({ ...prev, isThinking: false }));
          } else if (event.type === 'message_delta') {
            const delta = (event.data as { content?: string })?.content || '';
            accumulatedContent += delta;
            setState((prev) => ({
              ...prev,
              content: accumulatedContent,
              events: allEvents,
            }));
            onMessage?.(accumulatedContent);
          }
        }

        setState((prev) => ({
          ...prev,
          isStreaming: false,
          isComplete: true,
          events: allEvents,
        }));

        onComplete?.(allEvents);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setState((prev) => ({
          ...prev,
          isStreaming: false,
          error,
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
    reset,
  };
}

/**
 * Hook for getting agent execution status
 */
export function useAgentStatus(
  options: { tag: string; executionId: string },
  enabled = true
): { data: IAgentState | null; isLoading: boolean; error: Error | null; refetch: () => Promise<void> } {
  const { client } = useDuctapeContext();
  const [data, setData] = useState<IAgentState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetch = useCallback(async () => {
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

  useEffect(() => {
    if (enabled) {
      fetch();
    }
  }, [enabled, fetch]);

  return { data, isLoading, error, refetch: fetch };
}

/**
 * Hook for sending agent signals (e.g., human-in-loop approval)
 */
export function useAgentSignal(
  options: MutationOptions<void, { tag: string; executionId: string; signal: string; data?: unknown }> = {}
): MutationResult<void, { tag: string; executionId: string; signal: string; data?: unknown }> {
  return useMutation(
    async (client, { tag, executionId, signal, data }) => {
      return client.agents.signal({ tag, executionId, signal, data });
    },
    options
  );
}

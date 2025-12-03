/**
 * Types for Agent Core streaming events
 */

export interface TextEvent {
  type: 'text';
  content: string;
  agent: string;
}

export interface ToolCallEvent {
  type: 'tool_call';
  tool_name: string;
  tool_input: any;
  tool_id: string;
  agent: string;
}

export interface ToolResultEvent {
  type: 'tool_result';
  tool_id: string;
  status: string;
  content: Array<{ text: string }>;
  agent: string;
}

export interface ResultEvent {
  type: 'result';
  stop_reason: string;
  message: any;
  metrics: {
    cycle_count: number;
    input_tokens: number;
    output_tokens: number;
  };
  agent: string;
}

export type AgentEvent = TextEvent | ToolCallEvent | ToolResultEvent | ResultEvent;

/**
 * Callback function types for different event types
 */
export interface AgentEventCallbacks {
  onText?: (event: TextEvent) => void;
  onToolCall?: (event: ToolCallEvent) => void;
  onToolResult?: (event: ToolResultEvent) => void;
  onResult?: (event: ResultEvent) => void;
  onRawEvent?: (event: any) => void;
}

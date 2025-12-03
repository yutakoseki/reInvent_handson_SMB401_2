export enum TraceType {
    'TRACE' = 'trace',
    'TOOL_CALL' = 'tool_call',
    'TOOL_RESULT' = 'tool_result',
    'RESPONSE' = 'response'
}

export interface TraceNotification {
  type: TraceType.TRACE;
  message: any;
  agent: string;
  timestamp: string;
}

export interface ToolCallNotification {
  type: TraceType.TOOL_CALL;
  message: string;
  agent: string;
  timestamp: string;
  tool_name: string;
  parameters: string;
}

export interface ToolResultNotification {
  type: TraceType.TOOL_RESULT;
  message: string;
  agent: string;
  timestamp: string;
}

export interface ResponseNotification {
  type: TraceType.RESPONSE,
  response: string;
  timestamp: string;
  agent: string;
  final: boolean;
}

export type AppSyncNotification = TraceNotification | ToolCallNotification | ToolResultNotification | ResponseNotification;

export interface TraceNotification {
  type: 'trace';
  message: any;
  agent: string;
  timestamp: string;
}

export interface ToolCallNotification {
  type: 'tool_call';
  message: string;
  agent: string;
  timestamp: string;
  tool_name: string;
  parameters: string;
}

export interface ToolResultNotification {
  type: 'tool_result';
  message: string;
  agent: string;
  timestamp: string;
}

export interface ResponseNotification {
  type: 'response',
  response: string;
  timestamp: string;
  agent: string;
  final: boolean;
}

export type Notification = TraceNotification | ToolCallNotification | ToolResultNotification | ResponseNotification;

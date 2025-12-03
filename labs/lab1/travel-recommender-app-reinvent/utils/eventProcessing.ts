import { AgentType, eventOptions, PlanningEvent } from '@/components/planning/PlanningTimeline';
import { AppSyncNotification, TraceType } from './eventProcessingTypes';

// Extract JSON content from the response
export function extractJsonFromResponse(response: string): any {
  try {
    // Use regex to extract content between <out> and </out> tags
    const outTagRegex = /<out>([\s\S]*?)<\/out>/;
    const match = response.match(outTagRegex);

    console.log('Extracted JSON from response:');
    console.log(match);
    
    if (match && match[1]) {
      console.log('JSON content:', match[1].trim())
      return JSON.parse(match[1].trim());
    }
    return null;
  } catch (error) {
    console.error('Error extracting JSON from response:', error);
    return null;
  }
}

// Process AppSync notifications into planning events
export function processNotification(
  notification: AppSyncNotification, 
  // t: (key: string) => string // Add translation function parameter
): { 
  event: PlanningEvent; 
  isComplete: boolean; 
  error?: string;
  extractedData?: any;
} {
  console.log('Processing notification:', notification);
  
  // Extract message from different possible locations
  let message = (notification.type === TraceType.RESPONSE ? notification.response : notification.message) || ''
  
  // Determine event type
  let eventType: PlanningEvent['type'] = eventOptions.REASONING; // default
  let isComplete = false;
  let error: string | undefined = undefined;
  let extractedData: any = null;
  let parameters: string | undefined = undefined;
  let toolName: string | undefined = undefined;

  const agent = notification.agent as AgentType
  
  try{
    // Map notification types to timeline event type
    if(notification.type === TraceType.RESPONSE) {
      if(notification.final) {
        eventType = eventOptions.COMPLETE;
        isComplete = true;
        if (notification.response) {
          extractedData = extractJsonFromResponse(notification.response);
          console.log("Extracted response:")
          console.log(extractedData)
        }
      } else {
        eventType = eventOptions.RESPONSE;
      }
      // overwrite message as it could be huge text
      message = `Agent ${agent} has completed its task returning a successful response!`

    }else if(notification.type === TraceType.TRACE){
      eventType = eventOptions.REASONING

      extractedData = extractJsonFromResponse(notification.message)
      if(extractedData) {
        message = "Task completed. Look at the itinerary and security suggestions!"
      }

    } else if (notification.type === TraceType.TOOL_CALL) {
      eventType = eventOptions.TOOL_CALL
      parameters = notification.parameters
      toolName = notification.tool_name

    } else if (notification.type === TraceType.TOOL_RESULT) {
      eventType = eventOptions.TOOL_RESULT

    }
    
  }catch(e){
    eventType = eventOptions.ERROR
    error = "Error while processing agent progress..."
  }
  
  // Create the event object
  const event: PlanningEvent = {
    id: Date.now().toString(),
    type: eventType,
    message,
    timestamp: new Date(),
    agent,
    ...(eventType === eventOptions.TOOL_CALL ? {parameters, toolName} : {})
  };
  
  return { 
    event,
    isComplete, 
    error,
    extractedData
  };
}

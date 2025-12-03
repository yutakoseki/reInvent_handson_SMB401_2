import { NotificationService } from "../lib/notification";
import { ResponseNotification, ToolCallNotification, ToolResultNotification, TraceNotification } from "../types";
import { getHumanMessage } from "../utils/human-message";
import { TextEvent, ToolCallEvent, ToolResultEvent, ResultEvent } from "./agent-events";

/**
 * Processes agent events and sends appropriate notifications
 */
export class EventProcessor {
  private notificationService: NotificationService;
  private sessionId: string;
  private language: string;

  constructor(notificationService: NotificationService, sessionId: string, language: string) {
    this.notificationService = notificationService;
    this.sessionId = sessionId;
    this.language = language;
  }

  /**
   * Process text events - send to Nova Micro for human-readable summaries
   * Messages now come pre-aggregated, no need to buffer
   */
  async processText(event: TextEvent): Promise<void> {
    try {
      // Skip empty content
      if (!event.content || event.content.trim().length === 0) {
        return;
      }

      // Convert to human-readable message using Nova Micro
      const humanMessage = await getHumanMessage(event.content, this.language)

      const notification: TraceNotification = {
          type: 'trace',
          message: humanMessage,
          agent: event.agent,
          timestamp: Date.now().toString()
        }
      if (humanMessage) {
        await this.notificationService.sendNotification(this.sessionId, notification);
      }
    } catch (error) {
      console.error('Error processing text event:', error);
    }
  }

  /**
   * Process tool call events - send agent, tool name, and parameters
   * (!) This will work ONLY if you have called the tools exactly as specified in the instructions (!)
   * (!) for the AgentCore Gateway configuration, otherwise you will loose this info               (!)
   */
  async processToolCall(event: ToolCallEvent): Promise<void> {
    let params = ''
    if (event.agent === 'security_checker') {
      params = `Country: ${event.tool_input?.country}`
    }else if (event.agent === 'itinerary_creator') {
      if (event.tool_name === 'itineraryTools___searchItineraries'){
        params = `Country: ${event.tool_input?.country}`
        if (event.tool_input?.season) params+= `, season: ${event.tool_input?.season }`
        if (event.tool_input?.travelType) params+= `, travel type: ${event.tool_input?.travelType }`
      }else if (event.tool_name === 'itineraryTools___getItineraryDetails'){
        params = `Looking up at ${event.tool_input?.itineraryId?.split(',')?.length || 0} itineraries to get details`
      }
    }else if (event.agent === 'orchestrator') {
      if (event.tool_input) params = `Agent: ${event.tool_name}`
    }

    const notification: ToolCallNotification = {
        type: 'tool_call',
        tool_name: event.tool_name,
        parameters: params || '',
        agent: event.agent,
        message: `Agent ${event.agent} is calling ${event.tool_name}`,
        timestamp: Date.now().toString()
      }

    try {
      // Send notification with agent, tool name, and parameters
      await this.notificationService.sendNotification(this.sessionId, notification);
    } catch (error) {
      console.error('Error processing tool call event:', error);
    }
  }

  /**
   * Process tool result events
   * - For itinerary_creator: send only confirmation message
   * - For security_checker: send only confirmation message (result might be huge)
   * - For other tools: send a generic confirmation message
   */
  async processToolResult(event: ToolResultEvent): Promise<void> {
    try {
      const notification: ToolResultNotification = {
          type: 'tool_result',
          agent: event.agent,
          timestamp: Date.now().toString(),
          message: ''
      }
      // Handle security_checker tool results - just send confirmation
      if (event.agent === 'security_checker') {

        await this.notificationService.sendNotification(this.sessionId, {
          ...notification,
          message: 'Security information retrieved successfully',
        });
        return;
      }

      // Handle itinerary_creator tools results - just send confirmation
      if (event.agent === 'itinerary_creator') {
        
        await this.notificationService.sendNotification(this.sessionId, {
          ...notification,
          message: 'Itinerary catalog consulted successfully'
        });
        return;
      }

      // Handle orchestrator tools results - could be current_time tool or agents as tools (generic message, otherwise we should work on the tool_id matched with the tool_call)
      if (event.agent === 'orchestrator') {

        await this.notificationService.sendNotification(this.sessionId, {
          ...notification,
          message: 'Tool results successfully ingested by the orchestrator, still working on the user request...'
        });
        return;
        
      }

    } catch (error) {
      console.error('Error processing tool result event:', error);
    }
  }

  /**
   * Process result events - send complete result from agent (final if agent is orchestrator)
   */
  async processResult(event: ResultEvent): Promise<void> {
    try {
      const finalNotification: ResponseNotification = {
        type: 'response',
        response: event.message?.content?.[0]?.text,
        timestamp:  Date.now().toString(),
        agent: event.agent,
        final: event.agent === 'orchestrator'
      }
      // Send the complete result with metrics
      await this.notificationService.sendNotification(this.sessionId, finalNotification);
    } catch (error) {
      console.error('Error processing result event:', error);
    }
  }

  /**
   * Clear all buffers (no longer needed since messages come pre-aggregated)
   */
  clearBuffers(): void {
    // No buffers to clear anymore
  }
}

import { BedrockAgentCoreClient, InvokeAgentRuntimeCommand } from "@aws-sdk/client-bedrock-agentcore";
import { AgentEventCallbacks } from "./agent-events";

/**
 * Service for interacting with Amazon Bedrock AgentCore
 */
export class BedrockAgentCoreService {
  private client: BedrockAgentCoreClient;
  private agentRuntimeArn: string;

  /**
   * Creates a new BedrockAgentCoreService
   * @param region The AWS region
   * @param agentRuntimeArn The ARN of the Bedrock Agent Runtime
   */
  constructor(region: string, agentRuntimeArn: string) {
    const config = { region }; // type is BedrockAgentCoreClientConfig
    this.client = new BedrockAgentCoreClient(config);
    this.agentRuntimeArn = agentRuntimeArn;
  }

  /**
   * Invokes a Bedrock Agent with the given prompt and session ID
   * @param prompt The prompt to send to the agent
   * @param sessionId The session ID for the conversation
   * @param language The language for the response
   * @param callbacks Event callbacks for different event types
   * @returns The complete agent's response
   */
  async invokeAgent(
    prompt: string,
    sessionId: string,
    language: string,
    callbacks?: AgentEventCallbacks
  ): Promise<string> {

    console.log('Calling agent:', { agentRuntimeArn: this.agentRuntimeArn, sessionId, promptLength: prompt.length });

    const input = { // InvokeAgentRuntimeRequest
      contentType: "application/json",
      runtimeSessionId: `session-${sessionId}`,
      traceId: `trace-${Date.now()}`,
      agentRuntimeArn: this.agentRuntimeArn, // required
      qualifier: "DEFAULT", // qualifier=DEFAULT
      payload: new TextEncoder().encode(JSON.stringify({ prompt, language })),
    };

    const command = new InvokeAgentRuntimeCommand(input);

    try {
      console.log("Invoking Bedrock AgentCore...");
      const response = await this.client.send(command);
      console.log("Agent response streaming started");

      if (!response.response) {
        throw new Error("No response stream received from agent");
      }

      // Process the stream in real-time
      const stream = response.response;
      const decoder = new TextDecoder();
      let fullMessage = '';
      let buffer = '';

      // Convert stream to async iterable using the stream's internal iterator
      const reader = stream as any; // The SDK stream should be iterable

      try {
        // Try to read as an async iterable
        if (typeof reader[Symbol.asyncIterator] === 'function') {
          for await (const chunk of reader) {
            const chunkText = decoder.decode(chunk, { stream: true });
            buffer += chunkText;

            // Process complete lines (SSE format: "data: {...}\n")
            const lines = buffer.split('\n');
            buffer = lines.pop() || ''; // Keep incomplete line in buffer

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const jsonStr = line.slice(6).trim();
                  if (jsonStr) {
                    const data = JSON.parse(jsonStr);
                    this.processEvent(data, fullMessage, callbacks);
                    
                    // Accumulate text content for return value
                    if (data.type === 'text' && data.content) {
                      fullMessage += data.content;
                    }
                  }
                } catch (parseError) {
                  console.error("Error parsing SSE data:", parseError);
                }
              }
            }
          }
        } else {
          // Fallback: convert entire stream to string and process
          const streamString = await stream.transformToString("utf-8");
          console.log("Agent response received (non-streaming)", { length: streamString.length });

          const lines = streamString.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const jsonStr = line.slice(6).trim();
                if (jsonStr) {
                  const data = JSON.parse(jsonStr);
                  this.processEvent(data, fullMessage, callbacks);
                  
                  // Accumulate text content for return value
                  if (data.type === 'text' && data.content) {
                    fullMessage += data.content;
                  }
                }
              } catch (parseError) {
                console.error("Error parsing SSE data:", parseError);
              }
            }
          }
        }

        // Process any remaining buffer
        if (buffer.trim() && buffer.startsWith('data: ')) {
          console.log("PROCESS REMAINING BUFFER")
          try {
            const jsonStr = buffer.slice(6).trim();
            if (jsonStr) {
              const data = JSON.parse(jsonStr);
              this.processEvent(data, fullMessage, callbacks);
              
              if (data.type === 'text' && data.content) {
                fullMessage += data.content;
              }
            }
          } catch (parseError) {
            console.error("Error parsing final buffer:", parseError);
          }
        }
      } catch (streamError) {
        console.error("Error reading stream:", streamError);
        throw streamError;
      }

      console.log("Agent response streaming complete", { messageLength: fullMessage.length });
      return fullMessage;
    } catch (error) {
      console.error("Error invoking Bedrock Agent:", error);
      throw error;
    }
  }

  /**
   * Process individual events from the agent stream
   */
  private processEvent(data: any, fullMessage: string, callbacks?: AgentEventCallbacks): void {
    // Call raw event callback if provided
    if (callbacks?.onRawEvent) {
      callbacks.onRawEvent(data);
    }

    // Handle different event types
    switch (data.type) {
      case 'text':
        /** 
        * Example: {"type": "text", "content": "I'll help you create an amazing Japanese adventure! Let me start by checking the current time, 
        * then I'll call all the tools in parallel to gather the information needed.", 
        * "agent": "orchestrator"}
        * 
        * Example (Nova): - should remove thinking tags
        * {"type": "text", "content": "<thinking>To provide the requested information about traveling ...</thinking>\n", 
        * "agent": "security_checker"}
        */
        if (data.content && callbacks?.onText) {
          console.log(`[${data.agent}] Text:`, data.content.substring(0, 100));
          callbacks.onText({
            type: 'text',
            content: data.content,
            agent: data.agent
          });
        }
        break;

      case 'tool_call':
        /**
         * Example: {"type": "tool_call", "tool_name": "current_time", 
         * "tool_input": {"timezone": "UTC"}, "tool_id": "tooluse_ClEqLS-5Tn-5i3DYIITl_Q", 
         * "agent": "orchestrator"}
         * 
         * Example calling agent "security_checker" as a tool:
         * {"type": "tool_call", "tool_name": "security_checker", "tool_input": {"request": "Italy citizen traveling to Japan - ..."}, 
         * "tool_id": "tooluse_jv0WDnqVQEyr7wr1bO6x8Q", "agent": "orchestrator"}
         * 
         * Example calling agent "itinerary_creator" as a tool:
         * {"type": "tool_call", "tool_name": "itinerary_creator", "tool_input": {"request": "Create a 14-day Japanese Cultural Journey itinerary ..."}, 
         * "tool_id": "tooluse_MTKKC-UgS-SzLt87Qs0VdA", "agent": "orchestrator"}
         * 
         * Example calling tool from agent "security_checker":
         * {"type": "tool_call", "tool_name": "countryInfo___getCountryInfo", 
         * "tool_input": {"country": "japan"}, "tool_id": "tooluse_CacvrZcaQLe7-Y8gCsq3Pw", 
         * "agent": "security_checker"}
         */
        if (callbacks?.onToolCall) {
          console.log(`[${data.agent}] Tool call:`, data.tool_name, data.tool_id);
          callbacks.onToolCall({
            type: 'tool_call',
            tool_name: data.tool_name,
            tool_input: data.tool_input,
            tool_id: data.tool_id, // this is not useful - unless we match it with the tool_result id
            agent: data.agent
          });
        }
        break;

      case 'tool_result':
        /**
         * Example: {"type": "tool_result", "tool_id": "tooluse_ClEqLS-5Tn-5i3DYIITl_Q", 
         * "status": "success", "content": [{"text": "2025-10-17T15:47:36.027334+00:00"}], 
         * "agent": "orchestrator"}
         * 
         * Example result of agent tool:
         * {"type": "tool_result", "tool_id": "tooluse_CacvrZcaQLe7-Y8gCsq3Pw", 
         * "status": "success", "content": [{"text": "{\"country\":\"japan\",\"content\":\"# JAPAN TRAVEL SUMMARY\\n\\n## 1. Country Overview\\n\\nJapan is ... Check for updates on travel advisories and health requirements."}]}, 
         * "metrics": {"cycle_count": 2, "input_tokens": 5558, "output_tokens": 1417}, 
         * "agent": "security_checker"}
         * 
         * Example result of orchestrator (result coming from security_checker):
         * {"type": "tool_result", "tool_id": "tooluse_jv0WDnqVQEyr7wr1bO6x8Q", 
         * "status": "success", "content": [{"text": "# OFFICIAL TRAVEL INFORMATION: JAPAN\n\n## ENTRY REQUIREMENTS\n- **Visa Requirements and Application ... advisories and health requirements.\n"}], 
         * "agent": "orchestrator"}
         */
        if (callbacks?.onToolResult) {
          console.log(`[${data.agent}] Tool result:`, data.tool_id, data.status);
          callbacks.onToolResult({
            type: 'tool_result',
            tool_id: data.tool_id, // this is not useful
            status: data.status, // this is not useful
            content: data.content, // it is a json with text field and additional fields inside
            agent: data.agent
          });
        }
        break;

      case 'result':
        /**
         * Example from "itinerary_creator"
         * {"type": "result", "stop_reason": "end_turn", "message": {"role": "assistant", "content": [{"text": "<thinking>\nIt appears that there are no pre-made itineraries in the catalog that perfectly match the adventurous ...Kaiseki, Matcha sweets\n\nEnjoy your adventurous cultural journey through Japan!"}]}, 
         * "metrics": {"cycle_count": 2, "input_tokens": 3485, "output_tokens": 1624}, 
         * "agent": "itinerary_creator"}
         * 
         * Example from orchestrator:
         * {"type": "result", "stop_reason": "end_turn", "message": {"role": "assistant", "content": [{"text": "Perfect! I've gathered all the necessary information. Now let me compile everything into a comprehensive travel plan for your Japanese adventure:\n\n<out>\n{\n  \"security\": ... </out>
         * \n\nPerfect! I've created a ... comprehensive travel plan for your Japanese adventure:\n\n<out>\n{\n  \"security\": \"# 🛡️ INFORMAZIONI DI ... \"viaggio-perfetto\"]\n}\n</out>
         * \n\nPerfect! I've created a comprehensive travel plan for your **14-day Japanese Cultural Journey**! Here's what you're ... Enjoy your unforgettable journey! 🗾✨"}]}, 
         * "metrics": {"cycle_count": 3, "input_tokens": 14502, "output_tokens": 12949}, 
         * "agent": "orchestrator"}
         */
        if (callbacks?.onResult) {
          console.log(`[${data.agent}] Final result:`, data.stop_reason);
          callbacks.onResult({
            type: 'result',
            stop_reason: data.stop_reason,
            message: data.message, // it is a json with content field and additional fields (text) inside
            metrics: data.metrics, // this is not useful
            agent: data.agent
          });
        }
        break;

      default:
        console.log(`[${data.agent}] Unknown event type:`, data.type);
    }
  }
}

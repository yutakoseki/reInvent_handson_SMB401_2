import {
  BedrockRuntimeClient,
  ConverseCommand,
  ConversationRole
} from "@aws-sdk/client-bedrock-runtime";

/**
 * Utility function to convert trace information into human-readable messages
 * using Amazon Bedrock's Converse API
 */

/**
 * Converts trace information JSON to a human-readable message using Bedrock
 * @param traceInfoJson JSON string representation of trace information
 * @param languageCode Optional language code (default: 'en')
 * @returns A human-readable message describing the trace information
 */
export async function getHumanMessage(traceInfo: string, languageCode: string = 'en'): Promise<string | undefined> {
  try {
    // Get the system prompt from environment variable or use default
    const systemPrompt = process.env.HUMAN_MESSAGE_SYSTEM_PROMPT ||
      `You are a system that translates technical agent operations into simple, human-friendly messages. You receive an agent trace and return a concise message explaining what's happening to a user in natural language.
You MUST respond in the language specified by the {language} parameter.
Generate a message that feels conversational and gives the impression of a human expert of a travel agency working on the user's request.

FORMAT YOUR RESPONSE AS:
<response>
Your human-friendly message here
</response>`;

    // Create the Bedrock client
    const bedrockClient = new BedrockRuntimeClient({
      region: process.env.AWS_REGION || 'us-east-1'
    });

    // Prepare the user message with trace info and language
    const userMessage = `${JSON.stringify({content: traceInfo})}, language="${languageCode}"`;
    // Create the input for the ConverseCommand according to the API structure
    const input = {
      modelId: process.env.BEDROCK_MODEL_ID || 'us.amazon.nova-micro-v1:0', // required
      messages: [
        {
          role: ConversationRole.USER,
          content: [ // required
            {
              text: userMessage
            }
          ]
        }
      ],
      system: [
        {
          text: systemPrompt
        }
      ],
      inferenceConfig: {
        maxTokens: 1024,
        temperature: 0.5,
        topP: 0.9
      }
    };

    // Create the command
    const command = new ConverseCommand(input);

    const response = await bedrockClient.send(command);

    // Extract the response text
    if (response.output?.message?.content?.[0]?.text) {
      const responseText = response.output.message.content[0].text;
      // Extract the message from the response
      const responseMatch = /<response>\s*(.*?)\s*<\/response>/s.exec(responseText);
      if (responseMatch && responseMatch[1]) {
        try {
          const parsedResponse = responseMatch[1]
          console.log("Parsed response:")
          console.log(parsedResponse)
          // Return the complete response object instead of just the message
          return parsedResponse || 'Processing your request...';
        } catch (parseError) {
          console.error('Error parsing model response:', parseError);
          return responseText.substring(0, 100) || 'Processing your request...';
        }
      }

      return responseText.substring(0, 100) || 'Processing your request...';
    }

    return 'Processing your request...';
  } catch (error) {
    console.error('Error generating human message:', error);
    return 'Processing your request...';
  }
}

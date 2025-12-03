import { Handler } from 'aws-lambda';
import { NotificationService } from './lib/notification';
import { BedrockAgentCoreService } from './services/bedrock-agentcore';
import { EventProcessor } from './services/event-processor';
import { getTranslations, detectLanguage } from './utils/translations';
import { ResponseNotification } from './types';

export const handler: Handler = async (event, _context) => {
  // Detect language from the request
  const language = detectLanguage(event);
  const t = getTranslations(language);
  console.log("language", language)
  
  // Get configuration from environment variables
  const appsyncEndpoint = process.env.APPSYNC_HTTP_ENDPOINT;
  const channelNamespace = process.env.CHANNEL_NAMESPACE || 'default';
  const awsRegion = process.env.AWS_REGION || 'us-east-1';
  const agentArn = process.env.ESCAPED_AGENT_ARN;


  console.log(event)

  // Validate required environment variables
  if (!appsyncEndpoint) {
    console.error('Missing required environment variable: APPSYNC_HTTP_ENDPOINT');
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Server configuration error: Missing AppSync endpoint' }),
    };
  }

  if (!agentArn) {
    console.error('Missing required environment variables: ESCAPED_AGENT_ARN');
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Server configuration error: Missing Bedrock Agent configuration' }),
    };
  }

  try {

    console.log("event")
    console.log(event)

    const sessionId = event.arguments.sessionId || null; // session id is the user id
    const prompt = event.arguments.prompt || null;
    
    console.log("prompt")
    console.log(prompt)
    // Validate the payload
    if (!prompt || !sessionId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Missing required fields: prompt and sessionId' }),
      };
    }

    console.log(`Received prompt: ${prompt} with session-id: ${sessionId}`);
    console.log("Starting notification service")
    
    // Create notification service
    const notificationService = new NotificationService(
      appsyncEndpoint,
      awsRegion,
      channelNamespace
    );
    
    console.log("Starting event processor")
    
    // Create event processor
    const eventProcessor = new EventProcessor(
      notificationService,
      sessionId,
      language
    );
    
    console.log("Starting bedrock agent service")

    // Create Bedrock Agent service
    const bedrockAgentService = new BedrockAgentCoreService(
      awsRegion,
      agentArn
    );

    console.log("sent first notification")

    // Invoke the Bedrock Agent with streaming callbacks
    const response = await bedrockAgentService.invokeAgent(
      prompt,
      sessionId,
      language,
      {
        // Process text chunks - convert to human-readable messages
        onText: async (event) => {
          await eventProcessor.processText(event);
        },

        // Process tool calls - recognize specialized agents
        onToolCall: async (event) => {
          await eventProcessor.processToolCall(event);
        },

        // Process tool results - extract meaningful information
        onToolResult: async (event) => {
          await eventProcessor.processToolResult(event);
        },

        // Process final result - send complete result
        onResult: async (event) => {
          await eventProcessor.processResult(event);
        }
      }
    );
    console.log("Invoked agent")
    
    // Clear buffers
    eventProcessor.clearBuffers();

    console.log("Final response to send now")
    console.log(response)
    // Send final response

    const finalNotification: ResponseNotification = {
      type: 'response',
      final: true,
      agent: 'orchestrator',
      response: response,
      timestamp:  Date.now().toString()
    }
    await notificationService.sendNotification(sessionId, finalNotification);
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Agent invocation completed successfully',
        sessionId: sessionId
      }),
    };
  } catch (error) {
    console.error('Error processing request:', error);
    
    return {
      statusCode: 500,
      body: JSON.stringify({ 
        message: error instanceof Error ? error.message : 'Internal server error' 
      }),
    };
  }
};

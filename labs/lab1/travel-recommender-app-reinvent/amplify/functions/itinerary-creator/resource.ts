import { defineFunction } from '@aws-amplify/backend';
import { config } from '../../config'

export const itinerarycreator = defineFunction({
  name: 'itinerary-creator',
  entry: './handler.ts',
  environment: {
      APPSYNC_HTTP_ENDPOINT: config.appsyncHttpEndpoint,
      CHANNEL_NAMESPACE: "itinerary-creator",
      ESCAPED_AGENT_ARN: `arn:aws:bedrock-agentcore:us-east-1:${config.awsAccount}:runtime/${config.runtimeId}`
    },
  timeoutSeconds: 300
});
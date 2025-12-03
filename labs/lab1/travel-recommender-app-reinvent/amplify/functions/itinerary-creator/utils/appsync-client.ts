import { SignatureV4 } from '@smithy/signature-v4';
import { HttpRequest } from '@smithy/protocol-http';
import { defaultProvider } from '@aws-sdk/credential-provider-node';
import { Sha256 } from '@aws-crypto/sha256-js';
import { Notification } from '../types';

/**
 * Client for interacting with AWS AppSync Events API
 */
export class AppSyncEventsClient {
  private endpoint: string;
  private region: string;

  /**
   * Creates a new AppSyncEventsClient
   * @param endpoint The AppSync Events API endpoint
   * @param region The AWS region
   */
  constructor(endpoint: string, region: string) {
    this.endpoint = endpoint;
    this.region = region;
  }

  /**
   * Publishes an event to an AppSync Events API channel
   * @param channel The channel to publish to
   * @param eventData The event data to publish
   * @returns The response from the AppSync Events API
   */
  async publishEvent(channel: string, eventData: Notification): Promise<any> {
    // Create the request body
    const requestBody = JSON.stringify({
      channel: channel,
      events: [JSON.stringify(eventData)],
    });

    // Create the full URL for the AppSync endpoint
    const fullUrl = `https://${this.endpoint}/event`;
    const parsedUrl = new URL(fullUrl);

    // Create an HTTP request object
    const request = new HttpRequest({
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        host: parsedUrl.hostname,
      },
      body: requestBody,
    });

    // Sign the request with IAM credentials
    const signer = new SignatureV4({
      credentials: defaultProvider(),
      region: this.region,
      service: 'appsync',
      sha256: Sha256,
    });

    const signedRequest = await signer.sign(request);

    // Convert to a fetch request
    const fetchOptions = {
      method: signedRequest.method,
      headers: signedRequest.headers,
      body: signedRequest.body,
    };

    // Send the request
    const response = await fetch(fullUrl, fetchOptions);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to publish event: ${response.status} - ${errorText}`);
    }

    return response.json();
  }
}

import { AppSyncEventsClient } from '../utils/appsync-client';
import { Notification } from '../types';

/**
 * Notification service for sending events to AppSync Events API
 */
export class NotificationService {
  private appSyncClient: AppSyncEventsClient;
  private channelNamespace: string;

  /**
   * Creates a new NotificationService
   * @param appsyncEndpoint The AppSync Events API endpoint
   * @param region The AWS region
   * @param channelNamespace The channel namespace (default: 'default')
   */
  constructor(appsyncEndpoint: string, region: string, channelNamespace: string = 'default') {
    this.appSyncClient = new AppSyncEventsClient(appsyncEndpoint, region);
    this.channelNamespace = channelNamespace;
  }

  /**
   * Sends a notification event to a specific session
   * @param sessionId The session ID to send the notification to
   * @param data The notification data
   * @returns The response from the AppSync Events API
   */
  async sendNotification(sessionId: string, data: Notification): Promise<any> {
    const channel = `${this.channelNamespace}/${sessionId}`;
    return this.appSyncClient.publishEvent(channel, data);
  }
}

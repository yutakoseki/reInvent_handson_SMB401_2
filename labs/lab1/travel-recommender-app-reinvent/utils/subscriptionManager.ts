import { events, type EventsChannel } from 'aws-amplify/api';
import { processNotification } from './eventProcessing';
import { agentOptions, eventOptions, PlanningEvent } from '@/components/planning/PlanningTimeline';
import outputs from "@/amplify_outputs.json";

import { Amplify } from 'aws-amplify';
import { parseAmplifyConfig } from 'aws-amplify/utils';
import { config } from '../amplify/config'

const amplifyConfig = parseAmplifyConfig(outputs);

export interface SubscriptionCallbacks {
  onEvent: (event: PlanningEvent) => void;
  onComplete: (isComplete: boolean) => void;
  onError: (error: string) => void;
  onExtractedData?: (data: any) => void;
  onConnectionStatusChange: (isActive: boolean) => void;
  t: (key: string) => string; // Add translation function
}

export async function subscribeToEvents(
  sessionId: string,
  callbacks: SubscriptionCallbacks
): Promise<{ channel: EventsChannel; connectionEvent: PlanningEvent }> {
  try {
    console.log(`Subscribing to events for session: ${sessionId}`);
    
    // TODO: do it at the beginning
    if(config.appsyncHttpEndpoint.includes('appsync-api')){ // check if the variable has been correctly populated
      Amplify.configure(
      {
        ...amplifyConfig,
        API: {
          ...amplifyConfig.API,
          Events: {
            endpoint: `https://${config.appsyncHttpEndpoint}/event`, // TODO
            region: "us-east-1",
            defaultAuthMode: 'userPool'
          }
        }
      });
    }else {
      console.log("Error: appsyncHttpEndpoint is not correctly populated in the amplify/config.ts file")
    }

    // Connect to the AppSync real-time API
    console.log('Connecting to channel:', `itinerary-creator/${sessionId}`);
    const channel = await events.connect(`itinerary-creator/${sessionId}`);
    
    console.log('Successfully connected to channel');
    
    // Subscribe to events on this channel
    channel.subscribe({
      next: (data) => {
        console.log('Received event:', data);
        
        // Process the notification
        try {
          // The event data might be in data.event if it's wrapped
          const eventData = data.event ? data.event : data;
          const result = processNotification(eventData);
          
          // Call the appropriate callbacks
          callbacks.onEvent(result.event);
          
          if (result.isComplete) {
            callbacks.onComplete(true);
          }
          
          if (result.error) {
            callbacks.onError(result.error);
          }
          
          if (result.extractedData && callbacks.onExtractedData) {
            callbacks.onExtractedData(result.extractedData);
          }
          
          // Set subscription as active once we receive the first event
          callbacks.onConnectionStatusChange(true);
        } catch (e) {
          console.error('Error processing event data:', e);
        }
      },
      error: (err) => {
        console.error('Subscription error:', err);
        callbacks.onError('Lost connection to planning updates. Please refresh the page.');
        callbacks.onConnectionStatusChange(false);
      }
    });
    
    console.log('Subscription set up successfully');

    // Create success connection event
    const successEvent: PlanningEvent = {
      id: Date.now().toString(),
      type: eventOptions.START,
      message: callbacks.t('events.connectedToUpdates'),
      timestamp: new Date(),
      agent: agentOptions.ORCHESTRATOR
    };
    
    return { channel, connectionEvent: successEvent };
  } catch (err) {
    console.error('Error connecting to AppSync real-time API:', err);
    throw err;
  }
}

export function setupInactivityTimeout(
  timeoutRef: React.MutableRefObject<NodeJS.Timeout | null>,
  lastEventTime: number,
  isComplete: boolean,
  callbacks: {
    onTimeout: (message: string) => void;
    onCleanup: () => void;
    t: (key: string) => string; // Add translation function
  }
): void {
  // Clear any existing timeout
  if (timeoutRef.current) {
    clearTimeout(timeoutRef.current);
  }
  
  // Set a new timeout for 15 minutes (900000 ms)
  timeoutRef.current = setTimeout(() => {
    const currentTime = Date.now();
    const timeSinceLastEvent = currentTime - lastEventTime;
    
    // If it's been more than 15 minutes since the last event and we're not complete
    if (timeSinceLastEvent > 900000 && !isComplete) {
      console.log('No events received for 15 minutes, timing out');
      
      // Call the timeout callback
      callbacks.onTimeout(callbacks.t('events.planningTimeout'));
      
      // Call the cleanup callback
      callbacks.onCleanup();
    } else if (!isComplete) {
      // If we're still waiting for events, check again in 10 seconds
      setupInactivityTimeout(timeoutRef, lastEventTime, isComplete, callbacks);
    }
  }, 10000); // Check every 10 seconds
}

'use client';

import { useEffect, useRef } from 'react';
import { generateClient } from 'aws-amplify/api';
import { Schema } from '@/amplify/data/resource';

interface SocialStatsSubscriptionProps {
  socialUsername: string;
  onUpdate: (stats: any[]) => void;
  onError: (error: string) => void;
}

export default function SocialStatsSubscription({ 
  socialUsername, 
  onUpdate, 
  onError 
}: SocialStatsSubscriptionProps) {
  // Use a ref to track if the subscription is already set up
  const subscriptionRef = useRef<any>(null);
  
  const client = generateClient<Schema>({
    authMode: 'userPool',
  });

  useEffect(() => {
    // if (!socialUsername) return;
    socialUsername = 'workshopTravel2025'
    
    // If we already have a subscription, don't create another one
    if (subscriptionRef.current) {
      console.log('Subscription already exists, not creating a new one');
      return;
    }

    console.log('Setting up SocialStats subscription for:', socialUsername);
    
    // Subscribe to SocialStats model changes
    const subscription = client.models.SocialStats.observeQuery({
      filter: {
        account_username: {
          eq: socialUsername
        }
      }
    }).subscribe({
      next: ({items}) => {
        console.log('Subscription update received:', items);
        onUpdate(items);
      },
      error: (error) => {
        console.error('Subscription error:', error);
        onError('Error receiving updates. Please refresh the page.');
        // Clear the subscription reference on error
        subscriptionRef.current = null;
      }
    }, []);
    
    // Store the subscription in the ref
    subscriptionRef.current = subscription;

    // Clean up subscription when component unmounts
    return () => {
      console.log('Cleaning up SocialStats subscription');
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, [socialUsername]); // Remove onUpdate and onError from dependencies

  // This component doesn't render anything
  return null;
}

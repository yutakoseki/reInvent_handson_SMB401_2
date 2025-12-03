'use client';

import { ReactNode, useEffect, useState } from 'react';
import { Amplify } from 'aws-amplify';
import { fetchAuthSession, signOut } from 'aws-amplify/auth';
import { Loader, Center, Button, Stack, Text } from '@mantine/core';
import amplifyConfig from '@/amplify_outputs.json';

// This component handles Amplify configuration on the client side
export function AmplifyClientProvider({ children }: { children: ReactNode }) {
  const [isConfigured, setIsConfigured] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    // Configure Amplify
    const configureAmplify = async () => {
      try {
        // Configure Amplify with the imported config
        Amplify.configure(amplifyConfig);
        
        // Try to get the current session to verify configuration
        try {
          await fetchAuthSession();
        } catch (sessionError) {
          // It's okay if this fails due to not being logged in
          console.log('No active auth session (expected if not logged in)');
        }
        
        setIsConfigured(true);
      } catch (error) {
        console.error('Error configuring Amplify:', error);
        setAuthError('Failed to configure authentication. Please refresh the page.');
        // Still set as configured to avoid blocking the UI
        setIsConfigured(true);
      }
    };

    configureAmplify();
  }, []);

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await signOut();
      window.location.href = '/'; // Redirect to home page after sign out
    } catch (error) {
      console.error('Error signing out:', error);
      setAuthError('Failed to sign out. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isConfigured) {
    return (
      <Center style={{ height: '100vh' }}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (authError) {
    return (
      <Center style={{ height: '100vh' }}>
        <Stack align="center">
          <Text color="red">{authError}</Text>
          <Button onClick={handleSignOut} loading={isSigningOut}>
            Sign Out and Retry
          </Button>
        </Stack>
      </Center>
    );
  }

  return <>{children}</>;
}

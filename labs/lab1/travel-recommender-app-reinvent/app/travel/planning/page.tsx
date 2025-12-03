'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Container, 
  Paper, 
  Title, 
  Text, 
  Group,
  Badge, 
  Card, 
  Image, 
  ThemeIcon,
  Box,
  Stack,
  useMantineTheme,
  Avatar
} from '@mantine/core';
import { 
  IconSparkles,
  IconAlertCircle,
  IconListSearch,
  IconBuildingSkyscraper,
  IconMapPin,
  IconRoute
} from '@tabler/icons-react';
import { AppHeader } from '@/components/AppHeader';
import { type EventsChannel, generateClient } from 'aws-amplify/api';
import { Schema } from '@/amplify/data/resource';
import { getCurrentUser } from 'aws-amplify/auth';
import { PlanningTimeline, PlanningEvent, eventOptions, agentOptions } from '@/components/planning/PlanningTimeline';
import { CompletionMessage } from '@/components/planning/CompletionMessage';
import { subscribeToEvents, setupInactivityTimeout } from '@/utils/subscriptionManager';
import { downloadItinerary, shareItinerary } from '@/utils/itineraryActions';
import { useLanguage } from '@/contexts/LanguageContext';

// Define the destination structure
interface Destination {
  id: string;
  name: string;
  country: string;
  image: string;
}

export default function PlanningPage() {
  const { language, t } = useLanguage();
  // State for planning process
  
  // Company options with translations
  const companyOptions = [
    { value: 'ALONE', label: t('preferences.soloTraveler') },
    { value: 'COUPLE', label: t('preferences.coupleTravel') },
    { value: 'SMALL_GROUP', label: t('preferences.smallGroup') },
    { value: 'LARGE_GROUP', label: t('preferences.largeGroup') },
  ];

  // Helper function to get label for company option
  const getLabelForCompanyOption = (value: string) => ({
    value,
    label: companyOptions.find(option => option.value === value)?.label || value
  });
  const [planningEvents, setPlanningEvents] = useState<PlanningEvent[]>([]);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subscriptionActive, setSubscriptionActive] = useState(false);
  const [lastEventTime, setLastEventTime] = useState<number>(Date.now());
  
  // State for itinerary results
  const [itinerary, setItinerary] = useState<string>('');
  const [security, setSecurity] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  
  // Refs
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const channelRef = useRef<EventsChannel | null>(null);
  
  // Hooks
  const router = useRouter();
  const searchParams = useSearchParams();
  const destinationId = searchParams.get('destination');
  const theme = useMantineTheme();
  
  // Generate client for API calls
  const client = generateClient<Schema>({
    authMode: 'userPool',
  });

  // Initialize the planning process
  useEffect(() => {
    if (destinationId) {
      // Set the destination from localStorage
      try {
        // destination id
        const dest = JSON.parse(localStorage.getItem('destination') || '{}');
        setDestination(dest || null);
      } catch (e) {
        console.error('Error parsing destination from localStorage:', e);
      }
      
      // Start the planning process
      initializePlanning();
      
      // Set up timeout to check for inactivity
      setupInactivityTimeout(
        timeoutRef, 
        lastEventTime, 
        isComplete, 
        {
          onTimeout: (message) => {
            addEvent({
              id: Date.now().toString(),
              type: eventOptions.ERROR,
              message: 'Planning process timed out',
              timestamp: new Date(),
              agent: agentOptions.ORCHESTRATOR
            });
            setError(message);
            setSubscriptionActive(false);
          },
          onCleanup: () => {
            if (channelRef.current) {
              try {
                channelRef.current.close();
              } catch (e) {
                console.error('Error closing channel:', e);
              }
            }
          },
          t: t // Add translation function
        }
      );
    } else {
      setError('No destination selected. Please go back and select a destination.');
    }
    
    // Cleanup function
    return () => {
      if (channelRef.current) {
        try {
          console.log('Closing channel connection');
          channelRef.current.close();
        } catch (e) {
          console.error('Error closing channel:', e);
        }
      }
      
      // Clear the timeout if it exists
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [destinationId]);

  // Initialize the planning process and subscribe to events
  const initializePlanning = async () => {
    try {
      // Get the current user
      const user = await getCurrentUser();
      
      // Add initial event
      addEvent({
        id: Date.now().toString(),
        type: eventOptions.START,
        message: t('planning.startPlanningProcess'),
        timestamp: new Date(),
        agent: agentOptions.ORCHESTRATOR
      });
      
      // Subscribe to planning events - the Lambda is already triggered in the destination page
      try {
        const { channel, connectionEvent } = await subscribeToEvents(
          destinationId as string,
          {
            onEvent: (event) => {
              addEvent(event);
              setLastEventTime(Date.now());
            },
            onComplete: (complete) => setIsComplete(complete),
            onError: (errorMessage) => setError(errorMessage),
            onExtractedData: (data) => {
              if (data) {
                console.log('Extracted data:', data);
                setItinerary(data.itinerary || '');
                setSecurity(data.security || '');
                setTitle(data.title || '');
                setTags(data.tags || []);
              }
            },
            onConnectionStatusChange: (active) => setSubscriptionActive(active),
            t: t // Add translation function
          }
        );
        
        // Store the channel for cleanup
        channelRef.current = channel;
        
        // Add the connection event
        addEvent(connectionEvent);
      } catch (err) {
        console.error('Error subscribing to events:', err);
        setError(`Failed to subscribe to planning updates: ${err instanceof Error ? err.message : String(err)}`);
        setSubscriptionActive(false);
      }
    } catch (err) {
      console.error('Error initializing planning:', err);
      setError('Failed to initialize planning process. Please try again.');
    }
  };

  // Add a new event to the list
  const addEvent = (event: PlanningEvent) => {
    setPlanningEvents(prev => [...prev, {
      ...event,
      id: `${event.id}-${Date.now()}` // Ensure unique IDs by adding timestamp
    }]);
    
    if (event.type === eventOptions.COMPLETE) {
      setIsComplete(true);
    }
    
    if (event.type === eventOptions.ERROR) {
      setError(event.message);
    }
  };

  // Handle view itinerary button click
  const handleViewItinerary = () => {
    // Navigate to the itinerary page
    router.push(`/travel/itinerary?destination=${destinationId}`);
  };
  
  // Handle continue with planning button click
  const handleContinuePlanning = () => {
      const preferences = localStorage.getItem('notes') || ''
      const userSettings = JSON.parse(localStorage.getItem('userSettings')|| '{}')
      const travelPref = {
        duration: userSettings?.duration,
        age: userSettings?.age,
        type: userSettings?.type,
        budget: userSettings?.budget,
        company: userSettings?.company,
        months: userSettings?.months,
        notes: preferences  
      }
      const selectedDestination = destination

      // Save results to localStorage before navigating
      const travelResults = {
        timestamp: Date.now(),
        destinationId,
        selectedDestination,
        itinerary,
        title,
        tags,
        travelPref,
        security
      };
      localStorage.setItem('travelResults', JSON.stringify(travelResults));
      router.push('/travel/itinerary');
  };

  // Handle download itinerary button click
  const handleDownloadItinerary = () => {
    downloadItinerary(title, itinerary);
  };

  // TODO: to be implemented
  // Handle share itinerary button click
  const handleShareItinerary = () => {
    shareItinerary(title);
  };

  return (
    <main style={{ 
      background: `linear-gradient(180deg, ${theme.colors.cyan[0]} 0%, ${theme.colors.indigo[0]} 100%)`,
      minHeight: '100vh'
    }}>
      <Authenticator>
      <AppHeader />
        <Container size="md" py="xl">
          {/* Main Planning Card */}
          <Paper 
            shadow="sm" 
            p="xl" 
            radius="lg" 
            withBorder 
            mb="xl" 
            style={{
              background: theme.white,
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)'
            }}
          >
            <Group mb="xl">
              <Group>
                <Avatar 
                  size={48} 
                  radius="xl" 
                  color="cyan"
                  style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                >
                  <IconSparkles size={28} />
                </Avatar>
                <Title order={2} style={{ color: theme.colors.cyan[7] }}>{t('planning.travelPlanCreation')}</Title>
              </Group>
              
              {subscriptionActive ? (
                <Badge 
                  color="teal" 
                  variant="filled" 
                  size="lg"
                  radius="md"
                  px="md"
                  style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                  {t('planning.realTimeUpdates')}
                </Badge>
              ) : (
                <Badge 
                  color="orange" 
                  variant="filled" 
                  size="lg"
                  radius="md"
                  px="md"
                  style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                  {t('readyToGo.connectionInProgress')}
                </Badge>
              )}
            </Group>
            
            {/* Destination Card */}
            {destination && (
              <Card 
                shadow="sm" 
                p="lg" 
                radius="md" 
                withBorder 
                mb="xl"
                style={{
                  background: `linear-gradient(to right, ${theme.colors.cyan[0]}, ${theme.white})`,
                  borderLeft: `4px solid ${theme.colors.cyan[5]}`
                }}
              >
                <Group>
                  <Image 
                    src={destination.image} 
                    width={100} 
                    height={100} 
                    radius="md" 
                    alt={destination.name}
                    style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
                  />
                  <div>
                    <Text fw={600} size="xl" style={{ color: theme.colors.cyan[7] }}>
                      {t('planning.planningFor')} {destination.name}
                    </Text>
                    <Text color={theme.colors.gray[6]} size="md">{destination.country}</Text>
                    <Text size="sm" mt="xs" style={{ maxWidth: '400px' }}>
                      {t('planning.creatingPersonalizedPlan')}
                    </Text>
                  </div>
                </Group>
              </Card>
            )}
            
            {/* Planning Timeline */}
            <Box mb="xl">
              <Title order={4} mb="md" style={{ color: theme.colors.indigo[7] }}>
                {t('planning.planningUpdates')}
              </Title>
              <PlanningTimeline events={planningEvents} isComplete={isComplete} />
            </Box>
            
            {/* Error Message */}
            {error && (
              <Paper 
                p="md" 
                radius="md" 
                withBorder 
                mb="xl" 
                style={{
                  background: theme.colors.red[0],
                  borderLeft: `4px solid ${theme.colors.red[6]}`
                }}
              >
                <Group>
                  <ThemeIcon color="red" size="lg" radius="xl">
                    <IconAlertCircle size="1.2rem" />
                  </ThemeIcon>
                  <Text color={theme.colors.red[7]} fw={500}>{error}</Text>
                </Group>
              </Paper>
            )}
            
            {/* Completion Message with Itinerary Results */}
            <CompletionMessage 
              isComplete={isComplete}
              destinationName={destination?.name}
              title={title}
              tags={tags}
              security={security}
              itinerary={itinerary}
              onDownload={handleDownloadItinerary}
              onShare={handleShareItinerary}
              onContinue={handleContinuePlanning}
            />
          </Paper>
          
          {/* Planning Process Explanation */}
          <Paper 
            shadow="sm" 
            p="xl" 
            radius="lg" 
            withBorder
            style={{
              background: theme.white,
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}
          >
            <Title order={4} mb="md" style={{ color: theme.colors.indigo[7] }}>
              {t('planning.howWeCreatePlan')}
            </Title>
            
            <Stack>
              <Card 
                withBorder 
                p="sm" 
                radius="md"
                style={{
                  borderLeft: `3px solid ${theme.colors.blue[5]}`,
                  background: theme.colors.blue[0]
                }}
              >
                <Group>
                  <ThemeIcon color="blue" size="lg" radius="md" variant="light">
                    <IconListSearch size="1.2rem" />
                  </ThemeIcon>
                  <Text fw={600} style={{ color: theme.colors.blue[7] }}>{t('planning.preferencesAnalysis')}</Text>
                </Group>
                <Text size="sm" color="dimmed" mt="xs">
                  {t('planning.preferencesAnalysisDesc')}
                </Text>
              </Card>
              
              <Card 
                withBorder 
                p="sm" 
                radius="md"
                style={{
                  borderLeft: `3px solid ${theme.colors.violet[5]}`,
                  background: theme.colors.violet[0]
                }}
              >
                <Group>
                  <ThemeIcon color="violet" size="lg" radius="md" variant="light">
                    <IconBuildingSkyscraper size="1.2rem" />
                  </ThemeIcon>
                  <Text fw={600} style={{ color: theme.colors.violet[7] }}>{t('planning.accommodationSelection')}</Text>
                </Group>
                <Text size="sm" color="dimmed" mt="xs">
                  {t('planning.accommodationSelectionDesc')}
                </Text>
              </Card>
              
              <Card 
                withBorder 
                p="sm" 
                radius="md"
                style={{
                  borderLeft: `3px solid ${theme.colors.teal[5]}`,
                  background: theme.colors.teal[0]
                }}
              >
                <Group>
                  <ThemeIcon color="teal" size="lg" radius="md" variant="light">
                    <IconMapPin size="1.2rem" />
                  </ThemeIcon>
                  <Text fw={600} style={{ color: theme.colors.teal[7] }}>{t('planning.attractionDiscovery')}</Text>
                </Group>
                <Text size="sm" color="dimmed" mt="xs">
                  {t('planning.attractionDiscoveryDesc')}
                </Text>
              </Card>
              
              <Card 
                withBorder 
                p="sm" 
                radius="md"
                style={{
                  borderLeft: `3px solid ${theme.colors.orange[5]}`,
                  background: theme.colors.orange[0]
                }}
              >
                <Group>
                  <ThemeIcon color="orange" size="lg" radius="md" variant="light">
                    <IconRoute size="1.2rem" />
                  </ThemeIcon>
                  <Text fw={600} style={{ color: theme.colors.orange[7] }}>{t('planning.itineraryOptimization')}</Text>
                </Group>
                <Text size="sm" color="dimmed" mt="xs">
                  {t('planning.itineraryOptimizationDesc')}
                </Text>
              </Card>
            </Stack>
          </Paper>
        </Container>
        </Authenticator>
    </main>
  );
}

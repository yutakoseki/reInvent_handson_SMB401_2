'use client';

import { 
  Paper, 
  Title, 
  Text, 
  Stack, 
  ThemeIcon,
  Transition,
  useMantineTheme,
  Group,
  Avatar
} from '@mantine/core';
import { IconCheck, IconPlane } from '@tabler/icons-react';
import { ItineraryResult } from '@/components/ItineraryResult';
import { useLanguage } from '@/contexts/LanguageContext';

interface CompletionMessageProps {
  isComplete: boolean;
  destinationName?: string;
  title?: string;
  tags?: string[];
  security?: string;
  itinerary?: string;
  onDownload: () => void;
  onShare: () => void;
  onContinue?: () => void;
}

export function CompletionMessage({ 
  isComplete, 
  destinationName,
  title,
  tags,
  security,
  itinerary,
  onDownload,
  onShare,
  onContinue
}: CompletionMessageProps) {
  const { t } = useLanguage();
  const theme = useMantineTheme();
  
  if (!isComplete) return null;
  
  const hasItineraryData = !!title && !!itinerary;
  
  // Custom colors for a more vibrant, travel-themed design
  const colors = {
    successGradient: `linear-gradient(135deg, ${theme.colors.teal[6]}, ${theme.colors.cyan[6]})`,
    successBg: theme.colors.teal[0],
    textLight: theme.white,
    textDark: theme.colors.dark[7]
  };
  
  return (
    <Transition mounted={isComplete} transition="fade" duration={400}>
      {(styles) => (
        <Stack style={styles}>
          {/* Success Message with enhanced styling */}
          <Paper 
            p="xl" 
            radius="lg" 
            withBorder 
            style={{ 
              background: colors.successGradient,
              color: colors.textLight,
              boxShadow: theme.shadows.md
            }}
          >
            <Stack align="center">
              <Avatar 
                size={80} 
                radius={80} 
                color="white"
                style={{ 
                  border: `4px solid ${theme.white}`,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}
              >
                <IconCheck size={40} />
              </Avatar>
              
              <Title order={2} style={{
                fontSize: '2.2rem',
                fontWeight: 600,
                letterSpacing: '0.5px',
                textShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>
                {t('planning.travelPlanReady')}
              </Title>
              
              <Text size="lg" style={{
                maxWidth: '600px',
                lineHeight: 1.6,
                fontSize: '1.1rem'
              }}>
                {`${t('planning.createdPersonalizedItinerary').replace('{destinationName}', destinationName || 'destination')} ${t('planning.discoverPersonalizedPlan')}`}
              </Text>
        
            </Stack>
          </Paper>
          
          {/* Itinerary Results - Displayed directly below the success message */}
          {hasItineraryData && (
            <ItineraryResult
              title={title || ''}
              tags={tags || []}
              security={security || ''}
              itinerary={itinerary || ''}
              onDownload={onDownload}
              onShare={onShare}
              onContinue={onContinue}
            />
          )}
        </Stack>
      )}
    </Transition>
  );
}

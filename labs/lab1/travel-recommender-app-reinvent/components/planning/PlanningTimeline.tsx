'use client';

import { 
  Timeline, 
  Text, 
  Paper, 
  ThemeIcon, 
  Box, 
  Loader,
  Group,
  useMantineTheme
} from '@mantine/core';
import { 
  IconBrain,
  IconMapPin,
  IconLock,
  IconPlane,
  IconFileLike
} from '@tabler/icons-react';
import { useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export enum agentOptions {
  'ORCHESTRATOR' = 'orchestrator',
  'SECURITY' = 'security_checker',
  'ITINERARY' = 'itinerary_creator'
}

export type AgentType = agentOptions

export enum eventOptions {
  'START' = 'START',
  'REASONING' = 'REASONING',
  'TOOL_CALL' = 'TOOL_CALL',
  'TOOL_RESULT' = 'TOOL_RESULT',
  'RESPONSE' = 'RESPONSE',
  'COMPLETE' = 'COMPLETE',
  'ERROR' = 'ERROR'
}

// Define the structure of planning events
export interface PlanningEvent {
  id: string;
  type: eventOptions.START | eventOptions.REASONING | eventOptions.TOOL_CALL | eventOptions.TOOL_RESULT | eventOptions.RESPONSE | eventOptions.COMPLETE | eventOptions.ERROR;
  agent: agentOptions.ORCHESTRATOR | agentOptions.SECURITY | agentOptions.ITINERARY;
  message: string;
  timestamp: Date;
  parameters?: string;
  toolName?: string;
}

interface PlanningTimelineProps {
  events: PlanningEvent[];
  isComplete: boolean;
}

export function PlanningTimeline({ events, isComplete }: PlanningTimelineProps) {
  const theme = useMantineTheme();
  const { t } = useLanguage();
  const timelineEndRef = useRef<HTMLDivElement>(null);
  
  // Scroll to the bottom of the timeline when new events are added
  useEffect(() => {
    if (timelineEndRef.current && events.length > 0) {
      timelineEndRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end',
        inline: 'nearest'
      });
    }
  }, [events]);

  // Get icon for event type
  const getEventIcon = (agent: PlanningEvent['agent']) => {
    switch (agent) {
      case agentOptions.ORCHESTRATOR:
        return <IconBrain size="1.2rem" />;
      case agentOptions.SECURITY:
        return <IconLock size="1.2rem" />;
      case agentOptions.ITINERARY:
        return <IconMapPin size="1.2rem" />;
      default:
        return <IconBrain size="1.2rem" />;
    }
  };

  // Get color for event type
  const getEventColor = (type: PlanningEvent['type']) => {
    switch (type) {
      case eventOptions.START:
        return 'violet';
      case eventOptions.REASONING:
        return 'violet';
      case eventOptions.TOOL_CALL:
        return 'blue';
      case eventOptions.TOOL_RESULT:
        return 'cyan';
      case eventOptions.RESPONSE:
        return 'indigo';
      case eventOptions.COMPLETE:
        return 'teal';
      case eventOptions.ERROR:
        return 'red';
      default:
        return 'gray';
    }
  };



  return (
    <Paper 
      withBorder 
      p="md" 
      radius="md" 
      style={{ 
        maxHeight: '400px', 
        overflow: 'auto',
        background: theme.colors.gray[0],
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
      }}
    >
      <Timeline active={events.length - 1} bulletSize={28} lineWidth={2}>
        {events.map((event, index) => {
          
          let icon = getEventIcon(event.agent);
          let color = getEventColor(event.type);
          if(event.type == eventOptions.START) icon = <IconPlane size="1.2rem" />
          if(event.type == eventOptions.COMPLETE) icon = <IconFileLike size="1.2rem" />
          
          return (
            <Timeline.Item 
              key={event.id} 
              bullet={
                <ThemeIcon 
                  color={color} 
                  size={28} 
                  radius="xl"
                  style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                  {icon}
                </ThemeIcon>
              } 
              title={
                <Text fw={500} style={{ color: theme.colors[color][7] }}>
                  {event.message}
                </Text>
              }
            >
              <Text color="dimmed" size="sm" style={{ fontStyle: 'italic' }}>
                {event.timestamp.toLocaleTimeString()}
              </Text>
              
              {event.type === eventOptions.TOOL_CALL && (
                <Paper 
                  withBorder 
                  p="xs" 
                  mt="xs" 
                  style={{
                    background: theme.colors[color][0],
                    borderLeft: `3px solid ${theme.colors[color][5]}`,
                    borderRadius: '0 4px 4px 0'
                  }}
                >
                  <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                    {event.parameters}
                  </Text>
                  {/* TODO: use the toolName somehow */}
                </Paper>
              )}
              
              {/* Add animation for the latest item */}
              {index === events.length - 1 && !isComplete && (
                <Box mt="xs">
                  <Loader size="sm" variant="dots" color={color} />
                </Box>
              )}
            </Timeline.Item>
          );
        })}
        
        {/* Empty div for scrolling to the end */}
        <div ref={timelineEndRef} style={{ height: 1 }} />
      </Timeline>
      
      {events.length === 0 && (
        <Group justify="center" py="xl">
          <Loader size="sm" color="cyan" />
          <Text c="dimmed">{t('timeline.initializingProcess')}</Text>
        </Group>
      )}
    </Paper>
  );
}

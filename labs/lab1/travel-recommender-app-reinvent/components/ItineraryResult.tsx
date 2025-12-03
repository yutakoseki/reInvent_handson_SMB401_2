'use client';

import { 
  Paper, 
  Title, 
  Text, 
  Group, 
  Badge, 
  Box, 
  Stack,
  Button,
  ThemeIcon,
  List,
  useMantineTheme,
  Divider,
  Avatar,
  Tooltip
} from '@mantine/core';
import { 
  IconDownload, 
  IconShare, 
  IconAlertCircle,
  IconTag,
  IconMapPin,
  IconInfoCircle,
  IconPlane,
  IconSun,
  IconHotelService,
  IconCamera,
  IconArrowRight
} from '@tabler/icons-react';
import ReactMarkdown from 'react-markdown';
import { useLanguage } from '@/contexts/LanguageContext';

interface ItineraryResultProps {
  title: string;
  tags: string[];
  security: string;
  itinerary: string;
  onDownload: () => void;
  onShare: () => void;
  onContinue?: () => void;
}

export function ItineraryResult({ 
  title, 
  tags, 
  security, 
  itinerary,
  onDownload,
  onShare,
  onContinue
}: ItineraryResultProps) {
  const { t } = useLanguage();
  const theme = useMantineTheme();

  console.log(onContinue)

  // Custom color palette for a travel-themed design
  const colors = {
    primary: theme.colors.cyan[7],
    secondary: theme.colors.indigo[6],
    accent: theme.colors.teal[5],
    warning: theme.colors.yellow[5],
    background: {
      light: theme.colors.cyan[0],
      medium: theme.colors.cyan[0],
      dark: theme.colors.cyan[1]
    },
    text: {
      primary: theme.colors.dark[7],
      secondary: theme.colors.gray[6],
      light: theme.white
    }
  };

  return (
    <Stack >
      {/* Title Section with enhanced styling */}
      <Paper 
      p="xl" radius="lg" withBorder style={{ 
        background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
        color: colors.text.light,
        boxShadow: theme.shadows.md
      }}
      >
          <Stack align="center">
          <Avatar 
            size={60} 
            radius="xl" 
            color="white"
            style={{ border: `3px solid ${theme.white}` }}
          >
            <IconPlane size={30} />
          </Avatar>
        <Title order={1} m="lg" style={{ 
          fontSize: '2.2rem',
          fontWeight: 600,
          letterSpacing: '0.5px'
        }}>
          {title}
        </Title>
        <Group>
          {tags.map((tag, index) => (
            <Badge 
              key={index} 
              size="lg" 
              radius="md"
              color="cyan.1" 
              variant="filled" 
              leftSection={<IconTag size="0.8rem" />}
              style={{ 
                textTransform: 'capitalize',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                color: colors.primary
              }}
            >
              {tag}
            </Badge>
          ))}
        </Group>
        </Stack>
      </Paper>
      
      {/* Security Information with enhanced styling */}
      {security && security.trim().length > 0 && (
        <Paper p="xl" radius="lg" withBorder style={{
          background: theme.white,
          boxShadow: theme.shadows.sm
        }}>
          <Group mb="lg">
            <ThemeIcon color="blue" size="lg" radius="md" variant="filled">
              <IconAlertCircle size="1.5rem" />
            </ThemeIcon>
            <Title order={3} style={{ color: theme.colors.blue[7] }}>
              {t('itinerary.securityInfo')}
            </Title>
          </Group>
          
          <Divider mb="md" color={theme.colors.gray[2]} />
          
          <Box className="markdown-content" p="md" style={{
            background: `linear-gradient(to right, ${theme.colors.blue[0]}, ${theme.colors.cyan[0]})`,
            borderRadius: theme.radius.md,
            padding: theme.spacing.md,
            'h1': {
              fontSize: '2rem',
              marginBottom: '1rem',
              color: theme.colors.blue[7],
              borderBottom: `1px solid ${theme.colors.gray[2]}`,
              paddingBottom: '0.5rem'
            },
            'h2': {
              fontSize: '1.5rem',
              marginBottom: '0.75rem',
              marginTop: '1.5rem',
              color: theme.colors.blue[6],
              fontWeight: 600
            },
            'h3': {
              fontSize: '1.25rem',
              marginBottom: '0.5rem',
              marginTop: '1rem',
              color: theme.colors.cyan[6],
              fontWeight: 600
            },
            'strong': {
              fontWeight: 700,
              color: theme.colors.dark[7]
            },
            'em': {
              fontStyle: 'italic',
              color: theme.colors.dark[6]
            },
            'ul, ol': {
              marginLeft: '1.5rem',
              marginBottom: '1rem'
            },
            'li': {
              marginBottom: '0.5rem'
            },
            'p': {
              lineHeight: 1.6
            }
          }}>
            <ReactMarkdown>{security}</ReactMarkdown>
          </Box>
        </Paper>
      )}
      
      {/* Itinerary Content with enhanced styling */}
      <Paper p="xl" radius="lg" withBorder style={{
        background: theme.white,
        boxShadow: theme.shadows.sm
      }}>
        <Group mb="lg">
          <Group>
            <ThemeIcon color={colors.primary} size="lg" radius="md" variant="filled">
              <IconMapPin size="1.5rem" />
            </ThemeIcon>
            <Title order={3} style={{ color: colors.primary }}>{t('itinerary.yourItinerary')}</Title>
          </Group>
          
          {/* Action Buttons */}
          <Group >
            <Tooltip label={t('itinerary.downloadItinerary')} withArrow position="top">
              <Button 
                leftSection={<IconDownload size="1.2rem" />}
                variant="outline"
                color={colors.primary}
                onClick={onDownload}
                radius="md"
              >
                {t('itinerary.download')}
              </Button>
            </Tooltip>
            <Tooltip label={t('itinerary.shareItinerary')} withArrow position="top">
              <Button 
                leftSection={<IconShare size="1.2rem" />}
                color={colors.secondary}
                onClick={onShare}
                radius="md"
              >
                {t('itinerary.share')}
              </Button>
            </Tooltip>
          </Group>
        </Group>
        
        <Divider mb="md" color={theme.colors.gray[2]} />
        
        {/* Travel Icons */}
        <Group mb="lg">
          <Tooltip label="Alloggi" withArrow>
            <ThemeIcon color={colors.accent} size="lg" radius="xl" variant="light">
              <IconHotelService size="1.5rem" />
            </ThemeIcon>
          </Tooltip>
          <Tooltip label="Attrazioni" withArrow>
            <ThemeIcon color={colors.accent} size="lg" radius="xl" variant="light">
              <IconCamera size="1.5rem" />
            </ThemeIcon>
          </Tooltip>
          <Tooltip label={t('itinerary.activities')} withArrow>
            <ThemeIcon color={colors.accent} size="lg" radius="xl" variant="light">
              <IconSun size="1.5rem" />
            </ThemeIcon>
          </Tooltip>
          <Tooltip label="Trasporti" withArrow>
            <ThemeIcon color={colors.accent} size="lg" radius="xl" variant="light">
              <IconPlane size="1.5rem" />
            </ThemeIcon>
          </Tooltip>
        </Group>
        
        <Box className="markdown-content" p="md" style={{
          background: colors.background.light,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
          'h1': {
            fontSize: '2rem',
            marginBottom: '1rem',
            color: colors.primary,
            borderBottom: `1px solid ${theme.colors.gray[2]}`,
            paddingBottom: '0.5rem'
          },
          'h2': {
            fontSize: '1.5rem',
            marginBottom: '0.75rem',
            marginTop: '1.5rem',
            color: colors.secondary,
            fontWeight: 600
          },
          'h3': {
            fontSize: '1.25rem',
            marginBottom: '0.5rem',
            marginTop: '1rem',
            color: colors.accent,
            fontWeight: 600
          },
          'strong': {
            fontWeight: 700,
            color: theme.colors.dark[7]
          },
          'em': {
            fontStyle: 'italic',
            color: theme.colors.dark[6]
          },
          'ul, ol': {
            marginLeft: '1.5rem',
            marginBottom: '1rem'
          },
          'li': {
            marginBottom: '0.5rem'
          },
          'p': {
            lineHeight: 1.6
          }
        }}>
          <ReactMarkdown>{itinerary}</ReactMarkdown>
        </Box>
        
        <Divider mt="xl" mb="md" color={theme.colors.gray[2]} />
        
        <Group>
          <Text size="sm" color={colors.text.secondary}>
            <IconInfoCircle size="1rem" style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
            {t('itinerary.generatedAutomatically')}
          </Text>
        </Group>
        
        {/* Continue Button */}
        {onContinue && (
          <Box mt="xl" style={{ textAlign: 'center' }}>
            <Button
              size="lg"
              radius="md"
              color="teal"
              leftSection={<IconArrowRight size="1.2rem" />}
              onClick={onContinue}
              style={{ 
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                padding: '0 32px'
              }}
            >
              {t('itinerary.continuePlanning')}
            </Button>
          </Box>
        )}
      </Paper>
    </Stack>
  );
}

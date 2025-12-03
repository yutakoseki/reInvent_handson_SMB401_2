'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import { useRouter } from 'next/navigation';
import { 
  Button, 
  Container, 
  Title, 
  Text, 
  Stack, 
  Center, 
  Paper,
  SimpleGrid,
  ThemeIcon,
  Group,
  Avatar,
  Badge,
  Box,
  useMantineTheme,
  Card,
  Divider
} from '@mantine/core';
import { 
  IconPlane,
  IconWorld,
  IconMapPin,
  IconCalendarEvent,
  IconUsers,
  IconCamera,
  IconHeart,
  IconTrendingUp,
  IconArrowRight,
  IconSun,
  IconCompass
} from '@tabler/icons-react';
import { AppHeader } from '@/components/AppHeader';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Home() {
  const router = useRouter();
  const theme = useMantineTheme();
  const { t } = useLanguage();

  // Feature cards data
  const features = [
    {
      icon: IconWorld,
      title: t('landing.features.socialNetworks.title'),
      description: t('landing.features.socialNetworks.description'),
      color: 'blue',
      stats: t('landing.features.socialNetworks.stats')
    },
    {
      icon: IconMapPin,
      title: t('landing.features.smartPlanning.title'),
      description: t('landing.features.smartPlanning.description'),
      color: 'teal',
      stats: t('landing.features.smartPlanning.stats')
    },
    {
      icon: IconCamera,
      title: t('landing.features.travelInsights.title'),
      description: t('landing.features.travelInsights.description'),
      color: 'pink',
      stats: t('landing.features.travelInsights.stats')
    }
  ];

  // Stats data
  const stats = [
    { label: t('home.destinations'), value: '150+', icon: IconCompass, color: 'cyan' },
    { label: t('home.activeUsers'), value: '2.5K', icon: IconUsers, color: 'violet' },
    { label: t('home.plannedTrips'), value: '8.2K', icon: IconCalendarEvent, color: 'orange' },
    { label: t('home.reviews'), value: '4.9★', icon: IconHeart, color: 'red' }
  ];

  return (
      <main style={{ 
        background: `linear-gradient(180deg, ${theme.colors.cyan[0]} 0%, ${theme.colors.blue[0]} 100%)`,
        minHeight: '100vh'
      }}>
    <Authenticator>
        <AppHeader />
        
        {/* Hero Section */}
        <Container size="lg" py="xl">
          <Paper 
            p="xl" 
            radius="lg" 
            withBorder 
            mb="xl"
            style={{
              background: theme.white,
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              border: `1px solid ${theme.colors.gray[2]}`
            }}
          >
            <Center>
              <Stack align="center" spacing="xl" style={{ maxWidth: 800 }}>
                {/* Hero Avatar */}
                <Avatar 
                  size={120} 
                  radius="xl" 
                  color="cyan"
                  style={{ 
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    border: `4px solid ${theme.white}`
                  }}
                >
                  <IconPlane size={60} />
                </Avatar>
                
                {/* Hero Title */}
                <Stack align="center" spacing="md">
                  <Title 
                    order={1} 
                    align="center"
                    style={{ 
                      fontSize: '3rem',
                      fontWeight: 700,
                      background: `linear-gradient(135deg, ${theme.colors.cyan[6]}, ${theme.colors.blue[6]})`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}
                  >
                    Travel Recommender
                  </Title>
                  
                  <Badge 
                    size="lg" 
                    radius="md" 
                    color="cyan" 
                    variant="light"
                    style={{ fontSize: '0.9rem', padding: '8px 16px' }}
                  >
                    Powered by Amazon Bedrock
                  </Badge>
                </Stack>
                
                {/* Hero Description */}
                <Text 
                  size="xl" 
                  align="center" 
                  color="dimmed"
                  style={{ 
                    maxWidth: '600px',
                    lineHeight: 1.6,
                    fontSize: '1.2rem'
                  }}
                >
                  {t('landing.subtitle')}
                </Text>
                
                {/* CTA Button */}
                <Button 
                  size="xl" 
                  radius="md"
                  leftSection={<IconArrowRight size="1.5rem" />}
                  onClick={() => router.push('/home')}
                  style={{
                    background: `linear-gradient(135deg, ${theme.colors.cyan[6]}, ${theme.colors.teal[6]})`,
                    border: 'none',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                    fontSize: '1.1rem',
                    padding: '12px 32px',
                    height: 'auto'
                  }}
                >
                  {t('landing.getStarted')}
                </Button>
              </Stack>
            </Center>
          </Paper>

          {/* Stats Section */}
          <SimpleGrid 
            cols={4} 
            spacing="md" 
            mb="xl"
            breakpoints={[
              { maxWidth: 'md', cols: 2 },
              { maxWidth: 'sm', cols: 1 }
            ]}
          >
            {stats.map((stat, index) => (
              <Card 
                key={index}
                p="lg" 
                radius="md" 
                withBorder
                style={{ 
                  borderLeft: `4px solid ${theme.colors[stat.color][6]}`,
                  background: theme.white,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}
              >
                <Group position="apart" mb="xs">
                  <ThemeIcon 
                    color={stat.color} 
                    size="lg" 
                    radius="md" 
                    variant="light"
                  >
                    <stat.icon size="1.5rem" />
                  </ThemeIcon>
                  <Text size="xs" color="dimmed" transform="uppercase" fw={700}>
                    {stat.label}
                  </Text>
                </Group>
                <Text size="xl" fw={700} color={stat.color}>
                  {stat.value}
                </Text>
              </Card>
            ))}
          </SimpleGrid>

          {/* Features Section */}
          <Paper 
            p="xl" 
            radius="lg" 
            withBorder
            style={{
              background: theme.white,
              boxShadow: '0 4px 16px rgba(0,0,0,0.05)'
            }}
          >
            <Stack spacing="xl">
              <Center>
                <Stack align="center" spacing="md">
                  <Title order={2} style={{ color: theme.colors.gray[8] }}>
                    Why Travel Recommender?
                  </Title>
                  <Text color="dimmed" align="center" size="lg">
                    {t('home.discoverFeatures')}
                  </Text>
                </Stack>
              </Center>

              <SimpleGrid 
                cols={3} 
                spacing="xl"
                breakpoints={[
                  { maxWidth: 'md', cols: 1 }
                ]}
              >
                {features.map((feature, index) => (
                  <Card 
                    key={index}
                    p="xl" 
                    radius="lg" 
                    withBorder
                    style={{
                      background: `linear-gradient(135deg, ${theme.colors[feature.color][0]}, ${theme.white})`,
                      borderLeft: `4px solid ${theme.colors[feature.color][6]}`,
                      height: '100%',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
                    }}
                  >
                    <Stack spacing="md" align="center">
                      <ThemeIcon 
                        color={feature.color} 
                        size={60} 
                        radius="xl"
                        style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      >
                        <feature.icon size="2rem" />
                      </ThemeIcon>
                      
                      <Stack align="center" spacing="xs">
                        <Title order={3} align="center" style={{ color: theme.colors[feature.color][7] }}>
                          {feature.title}
                        </Title>
                        <Badge 
                          color={feature.color} 
                          variant="light" 
                          size="sm"
                          radius="md"
                        >
                          {feature.stats}
                        </Badge>
                      </Stack>
                      
                      <Text 
                        align="center" 
                        color="dimmed"
                        style={{ lineHeight: 1.6 }}
                      >
                        {feature.description}
                      </Text>
                    </Stack>
                  </Card>
                ))}
              </SimpleGrid>
            </Stack>
          </Paper>

          {/* Call to Action Section */}
          <Paper 
            p="xl" 
            radius="lg" 
            withBorder 
            mt="xl"
            style={{
              background: `linear-gradient(135deg, ${theme.colors.teal[6]}, ${theme.colors.cyan[6]})`,
              color: theme.white,
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
            }}
          >
            <Center>
              <Stack align="center" spacing="lg">
                <Group>
                  <ThemeIcon size={50} radius="xl" color="white">
                    <IconSun size="2rem" color='gold' />
                  </ThemeIcon>
                  <Stack spacing="xs">
                    <Title order={2} color="white">
                      {t('home.readyToTravel')}
                    </Title>
                    <Text size="lg" style={{ opacity: 0.9 }}>
                      {t('home.joinThousands')}
                    </Text>
                  </Stack>
                </Group>
                
                <Group spacing="md">
                  <Button 
                    size="lg" 
                    variant="white"
                    color="teal"
                    radius="md"
                    leftSection={<IconTrendingUp size="1.2rem" />}
                    onClick={() => router.push('/home')}
                    style={{ 
                      fontWeight: 600,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }}
                  >
                    {t('home.exploreDashboard')}
                  </Button>
                  
                  <Button 
                    size="lg" 
                    variant="outline"
                    color="white"
                    radius="md"
                    leftSection={<IconMapPin size="1.2rem" />}
                    onClick={() => router.push('/travel/destinations')}
                    style={{ 
                      borderColor: theme.white,
                      color: theme.white,
                      fontWeight: 600
                    }}
                  >
                    {t('home.chooseDestination')}
                  </Button>
                </Group>
              </Stack>
            </Center>
          </Paper>
        </Container>
        </Authenticator>
      </main>
  );
}

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { generateClient } from 'aws-amplify/api';
import { 
  Text,
  Stack, 
  Card,
  Group, 
  Title,
  Center,
  Alert,
  Skeleton,
  Container,
  Badge,
  Paper,
  Button,
  Grid,
  useMantineTheme,
  Box,
  Tabs,
  ThemeIcon,
  Divider,
  SimpleGrid,
  Avatar,
  Progress,
  Tooltip
} from '@mantine/core';
import { 
  IconAlertCircle, 
  IconWorld, 
  IconRefresh, 
  IconChartDonut, 
  IconChartBar,
  IconHeart,
  IconMessage,
  IconTrendingUp,
  IconMapPin,
  IconUsers,
  IconPhoto
} from '@tabler/icons-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SocialStatsSubscription from './SocialStatsSubscription';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend,
  LabelList
} from 'recharts';
import { notifications } from '@mantine/notifications';

interface SocialStatsProps {
  socialUsername: string;
}

export default function SocialStatsCharts({ socialUsername }: SocialStatsProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<any[]>([]);
  const [activeChart, setActiveChart] = useState<string | null>('overview');
  const theme = useMantineTheme();
  
  const client = generateClient<Schema>({
    authMode: 'userPool',
  });

  // Load stats when username changes
  useEffect(() => {
    if (socialUsername) {
      loadStats(socialUsername);
    }
  }, [socialUsername]);

  // Memoize the handler functions to prevent unnecessary re-renders
  const memoizedHandleStatsUpdate = useCallback((updatedStats: any[]) => {
    if (updatedStats && updatedStats.length > 0) {
      const sortedStats = [...updatedStats].sort((a, b) => b.n_posts - a.n_posts);
      setStats(sortedStats);
      setLoading(false);
      
      notifications.show({
        title: t('stats.dataUpdated'),
        message: t('stats.statsUpdatedRealTime'),
        color: 'teal',
        autoClose: 3000,
      });
    }
  }, []);

  const memoizedHandleSubscriptionError = useCallback((errorMessage: string) => {
    setError(errorMessage);
    
    notifications.show({
      title: t('stats.connectionError'),
      message: 'Connessione persa. Tentativo di riconnessione in corso...',
      color: 'orange',
      autoClose: 5000,
    });
  }, []);

  const loadStats = async (username: string) => {
    try {
      setLoading(true);
      setError('');
      
      username = 'workshopTravel2025'
      const { data: socialStats } = await client.models.SocialStats.list({
        filter: {
          account_username: {
            eq: username
          }
        }
      });
      
      if (!socialStats || socialStats.length === 0) {
        setError('Nessuna statistica disponibile al momento.');
        setLoading(false);
        return;
      }
      
      socialStats.sort((a, b) => b.n_posts - a.n_posts);
      setStats(socialStats);
      setLoading(false);
      
      notifications.show({
        title: t('stats.loadingCompleted'),
        message: t('stats.dataLoadedFor').replace('{count}', socialStats.length.toString()),
        color: 'green',
        autoClose: 3000,
      });
    } catch (error) {
      console.error('Error loading social stats:', error);
      setError(t('stats.cannotLoadStats'));
      setLoading(false);
      
      notifications.show({
        title: t('stats.error'),
        message: t('stats.cannotLoadStats'),
        color: 'red',
        autoClose: 5000,
      });
    }
  };

  // Color palette for charts
  const chartColors = [
    theme.colors.blue[6],
    theme.colors.violet[6],
    theme.colors.teal[6],
    theme.colors.green[6],
    theme.colors.yellow[6],
    theme.colors.orange[6],
    theme.colors.pink[6],
    theme.colors.indigo[6]
  ];

  // Prepare data for PieChart
  const preparePieData = useCallback(() => {
    const topCountries = [...stats].slice(0, 6);
    
    return topCountries.map((stat, index) => ({
      name: stat.country,
      value: stat.n_posts,
      color: chartColors[index],
      percentage: Math.round((stat.n_posts / stats.reduce((sum, s) => sum + s.n_posts, 0)) * 100)
    }));
  }, [stats, chartColors]);

  // Prepare data for BarChart
  const prepareBarData = useCallback(() => {
    return [...stats].slice(0, 8).map((stat, index) => ({
      country: stat.country.length > 10 ? stat.country.substring(0, 10) + '...' : stat.country,
      fullName: stat.country,
      likes: stat.n_likes,
      posts: stat.n_posts,
      color: chartColors[index % chartColors.length]
    }));
  }, [stats, chartColors]);

  // Calculate statistics
  const totalPosts = stats.reduce((sum, stat) => sum + stat.n_posts, 0);
  const totalLikes = stats.reduce((sum, stat) => sum + stat.n_likes, 0);
  const avgLikesPerPost = totalPosts > 0 ? Math.round(totalLikes / totalPosts) : 0;
  const topCountry = stats.length > 0 ? stats[0] : null;

  // Get flag emoji for country
  const getCountryFlag = (country: string) => {
    const flags: { [key: string]: string } = {
      'Italy': '🇮🇹',
      'France': '🇫🇷',
      'Spain': '🇪🇸',
      'Germany': '🇩🇪',
      'United Kingdom': '🇬🇧',
      'Japan': '🇯🇵',
      'United States': '🇺🇸',
      'Brazil': '🇧🇷',
      'Australia': '🇦🇺',
      'Canada': '🇨🇦',
      'Netherlands': '🇳🇱',
      'Switzerland': '🇨🇭',
      'Austria': '🇦🇹',
      'Portugal': '🇵🇹',
      'Greece': '🇬🇷',
      'Sweden': '🇸🇪',
      'Indonesia': '🇮🇩',
      'Mexico': '🇲🇽',
      'Philippines': '🇵🇭',
      'Iceland': '🇮🇸'
    };
    return flags[country] || '🌍';
  };

  // Custom label for pie chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null; // Don't show labels for slices smaller than 5%
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="600"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  // Custom tooltip for pie chart
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Paper p="sm" radius="md" shadow="md" style={{ border: `2px solid ${data.color}` }}>
          <Group spacing="xs">
            <Text size="lg">{getCountryFlag(data.name)}</Text>
            <div>
              <Text fw={600}>{data.name}</Text>
              <Text size="sm" color="dimmed">
                {data.value} {t('stats.post')} ({data.percentage}%)
              </Text>
            </div>
          </Group>
        </Paper>
      );
    }
    return null;
  };

  // Custom tooltip for bar chart
  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Paper p="sm" radius="md" shadow="md">
          <Group spacing="xs" mb="xs">
            <Text size="lg">{getCountryFlag(data.fullName)}</Text>
            <Text fw={600}>{data.fullName}</Text>
          </Group>
          <Stack spacing="xs">
            <Group spacing="xs">
              <div style={{ width: 12, height: 12, backgroundColor: theme.colors.blue[6], borderRadius: 2 }} />
              <Text size="sm">{t('stats.posts')}: {data.posts}</Text>
            </Group>
            <Group spacing="xs">
              <div style={{ width: 12, height: 12, backgroundColor: theme.colors.pink[6], borderRadius: 2 }} />
              <Text size="sm">{t('stats.likes')}: {data.likes}</Text>
            </Group>
          </Stack>
        </Paper>
      );
    }
    return null;
  };

  return (
    <Container size="lg">
      <SocialStatsSubscription 
        socialUsername={socialUsername}
        onUpdate={memoizedHandleStatsUpdate}
        onError={memoizedHandleSubscriptionError}
      />
      
      {/* Header Section */}
      <Paper p="xl" radius="lg" withBorder mb="xl" style={{
        background: `linear-gradient(135deg, ${theme.colors.blue[0]}, ${theme.colors.teal[0]})`,
        borderLeft: `4px solid ${theme.colors.teal[6]}`
      }}>
        <Group position="apart" mb="md">
          <Group>
            <Avatar size="lg" radius="xl" color="teal">
              <IconWorld size="2rem" />
            </Avatar>
            <div>
              <Title order={2} style={{ color: theme.colors.teal[8] }}>
                {t('stats.title')}
              </Title>
              <Text size="md" color="dimmed">
                {t('stats.subtitle')}
              </Text>
            </div>
          </Group>
          
          <Button 
            variant="light" 
            color="teal"
            leftSection={<IconRefresh size="1rem" />}
            onClick={() => loadStats(socialUsername)}
            loading={loading}
            radius="md"
          >
            {t('stats.refresh')}
          </Button>
        </Group>
        
        {error && (
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            title="Attenzione" 
            color="red" 
            radius="md"
            variant="light"
          >
            {error}
          </Alert>
        )}
      </Paper>
      
      {loading ? (
        <Stack spacing="xl">
          <SimpleGrid cols={4} spacing="md">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height={120} radius="md" />
            ))}
          </SimpleGrid>
          <Skeleton height={400} radius="md" />
        </Stack>
      ) : stats.length === 0 ? (
        <Paper p="xl" radius="lg" withBorder>
          <Center py="xl">
            <Stack align="center" spacing="md">
              <ThemeIcon size={60} radius="xl" color="gray" variant="light">
                <IconPhoto size="2rem" />
              </ThemeIcon>
              <Title order={3} color="dimmed">Nessun dato disponibile</Title>
              <Text color="dimmed" align="center">
                {t('stats.noStats')}
                {t('stats.startFollowing')}
              </Text>
            </Stack>
          </Center>
        </Paper>
      ) : (
        <>
          {/* Key Metrics Cards */}
          <SimpleGrid cols={4} spacing="md" mb="xl" breakpoints={[
            { maxWidth: 'md', cols: 2 },
            { maxWidth: 'sm', cols: 1 }
          ]}>
            <Card p="lg" radius="md" withBorder style={{ borderLeft: `4px solid ${theme.colors.blue[6]}` }}>
              <Group position="apart" mb="xs">
                <ThemeIcon color="blue" size="lg" radius="md" variant="light">
                  <IconMessage size="1.5rem" />
                </ThemeIcon>
                <Text size="xs" color="dimmed" transform="uppercase" fw={700}>
                  {t('stats.totalPosts')}
                </Text>
              </Group>
              <Text size="xl" fw={700} color="blue">
                {totalPosts.toLocaleString()}
              </Text>
              <Text size="sm" color="dimmed">
                {t('stats.friendsPosts')}
              </Text>
            </Card>

            <Card p="lg" radius="md" withBorder style={{ borderLeft: `4px solid ${theme.colors.pink[6]}` }}>
              <Group position="apart" mb="xs">
                <ThemeIcon color="pink" size="lg" radius="md" variant="light">
                  <IconHeart size="1.5rem" />
                </ThemeIcon>
                <Text size="xs" color="dimmed" transform="uppercase" fw={700}>
                  {t('stats.totalLikes')}
                </Text>
              </Group>
              <Text size="xl" fw={700} color="pink">
                {totalLikes.toLocaleString()}
              </Text>
              <Text size="sm" color="dimmed">
                {t('stats.appreciationsOnFriendsPosts')}
              </Text>
            </Card>

            <Card p="lg" radius="md" withBorder style={{ borderLeft: `4px solid ${theme.colors.teal[6]}` }}>
              <Group position="apart" mb="xs">
                <ThemeIcon color="teal" size="lg" radius="md" variant="light">
                  <IconTrendingUp size="1.5rem" />
                </ThemeIcon>
                <Text size="xs" color="dimmed" transform="uppercase" fw={700}>
                  {t('stats.avgLikesPerPost')}
                </Text>
              </Group>
              <Text size="xl" fw={700} color="teal">
                {avgLikesPerPost}
              </Text>
              <Text size="sm" color="dimmed">
                {t('stats.avgEngagement')}
              </Text>
            </Card>

            <Card p="lg" radius="md" withBorder style={{ borderLeft: `4px solid ${theme.colors.orange[6]}` }}>
              <Group position="apart" mb="xs">
                <ThemeIcon color="orange" size="lg" radius="md" variant="light">
                  <IconMapPin size="1.5rem" />
                </ThemeIcon>
                <Text size="xs" color="dimmed" transform="uppercase" fw={700}>
                  {t('stats.destinations')}
                </Text>
              </Group>
              <Text size="xl" fw={700} color="orange">
                {stats.length}
              </Text>
              <Text size="sm" color="dimmed">
                {t('stats.countriesVisited')}
              </Text>
            </Card>
          </SimpleGrid>

          {/* Charts Section */}
          <Tabs value={activeChart} onChange={setActiveChart} mb="xl">
            <Tabs.List grow>
              <Tabs.Tab 
                value="overview" 
                leftSection={<IconUsers size="1rem" />}
                style={{ fontWeight: 500 }}
              >
                Overview
              </Tabs.Tab>
              <Tabs.Tab 
                value="posts" 
                leftSection={<IconChartDonut size="1rem" />}
                style={{ fontWeight: 500 }}
              >
                {t('stats.postDistribution')}
              </Tabs.Tab>
              <Tabs.Tab 
                value="engagement" 
                leftSection={<IconChartBar size="1rem" />}
                style={{ fontWeight: 500 }}
              >
                Engagement
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="overview" pt="xl">
              <SimpleGrid cols={2} spacing="xl" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
                {/* Top Destination Card */}
                {topCountry && (
                  <Card p="xl" radius="lg" withBorder style={{
                    background: `linear-gradient(135deg, ${theme.colors.teal[0]}, ${theme.colors.blue[0]})`,
                    borderLeft: `4px solid ${theme.colors.teal[6]}`
                  }}>
                    <Group mb="md">
                      <Text size="xl">{getCountryFlag(topCountry.country)}</Text>
                      <div>
                        <Title order={3} style={{ color: theme.colors.teal[8] }}>
                          {t('stats.topDestination')}
                        </Title>
                        <Text size="lg" fw={600} color="teal">
                          {topCountry.country}
                        </Text>
                      </div>
                    </Group>
                    <Group spacing="xl">
                      <div>
                        <Text size="sm" color="dimmed">{t('stats.posts')}</Text>
                        <Text size="xl" fw={700} color="blue">
                          {topCountry.n_posts}
                        </Text>
                      </div>
                      <div>
                        <Text size="sm" color="dimmed">{t('stats.likes')}</Text>
                        <Text size="xl" fw={700} color="pink">
                          {topCountry.n_likes}
                        </Text>
                      </div>
                    </Group>
                  </Card>
                )}

                {/* Quick Stats */}
                <Card p="xl" radius="lg" withBorder>
                  <Title order={4} mb="lg" style={{ color: theme.colors.gray[8] }}>
                    {t('stats.topDestinations')}
                  </Title>
                  <Stack spacing="md">
                    {stats.sort((a, b) => b.n_likes - a.n_likes).slice(0, 5).map((stat, index) => (
                      <Group key={stat.id} position="apart">
                        <Group>
                          <Text size="lg">{getCountryFlag(stat.country)}</Text>
                          <div>
                            <Text fw={500}>{stat.country}</Text>
                            <Text size="sm" color="dimmed">
                              {stat.n_posts} {t('stats.post')} • {stat.n_likes} {t('stats.like')}
                            </Text>
                          </div>
                        </Group>
                        <Badge 
                          color={index === 0 ? 'gold' : index === 1 ? 'gray' : index === 2 ? 'orange' : 'blue'}
                          variant="light"
                        >
                          #{index + 1}
                        </Badge>
                      </Group>
                    ))}
                  </Stack>
                </Card>
              </SimpleGrid>
            </Tabs.Panel>

            <Tabs.Panel value="posts" pt="xl">
              <Card p="xl" radius="lg" withBorder>
                <Group position="apart" mb="lg">
                  <div>
                    <Title order={3} style={{ color: theme.colors.gray[8] }}>
                      {t('stats.postDistributionByDestination')}
                    </Title>
                    <Text color="dimmed">
                      {t('stats.postDistributionByDestinationDescription')}
                    </Text>
                  </div>
                </Group>
                
                <Box style={{ height: '400px', width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={preparePieData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomizedLabel}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                        stroke="none"
                      >
                        {preparePieData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip content={<CustomPieTooltip />} />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        formatter={(value, entry: any) => (
                          <span style={{ color: entry.color, fontWeight: 500 }}>
                            {getCountryFlag(value)} {value}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
                
                <Text size="sm" color="dimmed" align="center" mt="md">
                  {t('stats.postDistributionDashboardDescription')}
                </Text>
              </Card>
            </Tabs.Panel>

            <Tabs.Panel value="engagement" pt="xl">
              <Card p="xl" radius="lg" withBorder>
                <Group position="apart" mb="lg">
                  <div>
                    <Title order={3} style={{ color: theme.colors.gray[8] }}>
                      {t('stats.engagementByDestination')}
                    </Title>
                    <Text color="dimmed">
                      {t('stats.comparePostsLikes')}
                    </Text>
                  </div>
                </Group>
                
                <Box style={{ height: '400px', width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={prepareBarData()}
                      margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.gray[2]} />
                      <XAxis 
                        dataKey="country" 
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        fontSize={12}
                        stroke={theme.colors.gray[6]}
                      />
                      <YAxis stroke={theme.colors.gray[6]} fontSize={12} />
                      <RechartsTooltip content={<CustomBarTooltip />} />
                      <Legend />
                      <Bar 
                        dataKey="posts" 
                        fill={theme.colors.blue[6]} 
                        name={t('stats.posts')}
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar 
                        dataKey="likes" 
                        fill={theme.colors.pink[6]} 
                        name={t('stats.likes')}
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
                
                <Text size="sm" color="dimmed" align="center" mt="md">
                  {t('stats.comparisonDescription')}
                </Text>
              </Card>
            </Tabs.Panel>
          </Tabs>

          {/* Detailed Stats */}
          <Paper p="xl" radius="lg" withBorder>
            <Title order={3} mb="lg" style={{ color: theme.colors.gray[8] }}>
              {t('stats.detailedStatistics')}
            </Title>
            
            <Stack spacing="md">
              {stats.map((stat, index) => (
                <Card key={stat.id} p="lg" radius="md" withBorder>
                  <Group position="apart">
                    <Group>
                      <Avatar size="lg" radius="xl" color="teal" variant="light">
                        <Text size="xl">{getCountryFlag(stat.country)}</Text>
                      </Avatar>
                      <div>
                        <Group spacing="xs" mb="xs">
                          <Text size="lg" fw={600}>{stat.country}</Text>
                          <Badge color="gray" variant="light" size="sm">
                            #{index + 1}
                          </Badge>
                        </Group>
                        <Group spacing="xl">
                          <Tooltip label={t('stats.postsTooltip')}>
                            <Group spacing="xs">
                              <IconMessage size="1rem" color={theme.colors.blue[6]} />
                              <Text size="sm" color="blue" fw={500}>
                                {stat.n_posts} {t('stats.post')}
                              </Text>
                            </Group>
                          </Tooltip>
                          <Tooltip label={t('stats.likesTooltip')}>
                            <Group spacing="xs">
                              <IconHeart size="1rem" color={theme.colors.pink[6]} />
                              <Text size="sm" color="pink" fw={500}>
                                {stat.n_likes} {t('stats.like')}
                              </Text>
                            </Group>
                          </Tooltip>
                          <Tooltip label={t('stats.avgTooltip')}>
                            <Group spacing="xs">
                              <IconTrendingUp size="1rem" color={theme.colors.teal[6]} />
                              <Text size="sm" color="teal" fw={500}>
                                {stat.n_posts > 0 ? Math.round(stat.n_likes / stat.n_posts) : 0} {t('stats.avg')}
                              </Text>
                            </Group>
                          </Tooltip>
                        </Group>
                      </div>
                    </Group>
                    
                    <div style={{ minWidth: '120px' }}>
                      <Text size="xs" color="dimmed" mb="xs">
                        {t('stats.popularity')}
                      </Text>
                      <Progress 
                        value={(stat.n_likes / Math.max(...stats.map(s => s.n_likes))) * 100} 
                        color="teal"
                        size="sm"
                        radius="xl"
                      />
                    </div>
                  </Group>
                </Card>
              ))}
            </Stack>
          </Paper>
        </>
      )}
    </Container>
  );
}

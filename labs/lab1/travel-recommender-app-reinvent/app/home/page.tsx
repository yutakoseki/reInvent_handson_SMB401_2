'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { generateClient } from 'aws-amplify/api';
import { 
  Text,
  Stack, 
  Card,
  Group, 
  Avatar, 
  ActionIcon,
  Center,
  Alert,
  Button,
  Skeleton,
  Container,
  Paper,
  Title,
  ThemeIcon,
  SimpleGrid,
  Box,
  useMantineTheme,
  Divider,
  Tabs
} from '@mantine/core';
import { 
  IconHeart, 
  IconMessageCircle, 
  IconAlertCircle, 
  IconPhoto, 
  IconMapPin,
  IconRefresh,
  IconCalendarEvent,
  IconChartBar
} from '@tabler/icons-react';
import { Schema } from '@/amplify/data/resource';
import { AppHeader } from '@/components/AppHeader';
import ProxyImage from '@/components/ProxyImage';
import SocialStatsCharts from '@/components/SocialStatsCharts';
import { useLanguage } from '@/contexts/LanguageContext';

export default function HomePage() {
  const router = useRouter();
  const theme = useMantineTheme();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socialUsername, setSocialUsername] = useState('');
  const [posts, setPosts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('posts');
  
  const client = generateClient<Schema>({
    authMode: 'userPool',
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // for demo purposes: let's use the demo username to get social posts
        const username_demo = 'workshopTravel2025'

        setSocialUsername(username_demo);
        await loadPostsFromDB(username_demo);

      } catch (error) {
        console.error('Error fetching user attributes:', error);
        setError('Failed to load user information.');
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  const loadPostsFromDB = async (username: string) => {
    try {
      setLoading(true);
      
      // Get followed accounts
      const { data: followedAccounts } = await client.models.FollowedAccount.list({
        filter: {
          social_account: {
            eq: username
          }
        }
      });
      
      if (!followedAccounts || followedAccounts.length === 0) {
        setError('No followed accounts found. Try refreshing.');
        setLoading(false);
        return;
      }
      
      // Get all posts from followed accounts
      const accountIds = followedAccounts.map(account => account.id);
      let allPosts: any[] = [];
      
      for (const accountId of accountIds) {
        const { data: accountPosts } = await client.models.Post.list({
          filter: {
            accountId: {
              eq: accountId as string
            }
          },
        });
        
        if (accountPosts && accountPosts.length > 0) {
          allPosts = [...allPosts, ...accountPosts];
        }
      }
      
      // Sort all posts by timestamp (newest first)
      allPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      setPosts(allPosts);
      setLoading(false);
    } catch (error) {
      console.error('Error loading posts from DB:', error);
      setError('Failed to load posts from database.');
      setLoading(false);
    }
  };

  return (
    <main style={{ 
      background: `linear-gradient(180deg, ${theme.colors.cyan[0]} 0%, ${theme.colors.blue[0]} 100%)`,
      minHeight: '100vh'
    }}>

    <Authenticator>
      <AppHeader />
      <Container size="xl" py="xl">
        
        {/* Error Alert */}
        {error && (
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            title={t('common.error')} 
            color="red" 
            mb="md"
          >
            {error}
            {!socialUsername && (
              <Button 
                variant="outline" 
                color="red" 
                size="xs" 
                mt="xs" 
                onClick={() => router.push('/profile')}
              >
                {t('home.setUsername')}
              </Button>
            )}
          </Alert>
        )}

        {/* Tabbed Interface */}
        <Tabs value={activeTab} onChange={setActiveTab} mb="xl">
          <Tabs.List grow>
            <Tabs.Tab value="posts" leftSection={<IconPhoto size="0.8rem" />}>
              {t('home.socialPosts')}
            </Tabs.Tab>
            <Tabs.Tab value="stats" leftSection={<IconChartBar size="0.8rem" />}>
              {t('home.countryStats')}
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="posts" pt="md">
            {/* Posts Content */}
            {loading ? (
              <SimpleGrid cols={3} spacing="xl">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} shadow="sm" p="xl" radius="lg" withBorder>
                    <Group mb="lg">
                      <Skeleton height={50} circle />
                      <div style={{ flex: 1 }}>
                        <Skeleton height={18} width="70%" mb="xs" />
                        <Skeleton height={14} width="50%" />
                      </div>
                    </Group>
                    <Skeleton height={250} radius="md" mb="lg" />
                    <Skeleton height={16} mb="xs" />
                    <Skeleton height={16} width="90%" mb="xs" />
                    <Skeleton height={16} width="60%" />
                  </Card>
                ))}
              </SimpleGrid>
            ) : error ? (
              <Alert 
                icon={<IconAlertCircle size="1.2rem" />} 
                title={t('home.loadingError')} 
                color="red"
                radius="lg"
                variant="light"
                p="xl"
              >
                <Text mb="md">{error}</Text>
                <Button 
                  variant="light" 
                  color="red"
                  onClick={() => loadPostsFromDB(socialUsername)}
                  leftSection={<IconRefresh size="1rem" />}
                >
                  {t('home.retry')}
                </Button>
              </Alert>
            ) : posts.length === 0 ? (
              <Paper p="xl" radius="lg" withBorder>
                <Center py="xl">
                  <Stack align="center" spacing="xl">
                    <ThemeIcon size={100} radius="xl" color="gray" variant="light">
                      <IconPhoto size="4rem" />
                    </ThemeIcon>
                    <div style={{ textAlign: 'center' }}>
                      <Title order={3} color="dimmed" mb="md">
                        {t('home.noPosts')}
                      </Title>
                      <Text color="dimmed" size="lg" mb="xl">
                        {t('home.noPostsDesc')}
                      </Text>
                      <Button 
                        size="lg"
                        variant="light" 
                        onClick={() => loadPostsFromDB(socialUsername)}
                        leftSection={<IconRefresh size="1.2rem" />}
                      >
                        {t('home.refreshFeed')}
                      </Button>
                    </div>
                  </Stack>
                </Center>
              </Paper>
            ) : (
              <SimpleGrid cols={3} spacing="xl">
                {posts.map((post) => (
                  <Card 
                    key={post.id} 
                    shadow="sm" 
                    p="xl" 
                    radius="lg" 
                    withBorder
                    style={{
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                      height: 'fit-content',
                      background: theme.white
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-8px)';
                      e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                    }}
                  >
                    {/* Post Header */}
                    <Group mb="lg" position="apart">
                      <Group>
                        <Avatar 
                          src={post.profilePicture} 
                          alt={post.username} 
                          size="lg" 
                          radius="xl"
                          style={{ 
                            border: `3px solid ${theme.colors.blue[1]}`,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                          }}
                        />
                        <div>
                          <Text fw={700} size="md" style={{ color: theme.colors.dark[8] }}>
                            {post.username}
                          </Text>
                          <Group spacing="xs">
                            <IconCalendarEvent size="0.8rem" color={theme.colors.gray[6]} />
                            <Text size="sm" color="dimmed">
                              {new Date(post.timestamp).toLocaleDateString('it-IT', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </Text>
                          </Group>
                        </div>
                      </Group>
                    </Group>
                    
                    {/* Post Image */}
                    {post.imagePath && (
                      <Box 
                        mb="lg" 
                        style={{ 
                          borderRadius: theme.radius.lg, 
                          overflow: 'hidden',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }}
                      >
                        <ProxyImage 
                          src={post.imagePath} 
                          alt="Post image"
                          style={{ 
                            width: '100%', 
                            height: '280px', 
                            objectFit: 'cover',
                            display: 'block'
                          }}
                        />
                      </Box>
                    )}
                    
                    {/* Post Content */}
                    {post.caption && (
                      <Text 
                        size="md" 
                        style={{ 
                          lineHeight: 1.6,
                          color: theme.colors.dark[7],
                          fontWeight: 400
                        }} 
                        mb="lg"
                      >
                        {post.caption}
                      </Text>
                    )}
                    
                    {/* Debug: Show if content exists */}
                    {!post.caption && (
                      <Text 
                        size="sm" 
                        color="dimmed" 
                        style={{ fontStyle: 'italic' }}
                        mb="lg"
                      >
                        {t('post.noCaption')}
                      </Text>
                    )}
                    
                    {/* Location */}
                    {post.location && (
                      <Group spacing="xs" mb="lg">
                        <ThemeIcon size="sm" color="teal" variant="light" radius="xl">
                          <IconMapPin size="0.8rem" />
                        </ThemeIcon>
                        <Text size="sm" fw={500} color="teal">
                          {post.location}
                        </Text>
                      </Group>
                    )}
                    
                    <Divider mb="lg" />
                    
                    {/* Post Footer */}
                    <Group position="apart">
                      <Group spacing="xl">
                        <Group spacing="xs">
                          <ActionIcon 
                            variant="subtle" 
                            color="red" 
                            size="lg"
                            radius="xl"
                          >
                            <IconHeart size="1.2rem" />
                          </ActionIcon>
                          <Text size="sm" fw={600} color="red">
                            {post.likes || 0}
                          </Text>
                        </Group>
                        <Group spacing="xs">
                          <ActionIcon 
                            variant="subtle" 
                            color="blue" 
                            size="lg"
                            radius="xl"
                          >
                            <IconMessageCircle size="1.2rem" />
                          </ActionIcon>
                          <Text size="sm" fw={600} color="blue">
                            {post.comments || 0}
                          </Text>
                        </Group>
                      </Group>
                    </Group>
                  </Card>
                ))}
              </SimpleGrid>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="stats" pt="md">
            {/* Only render SocialStatsCharts when the stats tab is active */}
            {activeTab === 'stats' && socialUsername && (
              <SocialStatsCharts socialUsername={socialUsername} />
            )}
          </Tabs.Panel>
        </Tabs>
      </Container>

    </Authenticator>
    </main>
  );
}

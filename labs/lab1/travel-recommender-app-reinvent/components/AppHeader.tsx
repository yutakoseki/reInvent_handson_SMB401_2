'use client';

import { 
  Container, 
  Group, 
  Title, 
  ActionIcon, 
  useMantineColorScheme,
  Menu,
  Avatar,
  Box,
  Text,
} from '@mantine/core';
import { IconUser, IconLogout, IconWorld } from '@tabler/icons-react';
import { signOut, getCurrentUser } from 'aws-amplify/auth';
import { cognitoUserPoolsTokenProvider } from 'aws-amplify/auth/cognito';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { languageOptions, useLanguage } from '@/contexts/LanguageContext';

export function AppHeader() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const { language, setLanguage, t } = useLanguage();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  // Fetch current user information when component mounts
  useEffect(() => {
    async function fetchUserInfo() {
      try {
        const userInfo = await getCurrentUser();

        const tokens = await cognitoUserPoolsTokenProvider.getTokens()
        // TODO
        const nickname = (tokens?.idToken?.payload?.nickname || '') as string

        // Get username or email from user attributes
        setUserName(nickname || userInfo.username || userInfo.signInDetails?.loginId || 'User');

      } catch (error) {
        console.error('Error fetching user info:', error);
        setUserName('User');
      }
    }
    
    fetchUserInfo();
  }, []);

  // Toggle between light and dark mode
  const toggleColorScheme = () => {
    setColorScheme(colorScheme === 'dark' ? 'light' : 'dark');
  };

  // Handle sign out
  const handleSignOut = async () => {
    try {
      setLoading(true);
      await signOut();
      router.refresh(); // Refresh the page to show login screen
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="header" py="md" style={{ borderBottom: '1px solid #e9ecef' }}>
      <Container size="xl">
        <Group justify="space-between" h="100%">
          <Group>
            <Title order={3} c="blue">Travel Planner</Title>
          </Group>
          
          <Group>
            {/* Language Switcher */}
            <Menu shadow="md" width={150} position="bottom-end">
              <Menu.Target>
                <ActionIcon
                  variant="default"
                  size="lg"
                  aria-label={t('nav.language')}
                >
                  <IconWorld size="1.2rem" />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>{t('nav.language')}</Menu.Label>
                <Menu.Item 
                  onClick={() => setLanguage(languageOptions.EN)}
                  style={{ 
                    backgroundColor: language === 'en' ? '#e3f2fd' : 'transparent',
                    fontWeight: language === 'en' ? 600 : 400
                  }}
                >
                  🇺🇸 English
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
            
            {/* Display user name next to the avatar */}
            {userName && (
              <Text component="a" 
                href="/3000/profile" 
                fw={500} 
                size="sm">
                {userName}
              </Text>
            )}
            
            <Menu shadow="md" width={200} position="bottom-end">
              <Menu.Target>
                <Avatar color="blue" radius="xl" style={{ cursor: 'pointer' }}>
                  {userName ? userName.charAt(0).toUpperCase() : <IconUser size="1.2rem" />}
                </Avatar>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Label>Account</Menu.Label>
                {userName && (
                  <Menu.Item disabled>
                    Signed in as <b>{userName}</b>
                  </Menu.Item>
                )}
                <Menu.Item 
                  component="a"
                  href="/3000/profile"
                >
                  {t('nav.profile')}
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item 
                  leftSection={<IconLogout size={14} />} 
                  onClick={handleSignOut}
                  disabled={loading}
                  color="red"
                >
                  {loading ? 'Signing out...' : t('nav.signOut')}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Container>
    </Box>
  );
}

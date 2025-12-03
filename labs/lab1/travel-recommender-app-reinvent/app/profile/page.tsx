'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, fetchUserAttributes, updateUserAttributes } from 'aws-amplify/auth';
import { 
  TextInput, 
  Button, 
  Stack, 
  Avatar, 
  Text, 
  Paper,
  Alert,
  Group,
  Container,
  Tabs,
  Divider,
  Title,
  ThemeIcon,
  useMantineTheme
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { 
  IconAlertCircle, 
  IconCheck, 
  IconUser, 
  IconPlane,
  IconMail,
  IconAt,
  IconUserCircle
} from '@tabler/icons-react';
import { AppHeader } from '@/components/AppHeader';
import EditableTravelPreferences from '@/components/EditableTravelPreferences';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ProfilePage() {
  const router = useRouter();
  const theme = useMantineTheme();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userData, setUserData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('profile');

  const form = useForm({
    initialValues: {
      socialUsername: '',
      name: '',
      email: '',
    },
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await getCurrentUser();
        const attributes = await fetchUserAttributes();
        
        // for demo purposes: let's use the demo username to get social posts
        const username_demo = 'workshopTravel2025'
        
        setUserData({
          username: user.username,
          ...attributes,
          'custom:socialUsername': username_demo,
        });

        form.setValues({
          socialUsername: username_demo,
          name: attributes.name || '',
          email: attributes.email || '',
        });
      } catch (error) {
        console.error('Error', error);
      }
    };

    loadData();
  }, [router]);

  const handleSubmit = async (values: typeof form.values) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      await updateUserAttributes({
        userAttributes: {
          'custom:socialUsername': values.socialUsername,
          name: values.name,
        }
      });
      
      setSuccess(t('profile.profileUpdatedSuccess'));
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(t('profile.cannotUpdateProfile'));
    } finally {
      setLoading(false);
    }
  };

  if (!userData) {
    return (
      <main style={{ 
        background: `linear-gradient(180deg, ${theme.colors.cyan[0]} 0%, ${theme.colors.blue[0]} 100%)`,
        minHeight: '100vh'
      }}>
        <Authenticator>
        <AppHeader />
        <Container size="lg" py="xl">
          <Paper p="xl" radius="lg" withBorder>
            <Text size="lg">{t('profile.loadingProfile')}</Text>
          </Paper>
        </Container>
        </Authenticator>
      </main>
    );
  }

  return (
    <main style={{ 
      background: `linear-gradient(180deg, ${theme.colors.cyan[0]} 0%, ${theme.colors.blue[0]} 100%)`,
      minHeight: '100vh'
    }}>
      <Authenticator>
      <AppHeader />
      <Container size="lg" py="xl">
        {/* Profile Header */}
        <Paper 
          p="xl" 
          radius="lg" 
          withBorder 
          mb="xl"
          style={{
            background: `linear-gradient(135deg, ${theme.colors.blue[0]}, ${theme.white})`,
            borderLeft: `4px solid ${theme.colors.blue[6]}`,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
          }}
        >
          <Group>
            <Avatar 
              size={80} 
              radius="xl" 
              color="blue"
              style={{ 
                boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                border: `4px solid ${theme.white}`,
                fontSize: '2.5rem',
                fontWeight: 700
              }}
            >
              {userData.name ? userData.name.charAt(0).toUpperCase() : userData.username.charAt(0).toUpperCase()}
            </Avatar>
            
            <div style={{ flex: 1 }}>
              <Title 
                order={1} 
                mb="xs"
                style={{ 
                  color: theme.colors.blue[8],
                  fontSize: '1.5rem'
                }}
              >
                {userData.name || userData.username}
              </Title>
              
              <Group spacing="lg" mb="md">
                {userData['custom:socialUsername'] && (
                  <Group spacing="xs">
                    <ThemeIcon size="sm" color="teal" variant="light" radius="xl">
                      <IconAt size="0.8rem" />
                    </ThemeIcon>
                    <Text size="lg" fw={500} color="teal">
                      @{userData['custom:socialUsername']}
                    </Text>
                  </Group>
                )}
                
                <Group spacing="xs">
                  <ThemeIcon size="sm" color="gray" variant="light" radius="xl">
                    <IconMail size="0.8rem" />
                  </ThemeIcon>
                  <Text size="md" color="dimmed">
                    {userData.email}
                  </Text>
                </Group>
              </Group>
              
            </div>
          </Group>
        </Paper>
        
        {/* Main Content */}
        <Paper 
          p="xl" 
          radius="lg" 
          withBorder
          style={{
            background: theme.white,
            boxShadow: '0 4px 16px rgba(0,0,0,0.05)'
          }}
        >
          <Tabs value={activeTab} onChange={setActiveTab} radius="md">
            <Tabs.List grow mb="xl">
              <Tabs.Tab 
                value="profile" 
                leftSection={<IconUser size="1rem" />}
                style={{ 
                  fontWeight: 500,
                  fontSize: '1rem',
                  padding: '12px 24px'
                }}
              >
                {t('profile.accountDetails')}
              </Tabs.Tab>
              <Tabs.Tab 
                value="preferences" 
                leftSection={<IconPlane size="1rem" />}
                style={{ 
                  fontWeight: 500,
                  fontSize: '1rem',
                  padding: '12px 24px'
                }}
              >
                {t('profile.travelPreferences')}
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="profile">
              <Stack spacing="xl">
                {/* Header for Account Section */}
                <Paper 
                  p="lg" 
                  radius="lg" 
                  withBorder
                  style={{
                    background: `linear-gradient(135deg, ${theme.colors.blue[0]}, ${theme.white})`,
                    borderLeft: `4px solid ${theme.colors.blue[6]}`
                  }}
                >
                  <Group>
                    <ThemeIcon color="blue" size="lg" radius="md" variant="light">
                      <IconUserCircle size="1.5rem" />
                    </ThemeIcon>
                    <div>
                      <Title order={3} style={{ color: theme.colors.blue[8] }}>
                        {t('profile.info')}
                      </Title>
                      <Text color="dimmed">
                        {t('profile.updatePersonalData')}
                      </Text>
                    </div>
                  </Group>
                </Paper>

                {/* Alerts */}
                {error && (
                  <Alert 
                    icon={<IconAlertCircle size="1.2rem" />} 
                    title={t('profile.error')} 
                    color="red"
                    radius="lg"
                    variant="light"
                    p="lg"
                  >
                    {error}
                  </Alert>
                )}
                
                {success && (
                  <Alert 
                    icon={<IconCheck size="1.2rem" />} 
                    title={t('profile.success')} 
                    color="green"
                    radius="lg"
                    variant="light"
                    p="lg"
                  >
                    {success}
                  </Alert>
                )}
                
                {/* Form */}
                <Paper p="xl" radius="lg" withBorder>
                  <form onSubmit={form.onSubmit(handleSubmit)}>
                    <Stack spacing="xl">
                      {/* Read-only fields */}
                      <Stack spacing="lg">
                        <Title order={4} color="dimmed" style={{ textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.9rem' }}>
                          {t('profile.systemInfo')}
                        </Title>
                        
                        <TextInput
                          label="Username"
                          value={userData.username}
                          disabled
                          description={t('profile.usernameCannotBeModified')}
                          size="md"
                          leftSection={<IconUser size="1rem" />}
                          styles={{
                            input: {
                              backgroundColor: theme.colors.gray[0],
                              border: `1px solid ${theme.colors.gray[3]}`
                            }
                          }}
                        />
                        
                        <TextInput
                          label="Email"
                          value={userData.email}
                          disabled
                          description={t('profile.contactSupportEmail')}
                          size="md"
                          leftSection={<IconMail size="1rem" />}
                          styles={{
                            input: {
                              backgroundColor: theme.colors.gray[0],
                              border: `1px solid ${theme.colors.gray[3]}`
                            }
                          }}
                        />
                      </Stack>
                      
                      <Divider 
                        my="lg" 
                        label={t('profile.editableInformation')} 
                        labelPosition="center"
                        styles={{
                          label: {
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            color: theme.colors.blue[6]
                          }
                        }}
                      />
                      
                      {/* Editable fields */}
                      <Stack spacing="lg">
                        <TextInput
                          label={t('profile.fullName')}
                          placeholder={t('profile.yourFullName')}
                          size="md"
                          leftSection={<IconUserCircle size="1rem" />}
                          {...form.getInputProps('name')}
                          styles={{
                            input: {
                              border: `2px solid ${theme.colors.blue[2]}`,
                              '&:focus': {
                                borderColor: theme.colors.blue[5]
                              }
                            }
                          }}
                        />
                        
                        <TextInput
                          label="Username Social"
                          placeholder={t('profile.insertUsernamePH')}
                          description={t('profile.insertUsername')}
                          disabled
                          size="md"
                          leftSection={<IconAt size="1rem" />}
                          {...form.getInputProps('socialUsername')}
                          styles={{
                            input: {
                              border: `2px solid ${theme.colors.teal[2]}`,
                              '&:focus': {
                                borderColor: theme.colors.teal[5]
                              }
                            }
                          }}
                        />
                      </Stack>
                      
                      <Button 
                        type="submit" 
                        loading={loading}
                        size="lg"
                        radius="md"
                        style={{
                          background: `linear-gradient(135deg, ${theme.colors.blue[6]}, ${theme.colors.teal[6]})`,
                          border: 'none',
                          boxShadow: '0 4px 16px rgba(0,0,0,0.15)'
                        }}
                      >
                        {t('profile.updateProfile')}
                      </Button>
                    </Stack>
                  </form>
                </Paper>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="preferences">
              <Stack spacing="xl">
                {/* Header for Preferences Section */}
                <Paper 
                  p="lg" 
                  radius="lg" 
                  withBorder
                  style={{
                    background: `linear-gradient(135deg, ${theme.colors.teal[0]}, ${theme.white})`,
                    borderLeft: `4px solid ${theme.colors.teal[6]}`
                  }}
                >
                  <Group>
                    <ThemeIcon color="teal" size="lg" radius="md" variant="light">
                      <IconPlane size="1.5rem" />
                    </ThemeIcon>
                    <div>
                      <Title order={3} style={{ color: theme.colors.teal[8] }}>
                        {t('profile.travelPreferences')}
                      </Title>
                      <Text color="dimmed">
                        {t('profile.customizePreferences')}
                      </Text>
                    </div>
                  </Group>
                </Paper>

                {/* Travel Preferences Component */}
                <Paper p="xl" radius="lg" withBorder>
                  <EditableTravelPreferences userId={userData.username} />
                </Paper>
              </Stack>
            </Tabs.Panel>
          </Tabs>
        </Paper>
      </Container>
      </Authenticator>
    </main>
  );
}

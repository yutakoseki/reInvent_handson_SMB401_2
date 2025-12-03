'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Container, 
  Paper, 
  Title, 
  Text, 
  Group, 
  Stack, 
  Box,
  Button,
  ThemeIcon,
  useMantineTheme,
  Avatar,
  Badge,
  Alert,
  Center,
  SimpleGrid
} from '@mantine/core';
import { 
  IconChevronDown,
  IconChevronUp,
  IconMapPin,
  IconShieldCheck,
  IconRoute,
  IconPlane,
  IconVideo,
  IconDownload,
  IconShare,
  IconAlertCircle
} from '@tabler/icons-react';
import { AppHeader } from '@/components/AppHeader';
import ReactMarkdown from 'react-markdown';
import { getUrl } from 'aws-amplify/storage';
import { getCurrentUser } from 'aws-amplify/auth';
import SimpleMap from '@/components/SimpleMap';
import { useLanguage, languageOptions } from '@/contexts/LanguageContext';

interface TravelResults {
  timestamp: number;
  destinationId: string;
  title?: string;
  itinerary?: string;
  tags?: string[];
  security?: string;
}

export default function ItineraryPage() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const theme = useMantineTheme();
  const [travelResults, setTravelResults] = useState<TravelResults | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState('');

  useEffect(() => {
    // Load travel results from localStorage
    const savedResults = localStorage.getItem('travelResults');
    if (savedResults) {
      try {
        const results = JSON.parse(savedResults);
        setTravelResults({...results});
      } catch (error) {
        console.error('Error parsing travel results:', error);
      }
    }

    // Load video from S3
    loadVideoFromS3();
  }, []);

  const loadVideoFromS3 = async () => {
    try {
      setVideoLoading(true);
      setVideoError('');
      
      console.log('Starting video load process...');
      
      // Get the video URL from S3 using Amplify Storage
      const user = await getCurrentUser();
      // the actual implementation should use separate folders for each user and travel, this is a simplification for demo purposes
      // const videoKey = `trailer/${user.username}/trailer.mp4`;
      const videoKey = `trailer/trailer.mp4`;
      const url = await getUrl({
        path: videoKey
      });
      console.log('url')
      console.log(url)
      setVideoUrl(url.url.toString());
            
      setVideoLoading(false);
      
    } catch (error: any) {
      console.error('Error loading video from S3:', error);
      setVideoError(t('itinerary.videoLoadingError').replace('{error}', error.message));
      setVideoLoading(false);
    }
  };

  // All sections - left column (video, map) and right column (content sections)
  const leftSections = [
    {
      key: 'video',
      title: t('itinerary.videoTrailer'),
      icon: IconVideo,
      color: 'violet',
      content: null,
      isSpecial: 'video',
      tags: []
    },
    {
      key: 'map',
      title: t('itinerary.interactiveMapTitle'),
      icon: IconMapPin,
      color: 'indigo',
      content: null,
      isSpecial: 'map',
      tags: []
    }
  ];

  const rightSections = [
    {
      key: 'itinerary',
      title: t('itinerary.completeItinerary'),
      icon: IconRoute,
      color: 'blue',
      content: travelResults?.itinerary,
      tags: travelResults?.tags,
      isSpecial: undefined
    },
    {
      key: 'security',
      title: t('itinerary.securitySuggestions'),
      icon: IconShieldCheck,
      color: 'orange',
      content: travelResults?.security,
      isSpecial: undefined
    }
  ];

  // Unified section component for all sections
  const SectionCard = ({ section, isActive, onToggle }: { 
    section: any; 
    isActive: boolean; 
    onToggle: () => void; 
  }) => (
    <Paper 
      p="lg" 
      radius="lg" 
      withBorder
      style={{
        background: isActive ? 
          `linear-gradient(135deg, ${theme.colors[section.color][0]}, ${theme.white})` : 
          theme.white,
        boxShadow: isActive ? 
          '0 8px 24px rgba(0,0,0,0.12)' : 
          '0 2px 8px rgba(0,0,0,0.05)',
        border: isActive ? 
          `2px solid ${theme.colors[section.color][3]}` : 
          `1px solid ${theme.colors.gray[2]}`,
        transform: isActive ? 'scale(1.02)' : 'scale(1)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        height: 'fit-content',
        cursor: 'pointer'
      }}
      onClick={onToggle}
    >
      <Group>
        <Group>
          <ThemeIcon 
            color={section.color} 
            size="xl" 
            radius="md" 
            variant={isActive ? "filled" : "light"}
            style={{ 
              boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
            }}
          >
            <section.icon size="1.8rem" />
          </ThemeIcon>
          <div>
            <Text 
              fw={isActive ? 700 : 600} 
              size="lg" 
              color={isActive ? section.color : 'dark'}
              mb="xs"
            >
              {section.title}
            </Text>
            <Text size="sm" color="dimmed">
              {isActive ? 
                t('itinerary.visualized') : 
                section.isSpecial ? 
                  (
                    section.isSpecial === 'video' ? 
                      t('itinerary.videoTrailerContent') : 
                      t('itinerary.mapContent') 
                  ) :
                  t('itinerary.clickToViewContent')
              }
            </Text>
          </div>
        </Group>
        
        {isActive ? (
          <Badge color={section.color} variant="filled" size="md" radius="md">
            Attivo
          </Badge>
        ) : (
          <IconChevronDown size="1.2rem" color={theme.colors.gray[6]} />
        )}
      </Group>
      
      {/* Preview content when not active */}
      {!isActive && (
        <Box pt="md" mt="md" style={{ borderTop: `1px solid ${theme.colors.gray[2]}` }}>
          {section.isSpecial === 'video' ? (
            <Stack >
              <Text size="sm" color="dimmed">
                {videoUrl ? 
                  t('itinerary.videoReadyForViewing') : 
                  videoError ? 
                    t('itinerary.videoLoadingErrorGeneric') :
                    t('itinerary.videoLoading')
                }
              </Text>
              <Badge color="violet" variant="light" size="sm">
                {t('itinerary.videoTrailerTitle')}
              </Badge>
            </Stack>
          ) : section.isSpecial === 'map' ? (
            <Stack >
              <Text size="sm" color="dimmed">
                {t('itinerary.interactiveMap')}
              </Text>
              <Badge color="indigo" variant="light" size="sm">
                Coming Soon
              </Badge>
            </Stack>
          ) : section.content && (
            <>
              <Text 
                size="sm" 
                color="dimmed" 
                style={{ 
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  lineHeight: 1.5
                }}
                mb="sm"
              >
                {section.content.replace(/[#*`]/g, '').substring(0, 150)}...
              </Text>
              
              {section.tags && (
                <Group >
                  {section.tags.slice(0, 2).map((tag: any, index: any) => (
                    <Badge 
                      key={index} 
                      color={section.color} 
                      variant="light" 
                      size="xs"
                    >
                      {tag}
                    </Badge>
                  ))}
                  {section.tags.length > 2 && (
                    <Badge color="gray" variant="light" size="xs">
                      +{section.tags.length - 2}
                    </Badge>
                  )}
                </Group>
              )}
            </>
          )}
        </Box>
      )}
    </Paper>
  );

  const toggleSection = (section: string) => {
    // If section is already active, close it
    if (activeSection === section) {
      setActiveSection(null);
      return;
    }
    // Otherwise, activate the new section
    setActiveSection(section);
  };

  const handleDownload = () => {
    if (!travelResults) return;
    
    const content = `# ${travelResults.title || t('itinerary.travelPlan')}

## ${t('itinerary.itinerary')}
${travelResults.itinerary || t('itinerary.noItineraryAvailable')}

## ${t('itinerary.security')}
${travelResults.security || t('itinerary.noSuggestionAvailable')}

---
${t('itinerary.generatedOn')} ${new Date(travelResults.timestamp).toLocaleDateString(language === languageOptions.IT ? 'it-IT': 'en-US')}
`;
    
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t('itinerary.travelPlanFilename')}-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (!travelResults) return;
    
    const shareData = {
      title: travelResults.title || t('itinerary.myTravelPlan'),
      text: t('itinerary.checkMyTravelPlan'),
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
    }
  };

  if (!travelResults) {
    return (
      <main style={{ 
        background: `linear-gradient(180deg, ${theme.colors.cyan[0]} 0%, ${theme.colors.blue[0]} 100%)`,
        minHeight: '100vh'
      }}>
        <Authenticator>
        <AppHeader />
          <Container size="lg" py="xl">
            <Paper p="xl" radius="lg" withBorder>
              <Center py="xl">
                <Stack align="center">
                  <ThemeIcon size={80} radius="xl" color="gray" variant="light">
                    <IconPlane size="3rem" />
                  </ThemeIcon>
                  <Title order={3} c="dimmed">{t('itinerary.noPlanFound')}</Title>
                  <Text c="dimmed">
                    {t('itinerary.completePlanningFirst')}
                  </Text>
                  <Button 
                    size="lg"
                    onClick={() => router.push('/travel')}
                    leftSection={<IconMapPin size="1.2rem" />}
                  >
                    {t('itinerary.startPlanning')}
                  </Button>
                </Stack>
              </Center>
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
        <Container size="xl" py="xl">
          {/* Header */}
          <Paper 
            p="xl" 
            radius="lg" 
            withBorder 
            mb="xl"
            style={{
              background: `linear-gradient(135deg, ${theme.colors.cyan[0]}, ${theme.white})`,
              borderLeft: `4px solid ${theme.colors.cyan[6]}`,
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
            }}
          >
            <Group mb="lg">
              <Group>
                <Avatar 
                  size={80} 
                  radius="xl" 
                  color="cyan"
                  style={{ 
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    border: `4px solid ${theme.white}`
                  }}
                >
                  <IconPlane size="2.5rem" />
                </Avatar>
                <div>
                  <Title 
                    order={1} 
                    mb="xs"
                    style={{ 
                      fontSize: '2.5rem',
                      background: `linear-gradient(135deg, ${theme.colors.cyan[6]}, ${theme.colors.blue[6]})`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}
                  >
                    {travelResults.title || t('itinerary.title')}
                  </Title>
                  <Text size="lg" color="dimmed" mb="md">
                    {t('itinerary.generatedOn')} {new Date(travelResults.timestamp).toLocaleDateString(language === languageOptions.IT ? 'it-IT': 'en-US', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                  {travelResults.tags && travelResults.tags.length > 0 && (
                    <Group>
                      {travelResults.tags.map((tag, index) => (
                        <Badge 
                          key={index} 
                          color="cyan" 
                          variant="light" 
                          size="md"
                          radius="md"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </Group>
                  )}
                </div>
              </Group>
              
              <Group>
                <Button 
                  variant="light" 
                  color="cyan"
                  leftSection={<IconDownload size="1rem" />}
                  onClick={handleDownload}
                  radius="md"
                >
                  {t('itinerary.download')}
                </Button>
                <Button 
                  variant="light" 
                  color="blue"
                  leftSection={<IconShare size="1rem" />}
                  onClick={handleShare}
                  radius="md"
                >
                  {t('itinerary.share')}
                </Button>
              </Group>
            </Group>
          </Paper>

          {/* Active Section Display */}
          {activeSection && (
            <Paper 
              p="xl" 
              radius="lg" 
              withBorder 
              mb="xl"
              style={{
                background: theme.white,
                boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                position: 'relative'
              }}
            >
              {(() => {
                const section = [...leftSections, ...rightSections].find(s => s.key === activeSection);
                if (!section) return null;
                
                return (
                  <>
                    <Group mb="xl">
                      <Group>
                        <ThemeIcon 
                          color={section.color} 
                          size={60} 
                          radius="xl" 
                          variant="light"
                          style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        >
                          <section.icon size="2rem" />
                        </ThemeIcon>
                        <div>
                          <Title order={2} style={{ color: theme.colors[section.color][7] }}>
                            {section.title}
                          </Title>
                          <Text color="dimmed" size="lg">
                            {t('itinerary.detailedView')}
                          </Text>
                        </div>
                      </Group>
                      
                      <Button
                        variant="subtle"
                        color={section.color}
                        onClick={() => setActiveSection(null)}
                        leftSection={<IconChevronUp size="1.2rem" />}
                        size="md"
                      >
                        Close
                      </Button>
                    </Group>

                    {section.isSpecial === 'video' ? (
                      // Video content - larger size for full-width view
                      <Box>
                        {videoLoading ? (
                          <Box 
                            style={{ 
                              height: '400px', 
                              background: theme.colors.gray[1],
                              borderRadius: theme.radius.md,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <Stack align="center">
                              <Text color="dimmed" size="lg">{t('itinerary.loadingVideo')}</Text>
                              <Text size="sm" color="dimmed">{t('itinerary.connectionToS3')}</Text>
                            </Stack>
                          </Box>
                        ) : videoError ? (
                          <Alert 
                            icon={<IconAlertCircle size="1.2rem" />} 
                            color="red"
                            variant="light"
                            radius="md"
                            p="xl"
                          >
                            <Stack>
                              <Text size="lg">{videoError}</Text>
                              <Button 
                                size="md" 
                                variant="light" 
                                color="red"
                                onClick={loadVideoFromS3}
                              >
                                {t('itinerary.retry')}
                              </Button>
                            </Stack>
                          </Alert>
                        ) : videoUrl ? (
                          <Box>
                            <Box style={{ borderRadius: theme.radius.lg, overflow: 'hidden', marginBottom: theme.spacing.xl }}>
                              <video 
                                controls 
                                preload="metadata"
                                crossOrigin="anonymous"
                                style={{ 
                                  width: '100%', 
                                  height: '400px',
                                  objectFit: 'cover',
                                  backgroundColor: theme.colors.dark[9]
                                }}
                                onError={(e) => {
                                  console.error('Video playback error');
                                  const video = e.target as HTMLVideoElement;
                                  if (video.error) {
                                    const errorMessages = {
                                      1: t('itinerary.downloadInterrupted'),
                                      2: t('itinerary.networkError'),
                                      3: t('itinerary.decodeError'),
                                      4: t('itinerary.formatNotSupported')
                                    };
                                    const errorMsg = errorMessages[video.error.code] || t('itinerary.unknownError').replace('{code}', video.error.code.toString());
                                    setVideoError(errorMsg);
                                  }
                                }}
                              >
                                <source src={videoUrl} type="video/mp4" />
                                {t('itinerary.browserNotSupported')}
                              </video>
                            </Box>
                            
                            <Group>
                              <Button 
                                size="md" 
                                variant="light"
                                color="violet"
                                onClick={() => window.open(videoUrl, '_blank')}
                              >
                                {t('itinerary.openInNewTab')}
                              </Button>
                              <Button 
                                size="md" 
                                variant="light"
                                color="violet"
                                onClick={() => {
                                  const video = document.querySelector('video') as HTMLVideoElement;
                                  if (video) video.load();
                                }}
                              >
                                {t('itinerary.reloadVideo')}
                              </Button>
                            </Group>
                          </Box>
                        ) : (
                          <Center py="xl">
                            <Stack align="center" >
                              <ThemeIcon size={120} radius="xl" color="violet" variant="light">
                                <IconVideo size="4rem" />
                              </ThemeIcon>
                              <div style={{ textAlign: 'center' }}>
                                <Title order={3} mb="md">
                                  {t('itinerary.videoNotAvailable')}
                                </Title>
                                <Text color="dimmed" size="lg" mb="xl">
                                  {t('itinerary.videoNotLoadedYet')}
                                </Text>
                                <Button 
                                  size="lg"
                                  variant="light"
                                  color="violet"
                                  onClick={loadVideoFromS3}
                                >
                                  {t('itinerary.loadVideo')}
                                </Button>
                              </div>
                            </Stack>
                          </Center>
                        )}
                      </Box>
                    ) : section.isSpecial === 'map' ? (
                      // Map content - restored working implementation
                      <Box>
                        <SimpleMap height="400px" />
                      </Box>
                    ) : (
                      <Box>
                        {section.tags && (
                          <Group mb="xl">
                            {section.tags.map((tag: any, index: any) => (
                              <Badge 
                                key={index} 
                                color={section.color} 
                                variant="light" 
                                size="lg"
                                radius="md"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </Group>
                        )}
                        
                        {section.content ? (
                          <Box 
                            style={{
                              background: theme.colors.gray[0],
                              padding: theme.spacing.xl,
                              borderRadius: theme.radius.lg,
                              border: `1px solid ${theme.colors.gray[2]}`
                            }}
                          >
                            <div className="markdown-content" style={{
                              'h1': { 
                                fontSize: '2rem', 
                                marginBottom: '1.5rem', 
                                color: theme.colors[section.color][7],
                                borderBottom: `2px solid ${theme.colors[section.color][2]}`,
                                paddingBottom: '0.5rem'
                              },
                              'h2': { 
                                fontSize: '1.6rem', 
                                marginBottom: '1rem', 
                                marginTop: '2rem', 
                                color: theme.colors[section.color][7] 
                              },
                              'h3': { 
                                fontSize: '1.3rem', 
                                marginBottom: '0.75rem', 
                                marginTop: '1.5rem', 
                                color: theme.colors[section.color][7] 
                              },
                              'ul, ol': { 
                                marginLeft: '2rem', 
                                marginBottom: '1.5rem',
                                lineHeight: 1.8
                              },
                              'li': { 
                                marginBottom: '0.75rem',
                                fontSize: '1.1rem'
                              },
                              'p': { 
                                lineHeight: 1.8, 
                                marginBottom: '1.5rem',
                                fontSize: '1.1rem'
                              },
                              'strong': {
                                color: theme.colors[section.color][8],
                                fontWeight: 700
                              },
                              'blockquote': {
                                borderLeft: `4px solid ${theme.colors[section.color][4]}`,
                                paddingLeft: '1rem',
                                marginLeft: 0,
                                fontStyle: 'italic',
                                background: theme.colors[section.color][0],
                                padding: '1rem',
                                borderRadius: theme.radius.md
                              }
                            }}>
                              <ReactMarkdown>{section.content}</ReactMarkdown>
                            </div>
                          </Box>
                        ) : (
                          <Center py="xl">
                            <Stack align="center">
                              <ThemeIcon size={80} radius="xl" color="gray" variant="light">
                                <section.icon size="3rem" />
                              </ThemeIcon>
                              <Text color="dimmed" size="lg">
                                {t('itinerary.noContentAvailable')}
                              </Text>
                            </Stack>
                          </Center>
                        )}
                      </Box>
                    )}
                  </>
                );
              })()}
            </Paper>
          )}

          <SimpleGrid cols={2} spacing="xl" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            {/* Left Column - Video and Map Sections */}
            <Stack>
              {leftSections.map((section) => (
                <SectionCard
                  key={section.key}
                  section={section}
                  isActive={activeSection === section.key}
                  onToggle={() => toggleSection(section.key)}
                />
              ))}
            </Stack>

            {/* Right Column - Content Sections */}
            <Stack>
              {rightSections.map((section) => (
                <SectionCard
                  key={section.key}
                  section={section}
                  isActive={activeSection === section.key}
                  onToggle={() => toggleSection(section.key)}
                />
              ))}
            </Stack>
          </SimpleGrid>
        </Container>
      </Authenticator>
    </main>
  );
}

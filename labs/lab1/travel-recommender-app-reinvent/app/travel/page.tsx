'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import { useState, useEffect } from 'react';
import { 
  Text, 
  Paper, 
  Card, 
  Image, 
  Group, 
  Badge, 
  Button,
  Title,
  Container,
  Textarea,
  Box,
  Grid,
  Skeleton,
  Alert,
  Loader
} from '@mantine/core';
import { IconPlane, IconMapPin, IconArrowRight, IconAlertCircle } from '@tabler/icons-react';
import { AppHeader } from '@/components/AppHeader';
import { getCurrentUser, fetchUserAttributes } from 'aws-amplify/auth';
import { generateClient } from 'aws-amplify/api';
import { Schema } from '@/amplify/data/resource';
import { useRouter } from 'next/navigation';
import EditableTravelPreferences from '@/components/EditableTravelPreferences';
import { useLanguage } from '@/contexts/LanguageContext';

// Define interface for SocialStats to ensure proper typing
interface SocialStat {
  id: string;
  account_username: string;
  country: string;
  n_likes: number;
  n_posts: number;
}

export default function TravelPage() {
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [loadingDestinations, setLoadingDestinations] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState<any>(null);
  const [username, setUsername] = useState('');
  const [socialUsername, setSocialUsername] = useState('');
  const [preferences, setPreferences] = useState<any>(null);
  const [topCountries, setTopCountries] = useState<SocialStat[]>([]);
  const [notes, setNotes] = useState('');
  const router = useRouter();
  
  const client = generateClient<Schema>({
    authMode: 'userPool',
  });

  // Function to get the appropriate image for each country
  const getCountryImage = (country: string) => {
    // Convert country name to lowercase for case-insensitive comparison
    const countryLower = country.toLowerCase();
    
    // Map country names to image files
    if (countryLower.includes('mexico')) {
      return '/3000/mexico.png';
    } else if (countryLower.includes('indonesia') || countryLower.includes('bali')) {
      return '/3000/indonesia.png';
    } else if (countryLower.includes('sweden')) {
      return '/3000/sweden.png';
    }
    
    // Default image if no match
    return '/placeholder-image.png';
  };

  // Load user data on component mount
  useEffect(() => {
    loadUserData();
  }, []);

  // Function to load user data and preferences
  const loadUserData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Get current authenticated user
      const currentUser = await getCurrentUser();
      const userAttributes = await fetchUserAttributes();
      
      // Set username from user attributes
      setUsername(userAttributes.nickname ?? userAttributes.email ?? currentUser.username);
      setUser(currentUser)
      
      // Get social username for demo purposes
      const demoSocialUsername = 'workshopTravel2025'
      setSocialUsername(demoSocialUsername)
      
      // Load user preferences
      if (currentUser.username) {
        const { data: userPrefs } = await client.models.TravelPreferences.list({
          filter: {
            userId: {
              eq: currentUser.username
            }
          }
        });
        
        if (userPrefs && userPrefs.length > 0) {
          setPreferences(userPrefs[0]);
        }
      }
      
      // Load top countries from social stats
      const { data: socialStats } = await client.models.SocialStats.list({
        filter: {
          account_username: {
            eq: demoSocialUsername
          }
        }
      });
      
      if (socialStats && socialStats.length > 0) {
        // Sort by number of likes (highest first) and take top 3
        const sorted = [...socialStats].sort((a, b) => b.n_likes - a.n_likes);
        console.log('Sorted countries by likes:', sorted.map(s => `${s.country}: ${s.n_likes} likes`));
        setTopCountries(sorted.slice(0, 3) as SocialStat[]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading user data:', error);
      setError('Failed to load user data. Please try again.');
      setLoading(false);
    }
  };

  // Handle continue button click
  const handleContinue = async () => {
    // Navigate to the destination selection page
    console.log('Notes for next trip:', notes);
    console.log('Preferences:', preferences);
    console.log('Top countries:', topCountries);

    /**
     * Recommend next travel destination with Amazon Bedrock through AWS Amplify
     */

    const preferencesUpdated = (preferences?.preferences ? `${preferences.preferences}\n${notes}` : notes) || ""

    try{
      console.log("try!!!!!!!!!!")
      setLoadingDestinations(true);
      const { data, errors } = await client.queries.recommendTravel({
        userPreferences: JSON.stringify({...preferences, preferences: preferencesUpdated}),
        stats: topCountries.map(country => JSON.stringify(country)),
        language: language
      })
      console.log("data!!!!!!!",data)
      console.log("error!!!!!!",error)

      if (!errors) {

        const countries = data?.countries?.map(country => JSON.parse(country as string))
        localStorage.setItem('countries', JSON.stringify(countries))
        localStorage.setItem('notes', JSON.stringify(preferencesUpdated))
        localStorage.setItem('userSettings', JSON.stringify(preferences))

        setLoadingDestinations(false);

        // Once we received the response from Bedrock model and we have stored everything in local storage, we can go to the next page (destination selection)
        router.push('/travel/destination');

      } else {
        throw new Error("Errors found in recommending travel to user: " + JSON.stringify(errors?.map(err => err.message)))
      }
    /* the line of the code below is }catch(error){ ... }*/

    }catch(error){
      setError((error as Error).toString())
      console.log("Error in travel recommendation")
      console.log(error);
    }
    
  };

  return (
    <main>
      <Authenticator>
      <AppHeader />
        <Container size="md" py="xl">
          <Paper shadow="sm" p="xl" radius="md" withBorder mb="xl">
            <Group mb="md">
              <IconPlane size={32} color="#228be6" />
              <Title order={2}>{t('travel.planNextAdventure')}</Title>
            </Group>
            
            <Text size="lg" mb="xl">
              {t('travel.helloUser').replace('{username}', username.split('@')[0])} {t('travel.allowSuggestions')}
            </Text>
            
            {/* User Preferences Section */}
            <Title order={3} mb="md">{t('travel.yourTravelPreferences')}</Title>
            {loading ? (
              <Skeleton height={200} radius="md" mb="xl" />
            ) : (
              <Box mb="xl">
                <EditableTravelPreferences userId={user?.username} />
              </Box>
            )}
            
            {/* Social Statistics Section */}
            {socialUsername && (
              <>
                <Title order={3} mb="md">{t('travel.popularDestinations')}</Title>
                {loading ? (
                  <Skeleton height={300} radius="md" mb="xl" />
                ) : topCountries.length > 0 ? (
                  <Grid mb="xl">
                    {/* Render countries in the order they appear in the array (already sorted by likes) */}
                    {topCountries.map((country, index) => (
                      <Grid.Col span={{ base: 12, md: 4 }} key={country.id}>
                        <Card shadow="sm" p="lg" radius="md" withBorder>
                          <Card.Section>
                            <Image
                              src={getCountryImage(country.country)}
                              height={160}
                              alt={country.country}
                            />
                          </Card.Section>
                          
                          <Group mt="md" mb="xs">
                            <Text fw={500}>{country.country}</Text>
                            <Group>
                              <Badge color="blue">{country.n_posts} posts</Badge>
                              <Badge color="pink">{country.n_likes} likes</Badge>
                            </Group>
                          </Group>
                          
                          <Text size="sm" color="dimmed" mb="md">
                            {t('travel.popularWithFriends')}
                          </Text>
                          
                          <Group>
                            <IconMapPin size="1rem" />
                            <Text size="sm">Trending #{index + 1} in your network</Text>
                          </Group>
                        </Card>
                      </Grid.Col>
                    ))}
                  </Grid>
                ) : (
                  <Text color="dimmed" mb="xl">
                    {t('travel.nostats')}
                  </Text>
                )}
              </>
            )}
            
            {/* Additional Notes Section */}
            <Title order={3} mb="md">{t('travel.addNotesForTrip')}</Title>
            <Textarea
              placeholder={t('travel.tellUsMore')}
              minRows={4}
              mb="xl"
              value={notes}
              onChange={(event) => setNotes(event.currentTarget.value)}
            />
            
            {/* Continue Button */}
            <Button 
              rightSection={<IconArrowRight size="1rem" />} 
              size="lg" 
              onClick={handleContinue}
            >
              {t('travel.getTravelSuggestions')}
            </Button>

            {error && (
              <Alert 
                icon={<IconAlertCircle size="1rem" />} 
                title="Error" 
                color="red" 
                mb="l"
                mt="l"
                radius="md"
                withCloseButton
              >
                {error}
              </Alert>
            )}

            {loadingDestinations && (
              <Box>
                <Title order={3} mb="md">{'Loading your next destinations...'}</Title>
                <Loader color="blue" />
              </Box>
            )}

          </Paper>
        </Container>
      </Authenticator>
    </main>
  );
}

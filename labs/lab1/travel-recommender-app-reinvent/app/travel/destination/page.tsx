'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import { useState, useEffect } from 'react';
import { 
  Text, 
  Paper, 
  Stack, 
  Card, 
  Image, 
  Group, 
  Badge, 
  Button,
  Title,
  Container,
  Grid,
  Skeleton,
  Alert,
  Tabs,
  List,
  ThemeIcon,
  Box
} from '@mantine/core';
import { 
  IconPlane,
  IconArrowRight, 
  IconAlertCircle,
  IconCheck,
  IconHeart,
  IconHeartFilled,
  IconSun,
} from '@tabler/icons-react';
import { AppHeader } from '@/components/AppHeader';
import { useRouter } from 'next/navigation';
import { useHover } from '@mantine/hooks';
import { generateClient } from 'aws-amplify/api';
import { countryNameByLanguage, useLanguage } from '@/contexts/LanguageContext';
import { Schema } from '@/amplify/data/resource';
const { v4: uuidv4 } = require('uuid');

// Define destination interface
interface Destination {
  id: string;
  name: string;
  country: string;
  image: string;
  description: string;
  highlights: string[];
  tags: string[];
}

// Create a separate component for destination cards to properly use hooks
function DestinationCard({ 
  destination, 
  isSelected, 
  onSelect
}: { 
  destination: Destination; 
  isSelected: boolean; 
  onSelect: (id: string) => void;
}) {
  // Now we can safely use the hook in a component
  const { hovered, ref } = useHover();
  
  return (
    <Grid.Col span={{ base: 12, md: 4 }} key={destination.id}>
      <Card 
        ref={ref}
        shadow="sm" 
        p="lg" 
        radius="md" 
        withBorder
        style={{ 
          cursor: 'pointer',
          transform: hovered || isSelected ? 'translateY(-5px)' : 'none',
          transition: 'transform 0.2s ease',
          position: 'relative',
          border: isSelected ? '2px solid #228be6' : undefined
        }}
        onClick={() => onSelect(destination.id)}
      >
        {isSelected && (
          <ThemeIcon 
            color="blue" 
            radius="xl" 
            size="lg"
            style={{ 
              position: 'absolute', 
              top: -10, 
              right: -10,
              zIndex: 2,
              border: '2px solid white',
              margin: '10px'
            }}
          >
            <IconCheck size="1.2rem" />
          </ThemeIcon>
        )}
        
        <Card.Section>
          <Image
            src={destination.image}
            height={160}
            alt={destination.name}
          />
        </Card.Section>
        
        <Title order={4} mb="xs" mt='xs'>
          {destination.name}, {' '}
          {destination.country}
        </Title>

        <Text size="sm" color="dimmed" lineClamp={2} mb="md">
          {destination.description}
        </Text>
        
        <Group mt="xs">
          {destination.tags.map((tag) => (
            <Badge key={tag} color="blue" variant="light">
              {tag}
            </Badge>
          ))}
        </Group>
        
        <Button 
          variant={isSelected ? "filled" : "light"} 
          color="blue" 
          fullWidth 
          mt="md" 
          radius="md"
          leftSection={isSelected ? <IconHeartFilled size="1rem" /> : <IconHeart size="1rem" />}
        >
          {isSelected ? 'Selected' : 'Select This Destination'}
        </Button>
      </Card>
    </Grid.Col>
  );
}

export default function DestinationPage() {
  const { language, t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Company options with translations
  const companyOptions = [
    { value: 'ALONE', label: t('preferences.soloTraveler') },
    { value: 'COUPLE', label: t('preferences.coupleTravel') },
    { value: 'SMALL_GROUP', label: t('preferences.smallGroup') },
    { value: 'LARGE_GROUP', label: t('preferences.largeGroup') },
  ];

  // Helper function to get label for company option
  const getLabelForCompanyOption = (value: string) => ({
    value,
    label: companyOptions.find(option => option.value === value)?.label || value
  });
  
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const router = useRouter();

  const client = generateClient<Schema>()

  // Load destinations on component mount
  useEffect(() => {
    loadDestinations();
  }, []);

  const getCountryImage = (countryName: string) => {
    // TODO: add destination images
    const lowercase = countryNameByLanguage(countryName)
    if (lowercase.includes('giappone')) {
      return '/3000/destinations/giappone.png';
    } else if (lowercase.includes('indonesia')) {
      return '/3000/destinations/indonesia.png';
    } else if (lowercase.includes('messico')) {
      return '/3000/destinations/messico.png';
    } else if (lowercase.includes('nuovazelanda')) {
      return '/3000/destinations/nuovazelanda.png';
    } else if (lowercase.includes('portogallo')) {
      return '/3000/destinations/portogallo.png';
    } else if (lowercase.includes('vietnam')) {
      return '/3000/destinations/vietnam.png';
    } else if (lowercase.includes('costarica')) {
      return '/3000/destinations/costarica.png';
    } else if (lowercase.includes('norvegia')) {
      return '/3000/destinations/norvegia.png';
    } else if (lowercase.includes('grecia')) {
      return '/3000/destinations/grecia.png';
    } else if (lowercase.includes('italia')) {
      return '/3000/destinations/italia.png';
    } else {
      return '/3000/placeholder-image.png'
    }
  }

  // Function to load destinations
  const loadDestinations = async () => {
    try {
      setLoading(true);
      setError('');

      const countries = JSON.parse(localStorage.getItem('countries') || '{}')
      console.log("countries for destination")
      console.log(countries)
      const destinationsForCountries = countries.map((country: any) => {
        return {
          id: uuidv4(),
          country: country.country,
          description: country.reason,
          name: country.name,
          highlights: country.highlights,
          tags: country.tags,
          image: getCountryImage(country.country)
        }
      })
      
      setDestinations(destinationsForCountries);
      setLoading(false);
      
    } catch (error) {
      console.error('Error loading destinations:', error);
      setError('Failed to load destination recommendations. Please try again.');
      setLoading(false);
    }
  };

  // Handle destination selection
  const handleSelectDestination = (destinationId: string) => {
    setSelectedDestination(destinationId);

    localStorage.setItem('destination', JSON.stringify(destinations.find(destination => destination.id === destinationId)))
  };

  // Handle continue button click
  const handleContinue = () => {
    if (selectedDestination) {

      const preferences = localStorage.getItem('notes') || ''
      const dest = destinations.find(destination => destination.id === selectedDestination)
      const userSettings = JSON.parse(localStorage.getItem('userSettings')|| '{}') 
      const travelPref = {
        duration: userSettings?.duration,
        age: userSettings?.age,
        type: userSettings?.type,
        budget: userSettings?.budget,
        company: userSettings?.company,
        months: userSettings?.months
      }

      // Call lambda function to start orchestrator
      const travelPrompt = `${t('destination.greeting')}, ${t('destination.wouldLikeToGo')} ${dest?.country}. 
${t('destination.choseBasedOn')}: 
- destination: ${dest?.description}, 
- name: ${dest?.name}, 
- highlights: ${dest?.highlights}, 
- tags: ${dest?.tags}.
${t('destination.myPreferences')}
- ${t('destination.travelDuration')}: ${travelPref.duration} days,
- ${t('destination.age')}: ${travelPref.age},
- ${t('destination.travelType')}: ${travelPref.type},
- ${t('destination.budget')}: ${travelPref.budget},
- ${t('destination.companyType')}: ${getLabelForCompanyOption(travelPref.company).label},
- ${t('destination.months')}: ${travelPref.months}.
${preferences ? t('destination.additionalNotes')+preferences : ''}`

      console.log("travelPrompt")
      console.log(travelPrompt)
      console.log(`\n${JSON.stringify(travelPrompt)}`)

      // response arrives through AppSync event streaming, no need to wait for Lambda response
      client.queries.createItinerary({
        sessionId: selectedDestination, 
        prompt: travelPrompt,
        language: language // Pass current language to Lambda
      })

      // Navigate to the planning page with the selected destination
      router.push(`/travel/planning?destination=${selectedDestination}`);
    } else {
      alert(t('destination.pleaseSelectDestination'));
    }
  };

  return (
    <main>
      <Authenticator>
      <AppHeader />
        <Container size="lg" py="xl">
          <Paper shadow="sm" p="xl" radius="md" withBorder mb="xl">
            <Group mb="xl">
              <IconPlane size={32} color="#228be6" />
              <Title order={2}>{t('destination.chooseDreamDestination')}</Title>
            </Group>
            
            <Text size="lg" mb="xl">
              {t('destination.basedOnPreferences')}
              {t('destination.uniqueExperience')}
            </Text>
            
            {error && (
              <Alert 
                icon={<IconAlertCircle size="1rem" />} 
                title="Error" 
                color="red" 
                mb="xl"
              >
                {error}
              </Alert>
            )}
            
            {loading ? (
              <Stack>
                <Skeleton height={400} radius="md" mb="xl" />
                <Grid>
                  <Grid.Col span={4}><Skeleton height={200} radius="md" /></Grid.Col>
                  <Grid.Col span={4}><Skeleton height={200} radius="md" /></Grid.Col>
                  <Grid.Col span={4}><Skeleton height={200} radius="md" /></Grid.Col>
                </Grid>
              </Stack>
            ) : (
              <>
                {/* Featured destination - shows the selected destination or the first one */}
                <Paper shadow="md" p={0} radius="md" withBorder mb="xl" style={{ overflow: 'hidden', position: 'relative' }}>
                  {destinations.length > 0 && (
                    <Box>
                      <Image
                        src={destinations.find(d => d.id === selectedDestination)?.image || destinations[0].image}
                        height={400}
                        alt={destinations.find(d => d.id === selectedDestination)?.name || destinations[0].name}
                        style={{ objectFit: 'cover' }}
                      />
                      <Box 
                        p="xl" 
                        style={{ 
                          position: 'absolute', 
                          bottom: 0, 
                          left: 0, 
                          right: 0,
                          background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                          color: 'white'
                        }}
                      >
                        <Title order={2} mb="xs">
                          {destinations.find(d => d.id === selectedDestination)?.name || destinations[0].name}, {' '}
                          {destinations.find(d => d.id === selectedDestination)?.country || destinations[0].country}
                        </Title>
                        <Text lineClamp={3}>
                          {destinations.find(d => d.id === selectedDestination)?.description || destinations[0].description}
                        </Text>
                      </Box>
                    </Box>
                  )}
                </Paper>
                
                {/* Destination selection cards */}
                <Title order={3} mb="md">{t('destination.selectYourDestination')}</Title>
                <Grid m="xl">
                  {destinations.map((destination) => (
                    <DestinationCard 
                      key={destination.id}
                      destination={destination}
                      isSelected={selectedDestination === destination.id}
                      onSelect={handleSelectDestination}
                    />
                  ))}
                </Grid>
                
                {/* Destination details tabs */}
                {selectedDestination && (
                  <Paper shadow="sm" p="xl" radius="md" withBorder mb="xl">
                    <Title order={3} mb="md">
                      About {destinations.find(d => d.id === selectedDestination)?.name}
                    </Title>
                    
                    <Tabs defaultValue="highlights">
                      <Tabs.List mb="md">
                        <Tabs.Tab value="highlights" leftSection={<IconSun size="0.8rem" />}>
                          Highlights
                        </Tabs.Tab>
                      </Tabs.List>

                      <Tabs.Panel value="highlights">
                        <Text mb="md">
                          {destinations.find(d => d.id === selectedDestination)?.description}
                        </Text>
                        <List spacing="sm">
                          {destinations.find(d => d.id === selectedDestination)?.highlights.map((highlight, index) => (
                            <List.Item 
                              key={index}
                              icon={
                                <ThemeIcon color="blue" size={24} radius="xl">
                                  <IconCheck size="1rem" />
                                </ThemeIcon>
                              }
                            >
                              {highlight}
                            </List.Item>
                          ))}
                        </List>
                      </Tabs.Panel>
                    </Tabs>
                  </Paper>
                )}
                
                {/* Continue Button */}
                <Button 
                  rightSection={<IconArrowRight size="1rem" />} 
                  size="lg" 
                  onClick={handleContinue}
                  // TODO: after agent integration, uncomment the following line of code (415) to unlock the user interface and let the user start their planning and remove the next line (416)
                  // disabled={!selectedDestination}
                  disabled={true}
                >
                  {t('destination.createMyItinerary')}
                </Button>
              </>
            )}
          </Paper>
        </Container>
      </Authenticator>
    </main>
  );
}

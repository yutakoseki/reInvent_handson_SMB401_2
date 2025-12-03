'use client';

import { useState, useEffect } from 'react';
import { generateClient } from 'aws-amplify/api';
import { 
  Paper,
  Title,
  Text,
  Group,
  Badge,
  Stack,
  Skeleton,
  Alert,
  Button,
  ThemeIcon,
  useMantineTheme,
  Grid,
  Card,
  ActionIcon,
  Modal,
  TextInput,
  NumberInput,
  Select,
  Textarea,
  Divider
} from '@mantine/core';
import { 
  IconAlertCircle, 
  IconPlane, 
  IconCalendarEvent, 
  IconCoin, 
  IconUsers, 
  IconCategory,
  IconClock,
  IconPencil,
  IconCheck,
} from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { Schema } from '@/amplify/data/resource';
import { useLanguage } from '@/contexts/LanguageContext';

interface EditableTravelPreferencesProps {
  userId: string;
}

// TODO: translation in italian as well
// Travel type options with icons and descriptions
const travelTypes = [
  { value: 'ADVENTUROUS', label: 'Adventurous', description: 'Hiking, extreme sports, and outdoor activities' },
  { value: 'CULTURAL', label: 'Cultural', description: 'Museums, historical sites, and local experiences' },
  { value: 'LUXURY', label: 'Luxury', description: 'High-end accommodations and fine dining' },
  { value: 'RELAXATION', label: 'Relaxation', description: 'Beaches, spas, and peaceful retreats' },
  { value: 'FOODIE', label: 'Foodie', description: 'Culinary experiences and food tours' },
];

type CompanyType = 'ALONE' | 'COUPLE' | 'SMALL_GROUP' | 'LARGE_GROUP'

// Helper function to get icon and color for travel type
const getTravelTypeInfo = (type: string) => {
  const types: Record<string, { icon: JSX.Element, color: string, description: string }> = {
    'ADVENTUROUS': { 
      icon: <IconPlane size="1.2rem" />, 
      color: 'orange', 
      description: 'Hiking, extreme sports, and outdoor activities'
    },
    'CULTURAL': { 
      icon: <IconCategory size="1.2rem" />, 
      color: 'indigo', 
      description: 'Museums, historical sites, and local experiences'
    },
    'LUXURY': { 
      icon: <IconCoin size="1.2rem" />, 
      color: 'yellow', 
      description: 'High-end accommodations and fine dining'
    },
    'RELAXATION': { 
      icon: <IconClock size="1.2rem" />, 
      color: 'teal', 
      description: 'Beaches, spas, and peaceful retreats'
    },
    'FOODIE': { 
      icon: <IconCategory size="1.2rem" />, 
      color: 'red', 
      description: 'Culinary experiences and food tours'
    },
    'default': { 
      icon: <IconPlane size="1.2rem" />, 
      color: 'blue', 
      description: 'General travel preferences'
    }
  };
  
  return types[type] || types.default;
};

export default function EditableTravelPreferences({ userId }: EditableTravelPreferencesProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Company options with translations
  const companyOptions = [
    { value: 'ALONE', label: t('preferences.soloTraveler') },
    { value: 'COUPLE', label: t('preferences.coupleTravel') },
    { value: 'SMALL_GROUP', label: t('preferences.smallGroup') },
    { value: 'LARGE_GROUP', label: t('preferences.largeGroup') },
  ];
  const getLabelForCompanyOption = (value: string) => ({
    value,
    label: companyOptions.find(option => option.value === value)?.label || value
  })

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [preferences, setPreferences] = useState<any>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editField, setEditField] = useState<string | null>(null);
  const theme = useMantineTheme();
  
  const client = generateClient<Schema>({
    authMode: 'userPool',
  });

  const form = useForm({
    initialValues: {
      age: 30,
      type: '',
      duration: 14,
      budget: 2000,
      company: '',
      months: '',
      preferences: '',
    },
    validate: {
      age: (value) => (value < 18 || value > 100 ? 'Age must be between 18 and 100' : null),
      duration: (value) => (value < 1 ? 'Duration must be at least 1 day' : null),
      budget: (value) => (value < 0 ? t('preferences.budgetCannotBeNegative') : null),
    },
    transformValues: (values) => ({
      ...values,
      // Ensure duration is always a number
      duration: typeof values.duration === 'number' ? values.duration : 14,
      // Ensure budget is always a number
      budget: typeof values.budget === 'number' ? values.budget : 2000,
      // Ensure age is always a number
      age: typeof values.age === 'number' ? values.age : 30,
    }),
  });

  useEffect(() => {
    if (userId) {
      loadPreferences();
    }
  }, [userId]);

  const loadPreferences = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Query for existing preferences
      const result = await client.models.TravelPreferences.list({
        filter: {
          userId: {
            eq: userId
          }
        }
      })
      
      const userPrefs = result?.data?.[0] || {};
      setPreferences(userPrefs);

      console.log(userId)
      console.log("userPrefs")
      console.log(userPrefs)
      
      // Set form values
      form.setValues({
        age: typeof userPrefs.age === 'number' ? userPrefs.age : 30,
        type: userPrefs.type || '',
        duration: typeof userPrefs.duration === 'number' ? userPrefs.duration : 14,
        budget: typeof userPrefs.budget === 'number' ? userPrefs.budget : 2000,
        company: userPrefs.company || 'couple',
        months: userPrefs.months || '',
        preferences: userPrefs.preferences || '',
      });
    } catch (error) {
      console.error('Error loading travel preferences:', error);
      setError('Failed to load travel preferences.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (values: typeof form.values) => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');


    console.log("preferences")
    console.log(preferences)
    console.log(values.company)
      
      if (preferences && preferences.id) {
        console.log("updating preferences")
        // Update existing preferences
        await client.models.TravelPreferences.update({
          id: preferences.id,
          userId,
          age: values.age,
          type: values.type,
          duration: values.duration,
          budget: values.budget,
          company: values.company as CompanyType,
          months: values.months,
          preferences: values.preferences,
        });
      } else {
        console.log("creating preferences")
        // Create new preferences
        await client.models.TravelPreferences.create({
          userId,
          age: values.age,
          type: values.type,
          duration: values.duration,
          budget: values.budget,
          company: values.company as CompanyType,
          months: values.months,
          preferences: values.preferences,
        });
      }
      
      setSuccess('Travel preferences saved successfully!');
      loadPreferences(); // Reload to get the latest data
      setEditModalOpen(false);
    } catch (error) {
      console.error('Error saving travel preferences:', error);
      setError('Failed to save your travel preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (field: string = 'all') => {
    setEditField(field);
    setEditModalOpen(true);
  };

  if (loading) {
    return (
      <Paper shadow="xs" p="md" withBorder radius="md">
        <Skeleton height={30} mb="md" />
        <Grid>
          <Grid.Col span={6}>
            <Skeleton height={60} mb="sm" />
          </Grid.Col>
          <Grid.Col span={6}>
            <Skeleton height={60} mb="sm" />
          </Grid.Col>
        </Grid>
        <Skeleton height={40} />
      </Paper>
    );
  }

  if (error && !preferences) {
    return (
      <Alert 
        icon={<IconAlertCircle size="1rem" />} 
        title="Error" 
        color="red"
      >
        {error}
      </Alert>
    );
  }

  // Get type info
  const typeInfo = getTravelTypeInfo(preferences?.type || 'default');

  // Render edit modal
  const renderEditModal = () => {
    const isAllFields = editField === 'all';
    
    return (
      <Modal
        opened={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={
          <Title order={4}>
            {isAllFields ? 'Edit Travel Preferences' : `Edit ${editField}`}
          </Title>
        }
        size="lg"
      >
        {error && (
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            title="Error" 
            color="red" 
            mb="md"
          >
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert 
            icon={<IconCheck size="1rem" />} 
            title="Success" 
            color="green" 
            mb="md"
          >
            {success}
          </Alert>
        )}
        
        <form onSubmit={form.onSubmit(handleSave)}>
          <Stack>
            {(isAllFields || editField === 'age') && (
              <NumberInput
                label="Age"
                placeholder="Your age"
                min={18}
                max={100}
                {...form.getInputProps('age')}
              />
            )}
            
            {(isAllFields || editField === 'type') && (
              <Select
                label="Travel Type"
                placeholder="Select your preferred travel style"
                data={travelTypes.map(type => ({
                  value: type.value,
                  label: type.label,
                  description: type.description,
                }))}
                description="Your primary travel interest"
                {...form.getInputProps('type')}
              />
            )}
            
            {isAllFields && <Divider label="Trip Details" labelPosition="center" />}
            
            {(isAllFields || editField === 'duration') && (
              <NumberInput
                label="Typical Trip Duration (days)"
                description="How long do you typically travel?"
                placeholder="14"
                min={1}
                max={30}
                {...form.getInputProps('duration')}
              />
            )}
            
            {(isAllFields || editField === 'budget') && (
              <NumberInput
                label={t('preferences.budgetPerPerson')}
                description={t('preferences.approximateBudgetUSD')}
                placeholder="2000"
                min={0}
                step={100}
                leftSection="$"
                {...form.getInputProps('budget')}
              />
            )}
            
            {(isAllFields || editField === 'company') && (
              <Select
                label="Travel Company"
                placeholder="Who do you usually travel with?"
                data={companyOptions}
                {...form.getInputProps('company')}
              />
            )}
            
            {(isAllFields || editField === 'months') && (
              <TextInput
                label="Preferred Travel Months"
                placeholder="e.g., June, July, August"
                description="Comma-separated list of months you prefer to travel"
                {...form.getInputProps('months')}
              />
            )}
            
            {(isAllFields || editField === 'preferences') && (
              <Textarea
                label="Additional Preferences"
                placeholder="Tell us more about what you look for in a trip"
                minRows={3}
                {...form.getInputProps('preferences')}
              />
            )}
            
            <Group mt="md">
              <Button 
                variant="outline" 
                onClick={() => setEditModalOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                loading={saving}
              >
                Save Changes
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    );
  };

  // If no preferences exist yet, show a prompt to create them
  if (!preferences || !preferences.id) {
    return (
      <Paper shadow="xs" p="md" withBorder radius="md">
        <Group py="md">
          <ThemeIcon size="xl" radius="xl" color="blue">
            <IconPlane size="1.5rem" />
          </ThemeIcon>
          <Text size="lg">
            Update Your Travel Preferences
          </Text>
          <Text color="dimmed" size="sm">
            Tell us about your travel style to get personalized recommendations
          </Text>
          <Button 
            onClick={() => openEditModal('all')}
            leftSection={<IconPencil size="1rem" />}
            mt="md"
          >
            Set Preferences
          </Button>
        </Group>
        {renderEditModal()}
      </Paper>
    );
  }

  // Full view with edit capabilities
  return (
    <Paper shadow="xs" p="md" withBorder radius="md" pos="relative">
      {/* Edit button in top left corner */}
      <ActionIcon 
        color="blue" 
        variant="light" 
        radius="xl"
        size="lg"
        style={{ 
          position: 'absolute', 
          top: '10px', 
          left: '10px',
          zIndex: 2
        }}
        onClick={() => openEditModal('all')}
      >
        <IconPencil size="1.2rem" />
      </ActionIcon>
      
      {success && (
        <Alert 
          icon={<IconCheck size="1rem" />} 
          title="Success" 
          color="green" 
          mb="md"
          withCloseButton
          onClose={() => setSuccess('')}
        >
          {success}
        </Alert>
      )}
      
      <Group mb="md" mt="md" ml="40px">
        <Title order={3} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <IconPlane size="1.5rem" color={theme.colors.blue[6]} />
          Travel Profile
        </Title>
        
        <Badge color={typeInfo.color} size="lg">
          {preferences.type || 'General Traveler'}
        </Badge>
      </Group>
      
      <Grid gutter="md">
        <Grid.Col span={6}>
          <Card shadow="xs" p="sm" radius="md" withBorder pos="relative">
            <ActionIcon 
              color="gray" 
              variant="subtle" 
              radius="xl"
              size="sm"
              style={{ 
                position: 'absolute', 
                top: '8px', 
                right: '8px',
              }}
              onClick={() => openEditModal('company')}
            >
              <IconPencil size="0.8rem" />
            </ActionIcon>
            <Group>
              <ThemeIcon color="blue" size="lg" radius="md">
                <IconUsers size="1.2rem" />
              </ThemeIcon>
              <div>
                <Text >{t('preferences.travelGroup')}</Text>
                <Text size="sm" color="dimmed">{getLabelForCompanyOption(preferences.company).label || 'Not specified'}</Text>
              </div>
            </Group>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={6}>
          <Card shadow="xs" p="sm" radius="md" withBorder pos="relative">
            <ActionIcon 
              color="gray" 
              variant="subtle" 
              radius="xl"
              size="sm"
              style={{ 
                position: 'absolute', 
                top: '8px', 
                right: '8px',
              }}
              onClick={() => openEditModal('duration')}
            >
              <IconPencil size="0.8rem" />
            </ActionIcon>
            <Group>
              <ThemeIcon color="green" size="lg" radius="md">
                <IconClock size="1.2rem" />
              </ThemeIcon>
              <div>
                <Text >{t('preferences.typicalDuration')}</Text>
                <Text size="sm" color="dimmed">{preferences.duration || 0} days</Text>
              </div>
            </Group>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={6}>
          <Card shadow="xs" p="sm" radius="md" withBorder pos="relative">
            <ActionIcon 
              color="gray" 
              variant="subtle" 
              radius="xl"
              size="sm"
              style={{ 
                position: 'absolute', 
                top: '8px', 
                right: '8px',
              }}
              onClick={() => openEditModal('budget')}
            >
              <IconPencil size="0.8rem" />
            </ActionIcon>
            <Group >
              <ThemeIcon color="yellow" size="lg" radius="md">
                <IconCoin size="1.2rem" />
              </ThemeIcon>
              <div>
                <Text >{t('preferences.budgetPerPerson')}</Text>
                <Text size="sm" color="dimmed">${preferences.budget || 0}</Text>
              </div>
            </Group>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={6}>
          <Card shadow="xs" p="sm" radius="md" withBorder pos="relative">
            <ActionIcon 
              color="gray" 
              variant="subtle" 
              radius="xl"
              size="sm"
              style={{ 
                position: 'absolute', 
                top: '8px', 
                right: '8px',
              }}
              onClick={() => openEditModal('months')}
            >
              <IconPencil size="0.8rem" />
            </ActionIcon>
            <Group >
              <ThemeIcon color="grape" size="lg" radius="md">
                <IconCalendarEvent size="1.2rem" />
              </ThemeIcon>
              <div>
                <Text >{t('preferences.preferredMonths')}</Text>
                <Text size="sm" color="dimmed" style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {preferences.months || 'No preference'}
                </Text>
              </div>
            </Group>
          </Card>
        </Grid.Col>
      </Grid>
      
      <Card shadow="xs" p="sm" radius="md" withBorder mt="md" pos="relative">
        <ActionIcon 
          color="gray" 
          variant="subtle" 
          radius="xl"
          size="sm"
          style={{ 
            position: 'absolute', 
            top: '8px', 
            right: '8px',
          }}
          onClick={() => openEditModal('preferences')}
        >
          <IconPencil size="0.8rem" />
        </ActionIcon>
        <Text mb="xs">{t('preferences.additionalPreferences')}</Text>
        <Text size="sm" color="dimmed">{preferences.preferences || 'No additional preferences specified'}</Text>
      </Card>
      
      {renderEditModal()}
    </Paper>
  );
}

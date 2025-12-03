'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export enum languageOptions {
  'EN' = 'en',
  'IT' = 'it'
}

type Language = languageOptions.EN | languageOptions.IT;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation dictionaries
const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.profile': 'Profile',
    'nav.travel': 'Travel',
    'nav.signOut': 'Sign Out',
    'nav.language': 'Language',

    // Home Page
    'home.socialPosts': 'Social Posts',
    'home.countryStats': 'Country Statistics',
    'home.latestPosts': 'Latest Posts',
    'home.noPosts': 'No posts found',
    'home.noPostsDesc': 'There are no posts from your travel network yet. Try refreshing or check your connections.',
    'home.refreshFeed': 'Refresh Feed',
    'home.loadingError': 'Loading Error',
    'home.retry': 'Retry',
    'home.setUsername': 'Set Username',
    'home.errorSetUsername': 'Please set your social username in your profile',
    'home.plannedTrips': 'Planned Trips',
    'home.discoverFeatures': 'Discover the features that make your travel experience unique',
    'home.joinThousands': 'Join thousands of travelers who have already discovered the world with us',
    'home.chooseDestination': 'Choose Destination',
    'home.reviews': 'Reviews',
    'home.destinations': 'Destinations',
    'home.activeUsers': 'Active Users',
    'home.readyToTravel': 'Ready for your next adventure?',
    'home.exploreDashboard': 'Explore Dashboard',

    // Profile Page
    'profile.title': 'Profile',
    'profile.personalInfo': 'Personal Information',
    'profile.travelPreferences': 'Travel Preferences',
    'profile.socialSettings': 'Social Settings',
    'profile.insertUsername': 'Enter your social username to retrieve posts from the accounts you follow',
    'profile.insertUsernamePH': 'Your social username',
    'profile.firstName': 'First Name',
    'profile.lastName': 'Last Name',
    'profile.email': 'Email',
    'profile.socialUsername': 'Social Username',
    'profile.preferredDestinations': 'Preferred Destinations',
    'profile.travelStyle': 'Travel Style',
    'profile.budget': 'Budget',
    'profile.save': 'Save Changes',
    'profile.saving': 'Saving...',
    'profile.saved': 'Profile saved successfully!',
    'profile.error': 'Error saving profile',

    // Travel Planning
    'travel.title': 'Travel Planning',
    'travel.startPlanning': 'Start Planning',
    'travel.destinations': 'Destinations',
    'travel.planning': 'Planning',
    'travel.readyToGo': 'Ready to Go',
    'travel.itinerary': 'Itinerary',
    'travel.selectDestination': 'Select Destination',
    'travel.generatePlan': 'Generate Plan',
    'travel.viewCompleteItinerary': 'View Complete Itinerary',

    // Ready to Go Page
    'readyToGo.title': 'Ready to Go',
    'readyToGo.securitySuggestions': 'Security Suggestions',
    'readyToGo.backpackRecommendations': 'Backpack Recommendations',
    'readyToGo.viewCompleteItinerary': 'View Complete Itinerary',
    'readyToGo.completed': 'Elaboration completed!',

    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.retry': 'Retry',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.close': 'Close',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.continue': 'Continue',
    'common.finish': 'Finish',
    'common.clickToExpand': 'Click to expand',
    'common.clickToCollapse': 'Click to collapse',
    'common.noDataAvailable': 'No data available',

    // Post interactions
    'post.likes': 'likes',
    'post.comments': 'comments',
    'post.noCaption': 'No caption available',
    'post.location': 'Location',

    // Dates and times
    'date.today': 'Today',
    'date.yesterday': 'Yesterday',
    'date.daysAgo': 'days ago',
    'date.weeksAgo': 'weeks ago',
    'date.monthsAgo': 'months ago',

    // Landing Page
    'landing.title': 'Your Next Adventure Awaits',
    'landing.subtitle': 'Discover amazing destinations through your social network and create personalized travel plans',
    'landing.getStarted': 'Get Started',
    'landing.features.socialNetworks.title': 'Social Networks',
    'landing.features.socialNetworks.description': 'Connect your social accounts and discover where your friends travel',
    'landing.features.socialNetworks.stats': 'Real-time analysis',
    'landing.features.smartPlanning.title': 'Smart Planning',
    'landing.features.smartPlanning.description': 'AI-powered itineraries based on your preferences and social insights',
    'landing.features.smartPlanning.stats': 'Personalized recommendations',
    'landing.features.travelInsights.title': 'Travel Insights',
    'landing.features.travelInsights.description': 'Analyze travel trends and discover popular destinations',
    'landing.features.travelInsights.stats': 'Data-driven decisions',
    'landing.howItWorks': 'How It Works',
    'landing.step1.title': 'Connect',
    'landing.step1.description': 'Link your social media accounts',
    'landing.step2.title': 'Discover',
    'landing.step2.description': 'Explore destinations from your network',
    'landing.step3.title': 'Plan',
    'landing.step3.description': 'Create your perfect itinerary',
    'landing.step4.title': 'Travel',
    'landing.step4.description': 'Enjoy your personalized adventure',
    'landing.testimonials': 'What Our Users Say',
    'landing.testimonial1.text': 'Amazing app! I discovered so many hidden gems through my friends\' travels.',
    'landing.testimonial1.author': 'Sarah M.',
    'landing.testimonial2.text': 'The AI recommendations were spot on. Best travel planning experience ever!',
    'landing.testimonial2.author': 'Marco R.',
    'landing.testimonial3.text': 'Love how it combines social insights with smart planning. Highly recommended!',
    'landing.testimonial3.author': 'Emma L.',
    'landing.readyToStart': 'Ready to Start Your Journey?',
    'landing.joinThousands': 'Join thousands of travelers who have discovered their perfect destinations',
    'landing.startPlanning': 'Start Planning Now',

    // Statistics Page
    'stats.title': 'Travel Network Analysis',
    'stats.subtitle': 'Discover where your social network travels',
    'stats.noStats': 'No statistics available for your network yet.',
    'stats.dataUpdated': 'Data Updated',
    'stats.statsUpdatedRealTime': 'Statistics have been updated in real time',
    'stats.dataLoadedFor': 'Data loaded for {count} destinations',
    'stats.cannotLoadStats': 'Unable to load statistics. Please try again later.',
    'stats.totalPosts': 'Total Posts',
    'stats.totalLikes': 'Total Likes',
    'stats.avgLikesPerPost': 'Avg Likes/Post',
    'stats.countriesVisited': 'Countries Visited',
    'stats.postDistribution': 'Post Distribution',
    'stats.likesDistribution': 'Likes Distribution',
    'stats.postDistributionByDestination': 'Post Distribution by Destination',
    'stats.postDistributionByDestinationDescription': 'Visualize how contents are distributed across different destinations',
    'stats.postDistributionDashboardDescription': 'The top 6 destinations with the highest number of contents are shown',
    'stats.comparePostsLikes': 'Compare the number of likes and posts for each destination',
    'stats.comparisonDescription': 'Comparison between number of posts and likes for the top 8 destinations',
    'stats.detailedStatistics': 'Detailed Statistics',
    'stats.posts': 'posts',
    'stats.likes': 'likes',
    'stats.post': 'post',
    'stats.like': 'like',
    'stats.avg': 'avg',
    'stats.postsTooltip': 'Number of posts published',
    'stats.likesTooltip': 'Number of likes received',
    'stats.avgTooltip': 'Average likes per post',
    'stats.appreciationsOnFriendsPosts': 'Appreciations on your friends\' travel posts',
    'stats.friendsPosts': 'Contents shared about travels aound the world',
    'stats.avgEngagement': 'Average engagement',
    'stats.destinations': 'Destinations',
    'stats.popularity': 'Popularity',
    'topDestinations': 'Top 5 Destinations',

    // Profile Page Additional
    'profile.loadingProfile': 'Loading profile...',
    'profile.profileUpdatedSuccess': 'Profile updated successfully!',
    'profile.cannotUpdateProfile': 'Unable to update profile. Please try again later.',
    'profile.contactSupportEmail': 'Contact support to change your email',
    'profile.fullName': 'Full Name',
    'profile.yourFullName': 'Your full name',
    'profile.updateProfile': 'Update Profile',
    'profile.customizePreferences': 'Customize your preferences to receive tailored advice',

    // Travel Page
    'travel.planNextAdventure': 'Plan your next adventure',
    'travel.helloUser': 'Hello {username}! We\'ve already gotten to know you a bit and have gathered your travel preferences here.',
    'travel.allowSuggestions': 'Let us suggest some destinations and create a personalized travel itinerary for you.',
    'travel.yourTravelPreferences': 'Your travel preferences',
    'travel.popularWithFriends': 'This destination is popular among your friends.',
    'travel.addNotesForTrip': 'Want to add some notes for your next trip?',
    'travel.tellUsMore': 'Tell us more about what you\'re looking for in your next trip...',
    'travel.getTravelSuggestions': 'Get suggestions for your next trip',
    'travel.popularDestinations': 'Popular destinations in your network',
    'travel.nostats': 'No social statistics available yet. Connect your social account to see popular destinations among your friends.',

    // Travel Preferences
    'preferences.soloTraveler': 'Solo traveler',
    'preferences.coupleTravel': 'Couple travel',
    'preferences.smallGroup': 'Small group (3-5 people)',
    'preferences.largeGroup': 'Large group (6+ people)',
    'preferences.travelGroup': 'Travel group',
    'preferences.typicalDuration': 'Typical duration',
    'preferences.budgetPerPerson': 'Budget per person',
    'preferences.preferredMonths': 'Preferred months',
    'preferences.additionalPreferences': 'Additional preferences',
    'preferences.budgetCannotBeNegative': 'Budget cannot be negative',
    'preferences.approximateBudgetUSD': 'Approximate budget in USD',

    // Planning and Completion
    'planning.travelPlanReady': 'Your Travel Plan is Ready!',
    'planning.createdPersonalizedItinerary': 'We\'ve created a personalized itinerary for your trip to {destinationName}.',
    'planning.discoverPersonalizedPlan': 'Discover your personalized travel plan below.',

    // Social Stats
    'stats.connectionError': '⚠️ Connection Error',
    'stats.loadingCompleted': '✅ Loading Completed',
    'stats.error': '❌ Error',
    'stats.refresh': 'Refresh',
    'stats.startFollowing': 'Start following some travel accounts!',
    'stats.topDestination': 'Top Destination',
    'stats.topDestinations': 'Top 3 destinations',
    'stats.engagementByDestination': 'Engagement by Destination',

    // Itinerary Result
    'itinerary.yourItinerary': 'Your Itinerary',
    'itinerary.downloadItinerary': 'Download Itinerary',
    'itinerary.shareItinerary': 'Share Itinerary',
    'itinerary.activities': 'Activities',
    'itinerary.generatedAutomatically': 'This itinerary was generated automatically based on your preferences and available information.',
    'itinerary.continuePlanning': 'Continue with planning',
    'itinerary.securityInfo': 'Security Information',

    // Profile Page
    'profile.updatePersonalData': 'Update your personal data and social settings',
    'profile.success': 'Success',
    'profile.usernameCannotBeModified': 'Your login username cannot be modified',
    'profile.editableInformation': 'Editable Information',
    'profile.info': 'Account Information',
    'profile.accountDetails': 'Account Details',
    'profile.systemInfo': 'Sistem Information',

    // Destination Page
    'destination.chooseDreamDestination': 'Choose your dream destination',
    'destination.basedOnPreferences': 'Based on your preferences and inspired by your network\'s travel habits, we have selected these destinations just for you.',
    'destination.uniqueExperience': 'Each offers a unique experience - take your time to explore and choose the one that inspires you most.',
    'destination.selectYourDestination': 'Select your destination',
    'destination.createMyItinerary': 'Create my itinerary',
    'destination.pleaseSelectDestination': 'Please select a destination to continue.',
    'destination.myPreferences': 'Additionally, these are my preferences:',
    'destination.travelDuration': 'travel duration',
    'destination.age': 'age',
    'destination.nationality': 'nationality',
    'destination.travelType': 'travel type',
    'destination.budget': 'budget',
    'destination.companyType': 'company type',
    'destination.months': 'months',
    'destination.additionalNotes': 'And these are the additional notes: ',
    'destination.greeting': 'Hello',
    'destination.wouldLikeToGo': 'I would like to go to',
    'destination.choseBasedOn': 'I chose this destination based on this information',

    // Planning Page
    'planning.startPlanningProcess': 'Let\'s start the planning process for your trip',
    'planning.travelPlanCreation': 'Travel Plan Creation',
    'planning.realTimeUpdates': 'Real-Time Updates',
    'planning.planningFor': 'Planning trip to',
    'planning.creatingPersonalizedPlan': 'We are creating a personalized travel plan based on your preferences.',
    'planning.planningProgress': 'Planning Progress',
    'planning.planningUpdates': 'Planning Updates',
    'planning.howWeCreatePlan': 'Here\'s how we create your travel plan',
    'planning.preferencesAnalysis': 'Preferences Analysis',
    'planning.preferencesAnalysisDesc': 'We analyze your travel preferences, budget constraints, and activity interests to create a personalized plan.',
    'planning.accommodationSelection': 'Accommodation Selection',
    'planning.accommodationSelectionDesc': 'We find the best places to stay based on your preferences, budget, and location convenience.',
    'planning.attractionDiscovery': 'Attraction Discovery',
    'planning.attractionDiscoveryDesc': 'We identify attractions and activities that match your interests, including popular spots and hidden gems.',
    'planning.itineraryOptimization': 'Itinerary Optimization',
    'planning.itineraryOptimizationDesc': 'We create a balanced daily schedule that maximizes your experience while avoiding burnout.',

    // Subscription Manager Events
    'events.connectingToUpdates': 'Connecting to real-time updates',
    'events.connectedToUpdates': 'Connected to real-time updates',
    'events.planningTimeout': 'Something went wrong with the planning, our agents are really busy, try again.',
    'events.processingComplete': 'Processing complete!',

    // Planning Timeline
    'timeline.consulted': 'Consulted',
    'timeline.explored': 'Explored',
    'timeline.clickToOpen': 'Click to open in a new tab',
    'timeline.otherLinks': 'Other {count} links:',
    'timeline.sources': 'Sources',
    'timeline.sitesExplored': 'Sites Explored',
    'timeline.initializingProcess': 'Initializing planning process...',

    // Ready to Go Page
    'readyToGo.planningUpdates': 'Travel Preparation Updates',
    'readyToGo.preparationInProgress': 'Travel preparation in progress',
    'readyToGo.travelPreparation': 'Travel Preparation',
    'readyToGo.connectionInProgress': 'Connection in Progress...',
    'readyToGo.allReadyForTrip': 'All ready for your trip!',
    'readyToGo.security': 'Security',
    'readyToGo.backpack': 'Backpack',

    // Itinerary Page
    'itinerary.title': 'Your Travel Plan',
    'itinerary.generatedOn': 'Complete plan generated on',
    'itinerary.download': 'Download',
    'itinerary.share': 'Share',
    'itinerary.videoTrailer': 'Video Trailer',
    'itinerary.interactiveMapTitle': 'Interactive Map',
    'itinerary.completeItinerary': 'Complete Itinerary',
    'itinerary.securitySuggestions': 'Security Suggestions',
    'itinerary.whatToBring': 'What to Bring',
    'itinerary.destinationNews': 'Destination News',
    'itinerary.videoPreview': 'Preview of your trip',
    'itinerary.mapPreview': 'Explore your destinations',
    'itinerary.loadingVideo': 'Loading video in progress...',
    'itinerary.videoError': 'Error loading video',
    'itinerary.videoNotAvailable': 'Video not available',
    'itinerary.loadVideo': 'Load Video',
    'itinerary.mapComingSoon': 'Interactive map (Coming Soon)',
    'itinerary.inDevelopment': 'In Development',
    'itinerary.noContent': 'No content available for this section',
    'itinerary.displayedAbove': 'Displayed in the main section above',
    'itinerary.clickToView': 'Click to view complete content',
    'itinerary.clickToViewVideo': 'Click to view the video trailer',
    'itinerary.clickToViewMap': 'Click to view the map',
    'itinerary.visualized': 'Visualized in the principal section above',
    'itinerary.close': 'Close',
    'itinerary.active': 'Active',
    'itinerary.detailedView': 'Detailed view',
    'itinerary.openInNewTab': 'Open in New Tab',
    'itinerary.reloadVideo': 'Reload Video',
    'itinerary.comingSoon': 'Coming Soon',
    'itinerary.noPlanFound': 'No travel plan found',
    'itinerary.completePlanningFirst': 'Complete the planning process first to view results here.',
    'itinerary.startPlanning': 'Start Planning',
    'itinerary.videoLoadingError': 'Error loading video: {error}',
    'itinerary.videoLoadingErrorGeneric': '⚠️ Error loading video',
    'itinerary.videoLoading': '⏳ Loading video...',
    'itinerary.videoTrailerContent': 'Video trailer of your trip',
    'itinerary.mapContent': 'Map of the main destinations in your trip',
    'itinerary.clickToViewContent': 'Click to view full content',
    'itinerary.videoReadyForViewing': '🎬 Video trailer ready for viewing',
    'itinerary.videoTrailerTitle': 'Video Trailer',
    'itinerary.connectionToS3': 'Connecting to S3 in progress',
    'itinerary.retry': 'Retry',
    'itinerary.videoNotLoadedYet': 'The video trailer has not been loaded yet or is not accessible.',
    'itinerary.browserNotSupported': 'Your browser does not support the video tag.',
    'itinerary.downloadInterrupted': 'MEDIA_ERR_ABORTED - Download interrupted',
    'itinerary.networkError': 'MEDIA_ERR_NETWORK - Network error',
    'itinerary.decodeError': 'MEDIA_ERR_DECODE - Decode error',
    'itinerary.formatNotSupported': 'MEDIA_ERR_SRC_NOT_SUPPORTED - Format not supported',
    'itinerary.unknownError': 'Unknown error (code: {code})',
    'itinerary.noSuggestionAvailable': 'No suggestions available',
    'itinerary.noRecommendationAvailable': 'No recommendations available',
    'itinerary.noNewsAvailable': 'No news available',
    'itinerary.travelPlanFilename': 'travel-plan',
    'itinerary.checkMyTravelPlan': 'Check out my travel plan!',
    'itinerary.noContentAvailable': 'No content available for this section',
    'itinerary.interactiveMap': '🗺️ Interactive map with your itinerary and points of interest',
    'itinerary.travelPlan': 'Travel Plan',
    'itinerary.itinerary': 'Itinerary',
    'itinerary.noItineraryAvailable': 'No itinerary available',
    'itinerary.myTravelPlan': 'My Travel Plan',

  },
  it: {
    // Navigation
    'nav.home': 'Home',
    'nav.profile': 'Profilo',
    'nav.travel': 'Viaggi',
    'nav.signOut': 'Esci',
    'nav.language': 'Lingua',

    // Home Page
    'home.socialPosts': 'Post Social',
    'home.countryStats': 'Statistiche Paesi',
    'home.latestPosts': 'Ultimi Post',
    'home.noPosts': 'Nessun post trovato',
    'home.noPostsDesc': 'Non ci sono ancora post dal tuo network di viaggio. Prova ad aggiornare o controlla le tue connessioni.',
    'home.refreshFeed': 'Aggiorna Feed',
    'home.loadingError': 'Errore nel caricamento',
    'home.retry': 'Riprova',
    'home.setUsername': 'Imposta Username',
    'home.errorSetUsername': 'Imposta il tuo username social nel profilo',
    'home.plannedTrips': 'Viaggi Pianificati',
    'home.discoverFeatures': 'Scopri le funzionalità che rendono unica la tua esperienza di viaggio',
    'home.joinThousands': 'Unisciti a migliaia di viaggiatori che hanno già scoperto il mondo con noi',
    'home.chooseDestination': 'Scegli Destinazione',
    'home.reviews': 'Recensioni',
    'home.destinations': 'Destinazioni',
    'home.activeUsers': 'Utenti Attivi',
    'home.readyToTravel': 'Pronto per la Tua Prossima Avventura?',
    'home.exploreDashboard': 'Esplora Dashboard',

    // Profile Page
    'profile.title': 'Profilo',
    'profile.personalInfo': 'Informazioni Personali',
    'profile.travelPreferences': 'Preferenze di Viaggio',
    'profile.socialSettings': 'Impostazioni Social',
    'profile.insertUsername': 'Inserisci il tuo username social per recuperare i post dagli account che segui',
    'profile.insertUsernamePH': 'Il tuo username sui social media',
    'profile.firstName': 'Nome',
    'profile.lastName': 'Cognome',
    'profile.email': 'Email',
    'profile.socialUsername': 'Username Social',
    'profile.preferredDestinations': 'Destinazioni Preferite',
    'profile.travelStyle': 'Stile di Viaggio',
    'profile.budget': 'Budget',
    'profile.save': 'Salva Modifiche',
    'profile.saving': 'Salvataggio...',
    'profile.saved': 'Profilo salvato con successo!',
    'profile.error': 'Errore nel salvare il profilo',

    // Travel Planning
    'travel.title': 'Pianificazione Viaggio',
    'travel.startPlanning': 'Inizia Pianificazione',
    'travel.destinations': 'Destinazioni',
    'travel.planning': 'Pianificazione',
    'travel.readyToGo': 'Pronto per Partire',
    'travel.itinerary': 'Itinerario',
    'travel.selectDestination': 'Seleziona Destinazione',
    'travel.generatePlan': 'Genera Piano',
    'travel.viewCompleteItinerary': 'Visualizza Itinerario Completo',

    // Ready to Go Page
    'readyToGo.title': 'Pronto per Partire',
    'readyToGo.securitySuggestions': 'Suggerimenti per la Sicurezza',
    'readyToGo.backpackRecommendations': 'Raccomandazioni Zaino',
    'readyToGo.viewCompleteItinerary': 'Visualizza Itinerario Completo',
    'readyToGo.completed': 'Elaborazione completata!',

    // Common
    'common.loading': 'Caricamento...',
    'common.error': 'Errore',
    'common.retry': 'Riprova',
    'common.save': 'Salva',
    'common.cancel': 'Annulla',
    'common.close': 'Chiudi',
    'common.next': 'Avanti',
    'common.previous': 'Indietro',
    'common.continue': 'Continua',
    'common.finish': 'Termina',
    'common.clickToExpand': 'Clicca per espandere',
    'common.clickToCollapse': 'Clicca per nascondere',
    'common.noDataAvailable': 'Nessun dato disponibile',

    // Post interactions
    'post.likes': 'mi piace',
    'post.comments': 'commenti',
    'post.noCaption': 'Nessuna didascalia disponibile',
    'post.location': 'Posizione',

    // Dates and times
    'date.today': 'Oggi',
    'date.yesterday': 'Ieri',
    'date.daysAgo': 'giorni fa',
    'date.weeksAgo': 'settimane fa',
    'date.monthsAgo': 'mesi fa',

    // Landing Page
    'landing.title': 'La Tua Prossima Avventura Ti Aspetta',
    'landing.subtitle': 'Scopri destinazioni incredibili attraverso la tua rete sociale e crea piani di viaggio personalizzati',
    'landing.getStarted': 'Inizia Ora',
    'landing.features.socialNetworks.title': 'Social Networks',
    'landing.features.socialNetworks.description': 'Connetti i tuoi account social e scopri dove viaggiano i tuoi amici',
    'landing.features.socialNetworks.stats': 'Analisi in tempo reale',
    'landing.features.smartPlanning.title': 'Pianificazione Intelligente',
    'landing.features.smartPlanning.description': 'Itinerari basati su AI secondo le tue preferenze e insights social',
    'landing.features.smartPlanning.stats': 'Raccomandazioni personalizzate',
    'landing.features.travelInsights.title': 'Insights di Viaggio',
    'landing.features.travelInsights.description': 'Analizza le tendenze di viaggio e scopri destinazioni popolari',
    'landing.features.travelInsights.stats': 'Decisioni basate sui dati',
    'landing.howItWorks': 'Come Funziona',
    'landing.step1.title': 'Connetti',
    'landing.step1.description': 'Collega i tuoi account social media',
    'landing.step2.title': 'Scopri',
    'landing.step2.description': 'Esplora destinazioni dalla tua rete',
    'landing.step3.title': 'Pianifica',
    'landing.step3.description': 'Crea il tuo itinerario perfetto',
    'landing.step4.title': 'Viaggia',
    'landing.step4.description': 'Goditi la tua avventura personalizzata',
    'landing.testimonials': 'Cosa Dicono i Nostri Utenti',
    'landing.testimonial1.text': 'App fantastica! Ho scoperto tanti posti nascosti attraverso i viaggi dei miei amici.',
    'landing.testimonial1.author': 'Sarah M.',
    'landing.testimonial2.text': 'Le raccomandazioni AI erano perfette. La migliore esperienza di pianificazione viaggio!',
    'landing.testimonial2.author': 'Marco R.',
    'landing.testimonial3.text': 'Adoro come combina insights social con pianificazione intelligente. Raccomandatissima!',
    'landing.testimonial3.author': 'Emma L.',
    'landing.readyToStart': 'Pronto per Iniziare il Tuo Viaggio?',
    'landing.joinThousands': 'Unisciti a migliaia di viaggiatori che hanno scoperto le loro destinazioni perfette',
    'landing.startPlanning': 'Inizia a Pianificare Ora',

    // Statistics Page
    'stats.title': 'Analisi del Network di Viaggio',
    'stats.subtitle': 'Scopri dove viaggia il tuo network social',
    'stats.noStats': 'Non ci sono ancora statistiche per il tuo network.',
    'stats.dataUpdated': 'Dati Aggiornati',
    'stats.statsUpdatedRealTime': 'Le statistiche sono state aggiornate in tempo reale',
    'stats.dataLoadedFor': 'Dati caricati per {count} destinazioni',
    'stats.cannotLoadStats': 'Impossibile caricare le statistiche. Riprova più tardi.',
    'stats.totalPosts': 'Post Totali',
    'stats.totalLikes': 'Like Totali',
    'stats.avgLikesPerPost': 'Media Like/Post',
    'stats.countriesVisited': 'Paesi visitati',
    'stats.postDistribution': 'Distribuzione Post',
    'stats.likesDistribution': 'Distribuzione Like',
    'stats.postDistributionByDestination': 'Distribuzione dei Post per Destinazione',
    'stats.postDistributionByDestinationDescription': 'Visualizza come sono distribuiti i contenuti tra le diverse destinazioni',
    'stats.postDistributionDashboardDescription': 'Mostrate le prime 6 destinazioni con più contenuti',
    'stats.comparePostsLikes': 'Confronta il numero di like e post per ogni destinazione',
    'stats.comparisonDescription': 'Confronto tra numero di post e like per le prime 8 destinazioni',
    'stats.detailedStatistics': 'Statistiche Dettagliate',
    'stats.posts': 'post',
    'stats.likes': 'like',
    'stats.post': 'post',
    'stats.like': 'like',
    'stats.avg': 'avg',
    'stats.postsTooltip': 'Numero di post pubblicati',
    'stats.likesTooltip': 'Numero di like ricevuti',
    'stats.avgTooltip': 'Media like per post',
    'stats.appreciationsOnFriendsPosts': 'Apprezzamenti sui post di viaggio dei tuoi amici',
    'stats.friendsPosts': 'Contenuti condivisi sui viaggi nel mondo',
    'stats.avgEngagement': 'Engagement medio',
    'stats.destinations': 'Destinazioni',
    'stats.popularity': 'Popolarità',
    'topDestinations': 'Top 5 Destinazioni',

    // Profile Page Additional
    'profile.loadingProfile': 'Caricamento profilo...',
    'profile.profileUpdatedSuccess': 'Profilo aggiornato con successo!',
    'profile.cannotUpdateProfile': 'Impossibile aggiornare il profilo. Riprova più tardi.',
    'profile.contactSupportEmail': 'Contatta il supporto per modificare la tua email',
    'profile.fullName': 'Nome Completo',
    'profile.yourFullName': 'Il tuo nome completo',
    'profile.updateProfile': 'Aggiorna Profilo',
    'profile.customizePreferences': 'Personalizza le tue preferenze per ricevere consigli su misura',

    // Travel Page
    'travel.planNextAdventure': 'Pianifica la tua prossima avventura',
    'travel.helloUser': 'Ciao {username}! Abbiamo già imparato a conoscerti un po\' e abbiamo raccolto qui le tue preferenze di viaggio.',
    'travel.allowSuggestions': 'Permettici di suggerirti alcune destinazioni e di creare un itinerario di viaggio personalizzato per te.',
    'travel.yourTravelPreferences': 'Le tue preferenze di viaggio',
    'travel.popularWithFriends': 'Questa destinazione è popolare tra i tuoi amici.',
    'travel.addNotesForTrip': 'Vuoi aggiungere qualche nota per il tuo prossimo viaggio?',
    'travel.tellUsMore': 'Raccontaci di più su cosa stai cercando per il tuo prossimo viaggio...',
    'travel.getTravelSuggestions': 'Ottieni i suggerimenti sul tuo prossimo viaggio',
    'travel.popularDestinations': 'Destinazioni popolari nel tuo network',
    'travel.nostats': 'Nessuna statistica social disponibile ancora. Collega il tuo account social per vedere le destinazioni popolari tra i tuoi amici.',

    // Travel Preferences
    'preferences.soloTraveler': 'Viaggiatore solitario',
    'preferences.coupleTravel': 'Viaggio di coppia',
    'preferences.smallGroup': 'Gruppo piccolo (3-5 persone)',
    'preferences.largeGroup': 'Gruppo grande (6+ persone)',
    'preferences.travelGroup': 'Gruppo di viaggio',
    'preferences.typicalDuration': 'Durata tipica',
    'preferences.budgetPerPerson': 'Budget per persona',
    'preferences.preferredMonths': 'Mesi preferiti',
    'preferences.additionalPreferences': 'Preferenze aggiuntive',
    'preferences.budgetCannotBeNegative': 'Il budget non può essere negativo',
    'preferences.approximateBudgetUSD': 'Budget approssimativo in USD',

    // Planning and Completion
    'planning.travelPlanReady': 'Il Tuo Piano di Viaggio è Pronto!',
    'planning.createdPersonalizedItinerary': 'Abbiamo creato un itinerario personalizzato per il tuo viaggio a {destinationName}.',
    'planning.discoverPersonalizedPlan': 'Scopri il tuo piano di viaggio personalizzato qui sotto.',

    // Itinerary Page
    'itinerary.title': 'Il Tuo Piano di Viaggio',
    'itinerary.generatedOn': 'Piano completo generato il',
    'itinerary.download': 'Scarica',
    'itinerary.share': 'Condividi',
    'itinerary.videoTrailer': 'Video Trailer',
    'itinerary.interactiveMapTitle': 'Mappa Interattiva',
    'itinerary.completeItinerary': 'Itinerario Completo',
    'itinerary.securitySuggestions': 'Suggerimenti per la Sicurezza',
    'itinerary.whatToBring': 'Cosa Portare',
    'itinerary.destinationNews': 'Le notizie sulla tua destinazione',
    'itinerary.videoPreview': 'Anteprima del tuo viaggio',
    'itinerary.mapPreview': 'Esplora le tue destinazioni',
    'itinerary.loadingVideo': 'Caricamento video in corso...',
    'itinerary.videoError': 'Errore nel caricamento del video',
    'itinerary.videoNotAvailable': 'Video non disponibile',
    'itinerary.loadVideo': 'Carica Video',
    'itinerary.mapComingSoon': 'Mappa interattiva (Coming Soon)',
    'itinerary.inDevelopment': 'In Sviluppo',
    'itinerary.noContent': 'Nessun contenuto disponibile per questa sezione',
    'itinerary.displayedAbove': 'Visualizzato nella sezione principale sopra',
    'itinerary.clickToView': 'Clicca per visualizzare il contenuto completo',
    'itinerary.clickToViewVideo': 'Clicca per visualizzare il video trailer',
    'itinerary.clickToViewMap': 'Clicca per visualizzare la mappa',
    'itinerary.visualized': 'Visualizzato nella sezione principale sopra',
    'itinerary.close': 'Chiudi',
    'itinerary.active': 'Attivo',
    'itinerary.detailedView': 'Visualizzazione dettagliata',
    'itinerary.openInNewTab': 'Apri in una nuova scheda',
    'itinerary.reloadVideo': 'Ricarica Video',
    'itinerary.comingSoon': 'Coming Soon',
    'itinerary.noPlanFound': 'Nessun piano di viaggio trovato',
    'itinerary.completePlanningFirst': 'Completa prima il processo di pianificazione per visualizzare i risultati qui.',
    'itinerary.startPlanning': 'Inizia Pianificazione',
    'itinerary.videoLoadingError': 'Errore nel caricamento del video: {error}',
    'itinerary.videoLoadingErrorGeneric': '⚠️ Errore nel caricamento del video',
    'itinerary.videoLoading': '⏳ Caricamento video in corso...',
    'itinerary.interactiveMap': '🗺️ Mappa interattiva con il tuo itinerario e punti di interesse',
    'itinerary.travelPlan': 'Piano di Viaggio',
    'itinerary.itinerary': 'Itinerario',
    'itinerary.noItineraryAvailable': 'Nessun itinerario disponibile',
    'itinerary.myTravelPlan': 'Il Mio Piano di Viaggio',
    'itinerary.yourItinerary': 'Il Tuo Itinerario',
    'itinerary.downloadItinerary': 'Scarica Itinerario',
    'itinerary.shareItinerary': 'Condividi Itinerario',
    'itinerary.activities': 'Attività',
    'itinerary.generatedAutomatically': 'Questo itinerario è stato generato automaticamente in base alle tue preferenze e alle informazioni disponibili.',
    'itinerary.continuePlanning': 'Continua con la pianificazione',
    'itinerary.securityInfo': 'Informazioni di Sicurezza',

    // Itinerary Page
    'itinerary.videoTrailerContent': 'il video trailer',
    'itinerary.mapContent': 'la mappa',
    'itinerary.clickToViewContent': 'Clicca per visualizzare il contenuto completo',
    'itinerary.videoReadyForViewing': '🎬 Video trailer pronto per la visualizzazione',
    'itinerary.videoTrailerTitle': 'Video Trailer',
    'itinerary.connectionToS3': 'Connessione a S3 in corso',
    'itinerary.retry': 'Riprova',
    'itinerary.videoNotLoadedYet': 'Il video trailer non è ancora stato caricato o non è accessibile.',
    'itinerary.browserNotSupported': 'Il tuo browser non supporta il tag video.',
    'itinerary.downloadInterrupted': 'MEDIA_ERR_ABORTED - Download interrotto',
    'itinerary.networkError': 'MEDIA_ERR_NETWORK - Errore di rete',
    'itinerary.decodeError': 'MEDIA_ERR_DECODE - Errore di decodifica',
    'itinerary.formatNotSupported': 'MEDIA_ERR_SRC_NOT_SUPPORTED - Formato non supportato',
    'itinerary.unknownError': 'Errore sconosciuto (codice: {code})',
    'itinerary.noSuggestionAvailable': 'Nessun suggerimento disponibile',
    'itinerary.noRecommendationAvailable': 'Nessuna raccomandazione disponibile',
    'itinerary.noNewsAvailable': 'Nessuna notizia disponibile',
    'itinerary.travelPlanFilename': 'piano-viaggio',
    'itinerary.checkMyTravelPlan': 'Guarda il mio piano di viaggio!',
    'itinerary.noContentAvailable': 'Nessun contenuto disponibile per questa sezione',

    // Social Stats
    'stats.connectionError': '⚠️ Errore di Connessione',
    'stats.loadingCompleted': '✅ Caricamento Completato',
    'stats.error': '❌ Errore',
    'stats.refresh': 'Aggiorna',
    'stats.startFollowing': 'Inizia a seguire alcuni account di viaggio!',
    'stats.topDestination': 'Destinazione Top',
    'stats.topDestinations': 'Top 3 destinazioni',
    'stats.engagementByDestination': 'Engagement per Destinazione',

    // Profile Page
    'profile.updatePersonalData': 'Aggiorna i tuoi dati personali e le impostazioni social',
    'profile.success': 'Successo',
    'profile.usernameCannotBeModified': 'Il tuo username di accesso non può essere modificato',
    'profile.editableInformation': 'Informazioni Modificabili',
    'profile.info': 'Informazioni Account',
    'profile.accountDetails': 'Dettagli Account',
    'profile.systemInfo': 'Informazioni di Sistema',

    // Destination Page
    'destination.chooseDreamDestination': 'Scegli la destinazione dei tuoi sogni',
    'destination.basedOnPreferences': 'In base alle tue preferenze e ispirandoci alle abitudini di viaggio della tua rete, abbiamo selezionato queste destinazioni solo per te.',
    'destination.uniqueExperience': 'Ognuna offre un\'esperienza unica - prenditi il tempo per esplorare e scegliere quella che ti ispira di più.',
    'destination.selectYourDestination': 'Seleziona la tua destinazione',
    'destination.createMyItinerary': 'Crea il mio itinerario',
    'destination.pleaseSelectDestination': 'Seleziona una destinazione per continuare.',
    'destination.myPreferences': 'Inoltre, queste sono le mie preferenze: ',
    'destination.travelDuration': 'durata del viaggio',
    'destination.age': 'età',
    'destination.nationality': 'nazionalità: Italia',
    'destination.travelType': 'tipo di viaggio',
    'destination.budget': 'budget',
    'destination.companyType': 'tipo di compagnia',
    'destination.months': 'mesi',
    'destination.additionalNotes': 'E queste sono le note aggiuntive',
    'destination.greeting': 'Ciao',
    'destination.wouldLikeToGo': 'mi piacerebbe andare in',
    'destination.choseBasedOn': 'Ho scelto questa meta basandomi su queste informazioni',

    // Planning Page
    'planning.startPlanningProcess': 'Iniziamo il processo di pianificazione del tuo viaggio',
    'planning.travelPlanCreation': 'Creazione del Piano di Viaggio',
    'planning.realTimeUpdates': 'Aggiornamenti in Tempo Reale',
    'planning.planningFor': 'Pianificazione del viaggio',
    'planning.creatingPersonalizedPlan': 'Stiamo creando un piano di viaggio personalizzato in base alle tue preferenze.',
    'planning.planningProgress': 'Progresso della Pianificazione',
    'planning.planningUpdates': 'Aggiornamenti sulla Pianificazione',
    'planning.howWeCreatePlan': 'Ecco come creiamo il tuo piano di viaggio',
    'planning.preferencesAnalysis': 'Analisi delle preferenze',
    'planning.preferencesAnalysisDesc': 'Analizziamo le tue preferenze di viaggio, i vincoli di budget e gli interessi per le attività per creare un piano personalizzato.',
    'planning.accommodationSelection': 'Selezione degli alloggi',
    'planning.accommodationSelectionDesc': 'Troviamo i migliori posti dove soggiornare in base alle tue preferenze, al budget e alla comodità della posizione.',
    'planning.attractionDiscovery': 'Scoperta delle attrazioni',
    'planning.attractionDiscoveryDesc': 'Identifichiamo attrazioni e attività che corrispondono ai tuoi interessi, inclusi luoghi popolari e gemme nascoste.',
    'planning.itineraryOptimization': 'Ottimizzazione dell\'itinerario',
    'planning.itineraryOptimizationDesc': 'Creiamo un programma giornaliero equilibrato che massimizza la tua esperienza evitando l\'esaurimento.',

    // Subscription Manager Events
    'events.connectingToUpdates': 'Collegamento agli aggiornamenti in tempo reale',
    'events.connectedToUpdates': 'Connesso agli aggiornamenti in real-time',
    'events.planningTimeout': 'Qualcosa è andato storto con la pianificazione, i nostri agenti sono molto occupati, riprova.',
    'events.processingComplete': 'Elaborazione completata!',

    // Planning Timeline
    'timeline.consulted': 'Consultato',
    'timeline.explored': 'Esplorato',
    'timeline.clickToOpen': 'Clicca per aprire in una nuova scheda',
    'timeline.otherLinks': 'Altri {count} link:',
    'timeline.sources': 'Fonti',
    'timeline.sitesExplored': 'Siti esplorati',
    'timeline.initializingProcess': 'Inizializzazione del processo di pianificazione...',

    // Ready to Go Page
    'readyToGo.planningUpdates': 'Aggiornamenti sulla Preparazione del viaggio',
    'readyToGo.preparationInProgress': 'Preparazione per il viaggio in corso',
    'readyToGo.travelPreparation': 'Preparazione al Viaggio',
    'readyToGo.connectionInProgress': 'Connessione in Corso...',
    'readyToGo.allReadyForTrip': 'Tutto pronto per il tuo viaggio!',
    'readyToGo.security': 'Sicurezza',
    'readyToGo.backpack': 'Zaino',

  }
} as any;

export const countryNameByLanguage = (countryName: string) => {
  const lowercase = String(countryName).toLowerCase().replace(" ", "")
  if (lowercase.includes('japan')) {
    return 'giappone';
  } else if (lowercase.includes('indonesia')) {
    return 'indonesia';
  } else if (lowercase.includes('mexico')) {
    return 'messico';
  } else if (lowercase.includes('newzealand')) {
    return 'nuovazelanda';
  } else if (lowercase.includes('portugal')) {
    return 'portogallo';
  } else if (lowercase.includes('vietnam')) {
    return 'vietnam';
  } else if (lowercase.includes('costarica')) {
    return 'costarica';
  } else if (lowercase.includes('norway')) {
    return 'norvegia';
  } else if (lowercase.includes('greece')) {
    return 'grecia';
  } else if (lowercase.includes('italy')) {
    return 'italia';
  } else {
    return lowercase;
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(languageOptions.EN); // Default to English

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'it')) {
      setLanguageState(savedLanguage);
    }
  }, []);

  // Save language to localStorage when it changes
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  // Translation function
  const t = (key: string): string => {
    return translations[language][key] as string || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

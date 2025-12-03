/**
 * Translation utility for Lambda functions
 * Provides localized messages for different languages
 */

export interface LambdaTranslations {
  processing: string;
  completed: string;
  completedSuccess: string;
  error: string;
  missingFields: string;
  serverConfigError: string;
  agentConfigError: string;
  invocationCompleted: string;
  internalError: string;
}

const translations: Record<string, LambdaTranslations> = {
  en: {
    processing: 'We are processing your request...',
    completed: 'Request has been processed',
    completedSuccess: 'Request has been processed successfully',
    error: 'An error occurred while processing your request',
    missingFields: 'Missing required fields: prompt and session-id',
    serverConfigError: 'Server configuration error: Missing AppSync endpoint',
    agentConfigError: 'Server configuration error: Missing Bedrock Agent configuration',
    invocationCompleted: 'Agent invocation completed successfully',
    internalError: 'Internal server error'
  },
  it: {
    processing: 'Stiamo processando la tua richiesta...',
    completed: 'La richiesta è stata processata',
    completedSuccess: 'La richiesta è stata processata con successo',
    error: 'Si è verificato un errore durante l\'elaborazione della richiesta',
    missingFields: 'Campi obbligatori mancanti: prompt e session-id',
    serverConfigError: 'Errore di configurazione del server: Endpoint AppSync mancante',
    agentConfigError: 'Errore di configurazione del server: Configurazione Bedrock Agent mancante',
    invocationCompleted: 'Invocazione dell\'agente completata con successo',
    internalError: 'Errore interno del server'
  }
};

/**
 * Gets translations for a specific language
 * @param language Language code ('en' or 'it')
 * @returns Translation object for the specified language
 */
export function getTranslations(language: string = 'en'): LambdaTranslations {
  const lang = language.toLowerCase();
  return translations[lang] || translations['en']; // Default to English if language not found
}

/**
 * Detects language from the request event
 * Checks for language in headers, query parameters, or body
 * @param event Lambda event object
 * @returns Language code ('en' or 'it')
 */
export function detectLanguage(event: any): string {
  // Check various places where language might be specified
  
  // 1. Check headers
  if (event.headers && event.headers['Accept-Language']) {
    const acceptLanguage = event.headers['Accept-Language'].toLowerCase();
    if (acceptLanguage.includes('it')) return 'it';
    if (acceptLanguage.includes('en')) return 'en';
  }
  
  // 2. Check custom language header
  if (event.headers && event.headers['X-Language']) {
    const customLang = event.headers['X-Language'].toLowerCase();
    if (customLang === 'it' || customLang === 'en') return customLang;
  }
  
  // 3. Check arguments (for GraphQL/AppSync)
  if (event.arguments && event.arguments.language) {
    const argLang = event.arguments.language.toLowerCase();
    if (argLang === 'it' || argLang === 'en') return argLang;
  }
  
  // 4. Check query parameters
  if (event.queryStringParameters && event.queryStringParameters.lang) {
    const queryLang = event.queryStringParameters.lang.toLowerCase();
    if (queryLang === 'it' || queryLang === 'en') return queryLang;
  }
  
  // 5. Check body for language preference
  if (event.body) {
    try {
      const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
      if (body.language) {
        const bodyLang = body.language.toLowerCase();
        if (bodyLang === 'it' || bodyLang === 'en') return bodyLang;
      }
    } catch (e) {
      // Ignore parsing errors
    }
  }
  
  // Default to English
  return 'en';
}

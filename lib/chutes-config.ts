// Chutes AI Configuration Constants
export const CHUTES_CONFIG = {
  // API Configuration
  API_URL: process.env.CHUTES_API_URL || 'https://llm.chutes.ai/',
  API_KEY: process.env.CHUTES_API_KEY || '',
  DEFAULT_MODEL: process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1',
  
  // Request Configuration
  DEFAULT_TEMPERATURE: 0.7,
  DEFAULT_MAX_TOKENS: 1024,
  DEFAULT_TOP_P: 1,
  DEFAULT_FREQUENCY_PENALTY: 0,
  DEFAULT_PRESENCE_PENALTY: 0,
  
  // Streaming Configuration
  STREAM_ENABLED: true,
  STREAM_TIMEOUT: 30000, // 30 seconds
  
  // Retry Configuration
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 second
  
  // Rate Limiting
  RATE_LIMIT_REQUESTS: 60, // requests per minute
  RATE_LIMIT_WINDOW: 60000, // 1 minute in milliseconds
} as const;

// Model-specific configurations
export const MODEL_CONFIGS = {
  'deepseek-ai/DeepSeek-V3.1': {
    maxTokens: 4096,
    temperature: 0.7,
    topP: 1,
    supportsStreaming: true,
    supportsFunctionCalling: false,
  },
} as const;

// Error messages
export const CHUTES_ERROR_MESSAGES = {
  MISSING_API_KEY: 'Chutes AI API key is missing',
  MISSING_API_URL: 'Chutes AI API URL is missing',
  INVALID_MODEL: 'Invalid model specified',
  NETWORK_ERROR: 'Network error occurred while connecting to Chutes AI',
  API_ERROR: 'Chutes AI API error occurred',
  STREAM_ERROR: 'Streaming error occurred',
  TIMEOUT_ERROR: 'Request timeout',
} as const;

// Helper functions
export const validateChutesConfig = () => {
  const errors: string[] = [];
  
  if (!CHUTES_CONFIG.API_KEY) {
    errors.push(CHUTES_ERROR_MESSAGES.MISSING_API_KEY);
  }
  
  if (!CHUTES_CONFIG.API_URL) {
    errors.push(CHUTES_ERROR_MESSAGES.MISSING_API_URL);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const getModelConfig = (model: string) => {
  return MODEL_CONFIGS[model as keyof typeof MODEL_CONFIGS] || MODEL_CONFIGS['deepseek-ai/DeepSeek-V3.1'];
};
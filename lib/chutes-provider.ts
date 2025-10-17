import { createOpenAI } from '@ai-sdk/openai';

// Log configuration for debugging
console.log('Chutes AI Configuration:', {
  apiKey: process.env.CHUTES_API_KEY ? `${process.env.CHUTES_API_KEY.substring(0, 10)}...` : 'MISSING',
  baseURL: process.env.CHUTES_API_URL || 'https://llm.chutes.ai/',
  model: process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1'
});

// Chutes AI provider configuration using OpenAI-compatible interface
export const chutes = createOpenAI({
  apiKey: process.env.CHUTES_API_KEY || '',
  baseURL: process.env.CHUTES_API_URL || 'https://llm.chutes.ai/',
  headers: {
    'Authorization': `Bearer ${process.env.CHUTES_API_KEY || ''}`,
  },
});

// Default model configuration
export const chutesModel = chutes(
  process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1'
);

// Export model options for flexibility
export const CHUTES_MODELS = {
  DEEPSEEK_V3_1: 'deepseek-ai/DeepSeek-V3.1',
  // Add other models as needed
} as const;

// Helper function to create model with custom options
export const createChutesModel = (model?: string) => {
  return chutes(model || process.env.CHUTES_MODEL || CHUTES_MODELS.DEEPSEEK_V3_1);
};
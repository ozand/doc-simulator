import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

// Chutes AI provider using OpenAI-compatible interface
export const chutesCompatible = createOpenAICompatible({
  name: 'chutes',
  apiKey: process.env.CHUTES_API_KEY || '',
  baseURL: process.env.CHUTES_API_URL || 'https://llm.chutes.ai/v1',
  headers: {
    'Authorization': `Bearer ${process.env.CHUTES_API_KEY || ''}`,
  },
});

// Default model configuration
export const chutesModel = chutesCompatible(
  process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1'
);

// Helper function to create model with custom options
export const createChutesCompatibleModel = (model?: string) => {
  return chutesCompatible(model || process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1');
};
import { createOpenAI } from '@ai-sdk/openai';

// Chutes AI provider using OpenAI-compatible interface with v1 specification
export const chutesV1 = createOpenAI({
  apiKey: process.env.CHUTES_API_KEY || '',
  baseURL: process.env.CHUTES_API_URL || 'https://llm.chutes.ai/v1',
  headers: {
    'Authorization': `Bearer ${process.env.CHUTES_API_KEY || ''}`,
  },
});

// Default model configuration
export const chutesV1Model = chutesV1(
  process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1'
);
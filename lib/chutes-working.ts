// Simple working Chutes provider for AI SDK 4.x
import { createOpenAI } from '@ai-sdk/openai';

export const chutesWorking = createOpenAI({
  apiKey: process.env.CHUTES_API_KEY || '',
  baseURL: 'https://llm.chutes.ai/v1',
});

// Create model instance
export const chutesWorkingModel = chutesWorking('deepseek-ai/DeepSeek-V3.1');
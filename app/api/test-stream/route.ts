import { NextRequest } from 'next/server';
import { streamText } from 'ai';
import { chutes } from '@/lib/chutes-provider';

export async function POST(req: NextRequest) {
  try {
    console.log('Testing Chutes streaming with correct parameters...');
    
    const model = chutes('deepseek-ai/DeepSeek-V3.1');
    
    const result = streamText({
      model: model,
      messages: [
        {
          role: 'user',
          content: 'Say hello in Russian, just one word'
        }
      ],
      maxTokens: 10,
      temperature: 0.1,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error('Streaming test error:', error);
    return new Response(
      JSON.stringify({
        error: 'Streaming failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import { chutes } from '@/lib/chutes-provider';

export async function POST(req: NextRequest) {
  try {
    console.log('Testing Chutes with generateText (non-streaming)...');
    
    const model = chutes('deepseek-ai/DeepSeek-V3.1');
    
    const result = await generateText({
      model: model,
      messages: [
        {
          role: 'user',
          content: 'Say hello in Russian'
        }
      ],
      maxTokens: 20,
      temperature: 0.1,
    });

    return NextResponse.json({
      success: true,
      response: result.text,
      usage: result.usage
    });
    
  } catch (error) {
    console.error('GenerateText test error:', error);
    return NextResponse.json({
      error: 'GenerateText failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
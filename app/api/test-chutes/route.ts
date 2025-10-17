import { NextRequest, NextResponse } from 'next/server';
import { chutesModel } from '@/lib/chutes-provider';
import { streamText } from 'ai';

export async function POST(req: NextRequest) {
  try {
    console.log('Testing Chutes API directly...');
    
    // First, let's check if we can create the model
    console.log('Model created successfully');
    
    const result = streamText({
      model: chutesModel,
      messages: [
        {
          role: 'user',
          content: 'Say hello in Russian'
        }
      ],
      maxTokens: 50,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error('Direct Chutes test error:', error);
    
    const errorDetails = {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : 'Unknown',
      envVars: {
        CHUTES_API_KEY: process.env.CHUTES_API_KEY ? `${process.env.CHUTES_API_KEY.substring(0, 10)}...` : 'MISSING',
        CHUTES_API_URL: process.env.CHUTES_API_URL || 'MISSING',
        CHUTES_MODEL: process.env.CHUTES_MODEL || 'MISSING'
      }
    };
    
    return NextResponse.json({
      error: 'Test failed',
      details: errorDetails
    }, { status: 500 });
  }
}
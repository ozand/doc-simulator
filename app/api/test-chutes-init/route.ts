import { NextRequest, NextResponse } from 'next/server';
import { chutes } from '@/lib/chutes-provider';

export async function POST(req: NextRequest) {
  try {
    console.log('Testing Chutes API without streaming...');
    
    // Test basic model creation
    const model = chutes('deepseek-ai/DeepSeek-V3.1');
    console.log('Model created:', model);
    
    // Test environment variables
    const envCheck = {
      CHUTES_API_KEY: process.env.CHUTES_API_KEY ? `${process.env.CHUTES_API_KEY.substring(0, 10)}...` : 'MISSING',
      CHUTES_API_URL: process.env.CHUTES_API_URL || 'MISSING',
      CHUTES_MODEL: process.env.CHUTES_MODEL || 'MISSING'
    };
    
    return NextResponse.json({
      success: true,
      message: 'Chutes provider initialized successfully',
      env: envCheck,
      modelInfo: {
        provider: 'chutes',
        modelId: 'deepseek-ai/DeepSeek-V3.1'
      }
    });
    
  } catch (error) {
    console.error('Chutes initialization error:', error);
    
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
      success: false,
      error: 'Chutes provider initialization failed',
      details: errorDetails
    }, { status: 500 });
  }
}
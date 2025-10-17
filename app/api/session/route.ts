import { NextRequest, NextResponse } from 'next/server';
import { getSessionByToken, createSession, getDefaultScenario } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Token is required' },
        { status: 400 }
      );
    }

    // Try to get existing session
    let sessionData = await getSessionByToken(token);

    // If no session exists, create one with default scenario
    if (!sessionData) {
      const defaultScenario = await getDefaultScenario();
      
      if (!defaultScenario) {
        return NextResponse.json(
          { error: 'No default scenario found' },
          { status: 404 }
        );
      }

      const newSession = await createSession(token, defaultScenario.id);
      
      sessionData = {
        ...newSession,
        scenario_title: defaultScenario.title,
        situation_text: defaultScenario.situation_text,
        goal_text: defaultScenario.goal_text,
        role_name: defaultScenario.name,
        image_url: defaultScenario.image_url,
        system_prompt: defaultScenario.system_prompt
      };
    }

    return NextResponse.json(sessionData);
  } catch (error) {
    console.error('Session API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
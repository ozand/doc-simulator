import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import 'dotenv/config';

export async function GET() {
  try {
    // Test database connection
    const dbResult = await sql`SELECT 1 as test`;
    const dbConnected = dbResult.rows.length > 0;

    // Check if required tables exist
    const tablesResult = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name IN ('roles', 'scenarios', 'sessions', 'messages')
    `;
    const tablesExist = tablesResult.rows.length === 4;

    // Check environment variables
    const envVars = {
      OPENAI_API_KEY: !!process.env.OPENAI_API_KEY,
      POSTGRES_URL: !!process.env.POSTGRES_URL,
      CHUTES_API_KEY: !!process.env.CHUTES_API_KEY,
      CHUTES_API_URL: !!process.env.CHUTES_API_URL,
      CHUTES_MODEL: !!process.env.CHUTES_MODEL,
    };

    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: {
        connected: dbConnected,
        tables_exist: tablesExist,
        tables: tablesResult.rows.map(row => row.table_name)
      },
      environment: envVars,
      routes: {
        session_api: '/api/session?token=<token>',
        chat_api: '/api/chat',
        simulation_ui: '/s/<token>'
      }
    });
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
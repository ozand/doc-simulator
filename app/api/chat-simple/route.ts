import { NextRequest } from 'next/server';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    // Prepare messages for AI with system prompt
    const aiMessages = [
      {
        role: 'system' as const,
        content: 'Вы - врач. Ведите диалог с пациентом профессионально и заботливо.'
      },
      ...messages.filter((msg: any) => msg.role !== 'system')
    ];

    // Create streaming response using direct fetch
    const response = await fetch('https://llm.chutes.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CHUTES_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify({
        model: process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1',
        messages: aiMessages,
        max_tokens: 1024,
        temperature: 0.7,
        stream: true
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Chutes API error:', response.status, errorText);
      return new Response(`API Error: ${response.status}`, { status: 500 });
    }

    // Return the stream directly
    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
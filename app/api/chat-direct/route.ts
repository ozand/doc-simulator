import { NextRequest } from 'next/server';
import { getSessionByToken, createMessage, getMessagesBySessionId } from '@/lib/db';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { messages, token } = await req.json();

    if (!token) {
      return new Response('Token is required', { status: 400 });
    }

    // Get session data
    const sessionData = await getSessionByToken(token);
    if (!sessionData) {
      return new Response('Invalid session', { status: 404 });
    }

    // Get existing messages for context
    const existingMessages = await getMessagesBySessionId(sessionData.id);
    
    // Save user message to database
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'user') {
        await createMessage(sessionData.id, 'user', lastMessage.content);
      }
    }

    // Prepare messages for AI with system prompt
    const aiMessages = [
      {
        role: 'system' as const,
        content: sessionData.system_prompt || 'Вы - врач. Ведите диалог с пациентом профессионально и заботливо.'
      },
      ...existingMessages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      })),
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

    // Create a TransformStream to process the streaming response
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    let fullResponse = '';

    // Process the stream
    (async () => {
      try {
        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('No response body');
        }

        const decoder = new TextDecoder();
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.substring(6);
              if (data === '[DONE]') {
                // Save the complete response to database
                if (fullResponse.trim()) {
                  await createMessage(sessionData.id, 'assistant', fullResponse);
                }
                break;
              }

              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  fullResponse += content;
                  // Forward the chunk to the client
                  await writer.write(new TextEncoder().encode(`data: ${data}\n\n`));
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      } catch (error) {
        console.error('Stream processing error:', error);
      } finally {
        await writer.write(new TextEncoder().encode('data: [DONE]\n\n'));
        await writer.close();
      }
    })();

    return new Response(readable, {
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
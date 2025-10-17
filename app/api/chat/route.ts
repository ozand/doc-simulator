import { NextRequest } from 'next/server';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { messages, token } = await req.json();

    console.log('=== CHAT API REQUEST ===');
    console.log('Token:', token);
    console.log('Messages received:', messages);
    console.log('Number of messages:', messages?.length || 0);

    if (!token) {
      console.log('ERROR: Token is required');
      return new Response(JSON.stringify({ error: 'Token is required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Prepare messages for AI with system prompt
    const aiMessages = [
      {
        role: 'system' as const,
        content: 'Вы - врач. Ведите диалог с пациентом профессионально и заботливо.'
      },
      ...messages.filter((msg: any) => msg.role !== 'system')
    ];

    console.log('AI Messages prepared:', aiMessages);
    console.log('Making request to Chutes API...');

    // Create streaming response using direct fetch with proper headers
    const response = await fetch('https://llm.chutes.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CHUTES_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1',
        messages: aiMessages,
        max_tokens: 1024,
        temperature: 0.7,
        stream: true
      })
    });

    console.log('Chutes API response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Chutes API error:', response.status, errorText);
      return new Response(
        JSON.stringify({ 
          error: 'API Error', 
          status: response.status,
          details: errorText 
        }), 
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('Starting stream processing...');

    // Transform Chutes SSE format to Vercel AI SDK format
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();
    
    (async () => {
      try {
        // Send initial chunk with role for Vercel AI SDK
        const initialChunk = {
          id: 'chat-' + Date.now(),
          object: 'chat.completion.chunk',
          created: Date.now(),
          model: 'deepseek-ai/DeepSeek-V3.1',
          choices: [{
            index: 0,
            delta: {
              role: 'assistant'
            },
            finish_reason: null
          }]
        };
        
        console.log('Sending initial chunk:', JSON.stringify(initialChunk, null, 2));
        await writer.write(encoder.encode(`data: ${JSON.stringify(initialChunk)}\n\n`));

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('No response body');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let chunkCount = 0;
        let totalContent = '';
        
        console.log('Starting to read stream...');
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            console.log('Stream reading completed. Total chunks:', chunkCount);
            console.log('Total content received:', totalContent);
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line in buffer

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.substring(6);
              console.log('Raw SSE data:', data);
              
              if (data === '[DONE]') {
                console.log('Received [DONE] signal');
                await writer.write(encoder.encode('data: [DONE]\n\n'));
                break;
              }

              try {
                const parsed = JSON.parse(data);
                console.log('Parsed SSE data:', JSON.stringify(parsed, null, 2));
                
                const content = parsed.choices?.[0]?.delta?.content;
                
                if (content) {
                  totalContent += content;
                  chunkCount++;
                  console.log(`Chunk ${chunkCount}: "${content}"`);
                  console.log('Total content so far:', totalContent);
                  
                  // Transform to Vercel AI SDK format
                  // For the first chunk with content, include the role
                  const transformedChunk = {
                    id: parsed.id || 'chat-' + Date.now(),
                    object: 'chat.completion.chunk',
                    created: parsed.created || Date.now(),
                    model: parsed.model || 'deepseek-ai/DeepSeek-V3.1',
                    choices: [{
                      index: 0,
                      delta: {
                        role: chunkCount === 1 ? 'assistant' : undefined,
                        content: content
                      },
                      finish_reason: null
                    }]
                  };
                  
                  console.log('Transformed chunk:', JSON.stringify(transformedChunk, null, 2));
                  await writer.write(encoder.encode(`data: ${JSON.stringify(transformedChunk)}\n\n`));
                } else {
                  console.log('No content in this chunk');
                }
              } catch (e) {
                console.log('Failed to parse JSON:', data);
                console.log('Parse error:', e);
              }
            }
          }
        }
      } catch (error) {
        console.error('Stream transformation error:', error);
      } finally {
        console.log('Closing stream writer');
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
import { streamText } from 'ai'; 
import { chutesWorking } from '@/lib/chutes-working'; 
import { DOCTOR_ARTAMONOV_PROMPT } from '@/lib/prompts'; 
 
// Allow streaming responses up to 30 seconds 
export const maxDuration = 30; 
 
export async function POST(req: Request) { 
  try { 
    const { messages, token } = await req.json(); 
 
    console.log('=== CHAT V2 API REQUEST ==='); 
    console.log('Token:', token); 
    console.log('Messages received:', messages); 
 
    if (!token) { 
      return Response.json({ error: 'Token is required' }, { status: 400 }); 
    } 
 
    // Prepare messages for AI with system prompt 
    const aiMessages = [ 
      { 
        role: 'system' as const, 
        content: DOCTOR_ARTAMONOV_PROMPT 
      }, 
      ...messages.filter((msg: any) => msg.role !== "system")
    ]; 
 
    console.log('AI Messages prepared:', aiMessages); 
    console.log('Using Chutes V2 provider...'); 
 
    const result = await streamText({ 
      model: chutesWorking(process.env.CHUTES_MODEL || "deepseek-ai/DeepSeek-V3.1"),
      messages: aiMessages,
      maxTokens: 1024, 
    }); 
 
    console.log('Stream started successfully'); 
 
    return result.toDataStreamResponse(); 
 
  } catch (error) { 
    console.error('Chat V2 API error:', error); 
    return Response.json( 
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      }, 
      { status: 500 } 
    ); 
  } 
} 

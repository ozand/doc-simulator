'use client';

import { useState } from 'react';

export default function TestSimplePage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    console.log('=== TEST SIMPLE CHAT ===');
    console.log('User message:', userMessage);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          token: 'test-321'
        })
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = '';
      let assistantMessageObj: any = null;

      if (reader) {
        console.log('=== READING STREAM ===');
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            console.log('=== STREAM COMPLETED ===');
            console.log('Final assistant message:', assistantMessage);
            break;
          }

          const chunk = decoder.decode(value, { stream: true });
          console.log('Raw chunk:', chunk);
          
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.substring(6);
              console.log('SSE data:', data);
              
              if (data === '[DONE]') {
                console.log('Received [DONE]');
                break;
              }

              try {
                const parsed = JSON.parse(data);
                console.log('Parsed data:', parsed);
                
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  assistantMessage += content;
                  console.log('Content added:', content);
                  console.log('Total message so far:', assistantMessage);
                  
                  // Update or create assistant message
                  setMessages(prev => {
                    const newMessages = [...prev];
                    if (assistantMessageObj) {
                      assistantMessageObj.content = assistantMessage;
                    } else {
                      assistantMessageObj = { role: 'assistant', content: assistantMessage };
                      newMessages.push(assistantMessageObj);
                    }
                    return newMessages;
                  });
                }
              } catch (e) {
                console.error('Error parsing SSE data:', e);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Ошибка: ${error instanceof Error ? error.message : 'Unknown error'}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Test Simple Chat (No Vercel AI SDK)</h1>
      
      <div style={{ 
        border: '1px solid #ddd', 
        borderRadius: '8px', 
        padding: '20px', 
        marginBottom: '20px',
        height: '400px',
        overflowY: 'auto',
        backgroundColor: '#f9f9f9'
      }}>
        {messages.map((message, index) => (
          <div 
            key={index} 
            style={{ 
              marginBottom: '15px', 
              padding: '10px',
              borderRadius: '8px',
              backgroundColor: message.role === 'user' ? '#e3f2fd' : '#f5f5f5',
              marginLeft: message.role === 'user' ? '20%' : '0',
              marginRight: message.role === 'assistant' ? '20%' : '0'
            }}
          >
            <strong>{message.role === 'user' ? 'Пользователь' : 'AI'}:</strong> {message.content}
          </div>
        ))}
        
        {isLoading && (
          <div style={{ 
            marginBottom: '15px', 
            padding: '10px',
            borderRadius: '8px',
            backgroundColor: '#f5f5f5',
            marginRight: '20%'
          }}>
            <strong>AI:</strong> Печатает...
          </div>
        )}
      </div>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Введите ваше сообщение..."
          disabled={isLoading}
          style={{ 
            flex: 1, 
            padding: '10px', 
            border: '1px solid #ddd', 
            borderRadius: '4px' 
          }}
        />
        <button 
          type="submit" 
          disabled={isLoading}
          style={{ 
            padding: '10px 20px', 
            background: '#1976d2', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
        >
          Отправить
        </button>
      </form>
      
      <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
        <p>Откройте консоль разработчика (F12) для просмотра логов</p>
        <p>Эта страница использует прямой fetch API без Vercel AI SDK</p>
      </div>
    </div>
  );
}
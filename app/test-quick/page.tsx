'use client';

import { useState } from 'react';

export default function QuickTestPage() {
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

    console.log('=== QUICK TEST ===');
    console.log('User message:', userMessage);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [userMessage],
          token: 'test-321'
        })
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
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
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>🧪 Быстрый тест Chutes AI</h1>
      <p>Откройте консоль (F12) для детального логирования</p>
      
      <div style={{ border: '1px solid #ccc', height: '400px', overflowY: 'auto', padding: '10px', marginBottom: '10px', backgroundColor: '#f9f9f9' }}>
        {messages.map((message, index) => (
          <div key={index} style={{ 
            marginBottom: '10px',
            padding: '8px',
            borderRadius: '5px',
            backgroundColor: message.role === 'user' ? '#e3f2fd' : '#f5f5f5'
          }}>
            <strong>{message.role === 'user' ? '👤 Пользователь' : '🤖 AI'}:</strong> {message.content}
          </div>
        ))}
        {isLoading && (
          <div style={{ padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '5px' }}>
            <strong>🤖 AI:</strong> Печатает...
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Введите сообщение для теста..."
          disabled={isLoading}
          style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '5px' }}
        />
        <button 
          type="submit" 
          disabled={isLoading}
          style={{ padding: '8px 16px', backgroundColor: '#1976d2', color: 'white', border: 'none', borderRadius: '5px' }}
        >
          Отправить
        </button>
      </form>
      
      <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#fff3cd', borderRadius: '5px' }}>
        <strong>📝 Инструкция:</strong>
        <ol>
          <li>Отправьте сообщение (например: "Привет")</li>
          <li>Наблюдайте за появлением ответа в чате</li>
          <li>Смотрите в консоль браузера для детальных логов</li>
          <li>Если ответ появляется - проблема в Vercel AI SDK</li>
          <li>Если ответ не появляется - проблема в API</li>
        </ol>
      </div>
    </div>
  );
}
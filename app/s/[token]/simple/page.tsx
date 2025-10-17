'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

interface SessionData {
  id: number;
  token: string;
  scenario_title: string;
  situation_text: string;
  goal_text: string;
  role_name: string;
  image_url?: string;
  system_prompt: string;
}

export default function SimpleSimulationPage() {
  const params = useParams();
  const token = params.token as string;
  
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatStarted, setChatStarted] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch(`/api/session?token=${token}`);
        if (response.ok) {
          const data = await response.json();
          setSessionData(data);
        } else {
          console.error('Failed to fetch session');
        }
      } catch (error) {
        console.error('Error fetching session:', error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchSession();
    }
  }, [token]);

  const startChat = async () => {
    if (!sessionData) return;
    
    console.log('=== SIMPLE CHAT STARTED ===');
    setChatStarted(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    console.log('=== SENDING MESSAGE ===');
    console.log('User message:', userMessage);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          token: token
        })
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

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

  if (loading) {
    return (
      <div className="container">
        <p>Загрузка...</p>
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="container">
        <h1>Ошибка</h1>
        <p>Сессия не найдена или недействительна.</p>
      </div>
    );
  }

  return (
    <div className="chat-container">
      {/* Left Panel - Situation */}
      <div className="situation-panel">
        {sessionData.image_url && (
          <img 
            src={sessionData.image_url} 
            alt={sessionData.role_name}
            className="role-avatar"
          />
        )}
        
        <div className="situation-title">
          {sessionData.scenario_title}
        </div>
        
        <div className="situation-text">
          <h3>Ситуация:</h3>
          <p>{sessionData.situation_text}</p>
        </div>
        
        <div className="goal-text">
          <h3>Ваша цель:</h3>
          <p>{sessionData.goal_text}</p>
        </div>
        
        {!chatStarted && (
          <button 
            className="start-button"
            onClick={startChat}
          >
            Начать диалог (простой чат)
          </button>
        )}
      </div>

      {/* Right Panel - Chat */}
      <div className="chat-panel">
        <div className="chat-messages">
          {messages.map((message, index) => (
            <div 
              key={index} 
              className={`message ${message.role}`}
            >
              <strong>{message.role === 'user' ? 'Пользователь' : 'AI'}:</strong> {message.content}
            </div>
          ))}
          
          {isLoading && (
            <div className="message assistant">
              <strong>AI:</strong> Печатает...
            </div>
          )}
        </div>
        
        {chatStarted && (
          <div className="chat-input">
            <form onSubmit={handleSubmit} className="input-group">
              <input
                name="message"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Введите ваше сообщение..."
                disabled={isLoading}
              />
              <button type="submit" disabled={isLoading}>
                Отправить
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
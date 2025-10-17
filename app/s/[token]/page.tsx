'use client';

import { useState, useEffect } from 'react';
import { useChat } from 'ai/react';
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

export default function SimulationPage() {
  const params = useParams();
  const token = params.token as string;
  
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatStarted, setChatStarted] = useState(false);

  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat-v2',
    body: {
      token: token
    },
    initialMessages: [],
    onFinish: (message) => {
      console.log('=== FRONTEND CHAT FINISHED ===');
      console.log('Final message:', message);
      console.log('All messages:', messages);
    },
    onError: (error) => {
      console.log('=== FRONTEND CHAT ERROR ===');
      console.error('Chat error:', error);
    },
    onToolCall: (toolCall) => {
      console.log('=== FRONTEND TOOL CALL ===');
      console.log('Tool call:', toolCall);
    }
  });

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
    
    console.log('=== CHAT STARTED ===');
    console.log('Session data:', sessionData);
    setChatStarted(true);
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
            Начать диалог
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
              {message.content}
            </div>
          ))}
          
          {isLoading && (
            <div className="message assistant">
              Печатает...
            </div>
          )}
        </div>
        
        {chatStarted && (
          <div className="chat-input">
            <form onSubmit={handleSubmit} className="input-group">
              <input
                name="message"
                value={input}
                onChange={handleInputChange}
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
'use client';

import * as React from 'react';
import { useChat } from 'ai/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Send, Bot, User, AlertCircle, Wifi, WifiOff, MessageSquare, Settings, History } from 'lucide-react';

export default function TestV2Page() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
    api: '/api/chat-v2',
    body: {
      token: 'test-321'
    },
    initialMessages: [],
    onFinish: (message) => {
      console.log('=== V2 CHAT FINISHED ===');
      console.log('Final message:', message);
      console.log('Current messages state:', messages);
    },
    onError: (error) => {
      console.log('=== V2 CHAT ERROR ===');
      console.error('Chat error:', error);
    }
  });

  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-4xl min-h-screen flex flex-col">
      <Card className="mb-4 sm:mb-6">
        <CardHeader className="pb-4">
          <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-lg sm:text-xl">Test V2 Chat (Custom Provider)</span>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="w-fit sm:w-auto">
                {messages.length} messages
              </Badge>
              <Badge variant={error ? "destructive" : isLoading ? "secondary" : "default"} className="w-fit">
                {error ? (
                  <>
                    <WifiOff className="w-3 h-3 mr-1" />
                    Error
                  </>
                ) : isLoading ? (
                  <>
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    Loading
                  </>
                ) : (
                  <>
                    <Wifi className="w-3 h-3 mr-1" />
                    Connected
                  </>
                )}
              </Badge>
              <ThemeToggle />
            </div>
          </CardTitle>
          <CardDescription className="text-sm">
            Эта страница использует кастомный провайдер Chutes V2 с Vercel AI SDK
          </CardDescription>
          {isLoading && (
            <div className="mt-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-muted-foreground">Processing request...</span>
                <span className="text-xs text-muted-foreground">50%</span>
              </div>
              <Progress value={50} className="h-1" />
            </div>
          )}
        </CardHeader>
      </Card>

      <Card className="mb-4 sm:mb-6 flex-1 flex flex-col">
        <CardContent className="p-0 flex-1 flex flex-col">
          <Tabs defaultValue="chat" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-3 mx-4 mt-4">
              <TabsTrigger value="chat" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Chat
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center gap-2">
                <History className="w-4 h-4" />
                History
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="chat" className="flex-1 mt-0">
              <div 
                className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 min-h-0" 
                role="log" 
                aria-label="Chat messages" 
                aria-live="polite"
                aria-atomic="false"
              >
            {messages && messages.length > 0 ? (
              messages.map((message, index) => {
                console.log(`Rendering message ${index}:`, message);
                const isUser = message.role === 'user';
                const isSystem = message.role === 'system';
                
                return (
                  <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                    <div className={`flex gap-3 max-w-[85%] sm:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarFallback className={isUser ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}>
                          {isUser ? (
                            <User className="w-4 h-4" />
                          ) : isSystem ? (
                            <AlertCircle className="w-4 h-4" />
                          ) : (
                            <Bot className="w-4 h-4" />
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <div 
                        className={`rounded-lg p-3 sm:p-4 shadow-sm flex-1 ${
                          isUser 
                            ? 'bg-primary text-primary-foreground' 
                            : isSystem
                            ? 'bg-muted text-muted-foreground border-l-4 border-l-yellow-500'
                            : 'bg-secondary text-secondary-foreground'
                        }`}
                        role="article"
                        aria-label={`${message.role} message ${index + 1}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={isUser ? 'default' : 'secondary'} className="text-xs">
                            {message.role}
                          </Badge>
                          <span className="text-xs opacity-70 ml-auto">
                            {new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap" tabIndex={0}>
                          {message.content}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              messages.length === 0 && !isLoading ? (
                <div className="text-center text-muted-foreground py-8 sm:py-12 fade-in">
                  <Bot className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 opacity-50" />
                  <p className="text-base sm:text-lg mb-2">Начните диалог</p>
                  <p className="text-sm">Отправьте сообщение, чтобы начать общение с AI</p>
                </div>
              ) : messages.length === 0 && isLoading ? (
                <div className="space-y-4 p-4">
                  <Skeleton className="h-16 w-3/4 mx-auto" />
                  <Skeleton className="h-16 w-1/2 ml-auto" />
                  <Skeleton className="h-16 w-2/3 mx-auto" />
                </div>
              ) : null
            )}
            
            {isLoading && (
              <div className="flex justify-start animate-in slide-in-from-bottom-2 duration-300">
                <div className="max-w-[85%] sm:max-w-[80%] rounded-lg p-3 sm:p-4 bg-muted text-muted-foreground shadow-sm" role="status" aria-live="polite">
                  <div className="flex items-center gap-2 mb-3">
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <Badge variant="secondary" className="text-xs">AI</Badge>
                    <span className="text-xs opacity-70">печатает...</span>
                  </div>
                  <div className="loading-dots" aria-label="AI печатает сообщение">
                    <div></div>
                    <div></div>
                    <div></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
              </div>
            </TabsContent>
            
            <TabsContent value="history" className="flex-1 mt-0 p-4 sm:p-6">
              <div className="text-center text-muted-foreground py-12">
                <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">Chat History</p>
                <p className="text-sm">Your previous conversations will appear here</p>
              </div>
            </TabsContent>
            
            <TabsContent value="settings" className="flex-1 mt-0 p-4 sm:p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">Chat Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Auto-scroll to latest message</span>
                      <Button variant="outline" size="sm">Enabled</Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Show timestamps</span>
                      <Button variant="outline" size="sm">Enabled</Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Message sound effects</span>
                      <Button variant="outline" size="sm">Disabled</Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      <form onSubmit={handleSubmit} className="flex gap-2 sm:gap-3" role="form" aria-label="Chat input form">
        <div className="relative flex-1">
          <Input
            ref={inputRef}
            name="message"
            value={input}
            onChange={handleInputChange}
            placeholder="Введите ваше сообщение..."
            disabled={isLoading}
            className="pr-12 text-sm sm:text-base"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            aria-label="Введите ваше сообщение"
            aria-describedby="message-help"
            maxLength={1000}
          />
          {input && (
            <div 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-muted-foreground"
              aria-label={`Character count: ${input.length}/1000`}
            >
              {input.length}
            </div>
          )}
        </div>
        <Button 
          type="submit" 
          disabled={isLoading || !input.trim()}
          size="lg"
          className="min-w-[80px] sm:min-w-[100px] px-2 sm:px-4"
          aria-label={isLoading ? "Отправка сообщения" : "Отправить сообщение"}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span className="sr-only">Отправка...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 sm:mr-2" aria-hidden="true" />
              <span className="hidden sm:inline">Отправить</span>
              <span className="sm:hidden">Отправить</span>
            </>
          )}
        </Button>
        <div id="message-help" className="sr-only">
          Нажмите Enter для отправки сообщения, Shift+Enter для новой строки
        </div>
      </form>
      
      <Card className="mt-4 sm:mt-6">
        <CardContent className="pt-4 sm:pt-6">
          <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
            <p>• Откройте консоль разработчика (F12) для просмотра логов</p>
            <p>• API Endpoint: /api/chat-v2</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
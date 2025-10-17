"use client"

import * as React from "react"
import { Badge } from '@/components/ui/badge'
import { LazyAvatar } from '@/components/ui/lazy-avatar'
import { User, Bot, AlertCircle } from 'lucide-react'

interface MessageItemProps {
  message: any;
  index: number;
}

export const MessageItem = React.memo(function MessageItem({ message, index }: MessageItemProps) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
      <div className={`flex gap-3 max-w-[85%] sm:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <LazyAvatar role={message.role} />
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
});
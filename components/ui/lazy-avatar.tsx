"use client"

import * as React from "react"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { User, Bot, AlertCircle } from 'lucide-react'

interface LazyAvatarProps {
  role: string;
  className?: string;
}

export function LazyAvatar({ role, className }: LazyAvatarProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={`w-8 h-8 rounded-full bg-muted animate-pulse ${className}`} />
    );
  }

  const isUser = role === 'user';
  const isSystem = role === 'system';

  return (
    <Avatar className={`w-8 h-8 flex-shrink-0 ${className}`}>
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
  );
}
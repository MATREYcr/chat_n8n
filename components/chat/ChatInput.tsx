'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { SendIcon } from 'lucide-react';
import { ChatInputProps } from '@/types/chat.types';

export function ChatInput({ onSendMessage, isLoading }: ChatInputProps) {
  const t = useTranslations('chat.interface');
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Resize textarea based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim());
      setMessage('');
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full p-4 bg-black">
      <div className="relative max-w-4xl mx-auto">
        <textarea
          ref={textareaRef}
          data-testid="chat-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('placeholder')}
          className="w-full px-6 py-4 pr-16 border-2 border-gray-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-950 text-white placeholder-gray-500 resize-none scrollbar-hide text-base shadow-xl"
          rows={1}
          maxLength={4000}
          disabled={isLoading}
        />
        <button
          type="submit"
          data-testid="send-button"
          disabled={!message.trim() || isLoading}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 p-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg"
        >
          <SendIcon className="h-5 w-5" />
          <span className="sr-only">{t('send')}</span>
        </button>
      </div>
    </form>
  );
}

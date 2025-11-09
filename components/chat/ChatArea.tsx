'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { ExternalLink, PaperclipIcon, CheckCircle } from 'lucide-react';
import { ChatInput } from './ChatInput';
import { SourcesView } from './SourcesView';
import { ChatAreaProps, Message } from '@/types/chat.types';
import FileUpload from '@/components/upload/FileUpload';
import { Button } from '@/components/ui/button';

export function ChatArea({ messages, isLoading, onSendMessage, currentModel = 'gemini', conversationId }: ChatAreaProps) {
  const t = useTranslations('chat');
  const [showSources, setShowSources] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [activeSources, setActiveSources] = useState<Array<{ title: string; url: string; snippet: string }>>([]);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  
  // Scroll to the bottom of the message list when messages change or a new message arrives
  useEffect(() => {
    if (endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);
  
  // Handle click on "View Sources" button
  const handleViewSources = (sources: Array<{ title: string; url: string; snippet: string }>) => {
    setActiveSources(sources);
    setShowSources(true);
  };
  
  // Handler to close file upload when clicking outside
  useEffect(() => {
    if (showFileUpload) {
      const handleClickOutside = (event: MouseEvent) => {
        // Check if the click is outside the file upload component
        const fileUploadEl = document.getElementById('file-upload-container');
        const uploadButtonEl = document.getElementById('upload-button');
        
        if (fileUploadEl && uploadButtonEl && 
            !fileUploadEl.contains(event.target as Node) && 
            !uploadButtonEl.contains(event.target as Node)) {
          setShowFileUpload(false);
        }
      };
      
      // Add event listener
      document.addEventListener('mousedown', handleClickOutside);
      
      // Clean up
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showFileUpload]);
  
  // Función para mostrar una notificación temporal
  const showTemporaryNotification = (message: string) => {
    setNotificationMessage(message);
    setShowNotification(true);
    
    // Ocultar automáticamente después de 3 segundos
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  return (
    <div className="flex flex-col h-full bg-black">
      <div className="flex-1 overflow-y-auto scrollbar-hide p-6 space-y-5">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400 text-center text-lg">
              {t('sidebar.noConversations')}
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              data-testid={message.role === 'user' ? 'message-user' : 'message-assistant'}
              className={`flex flex-col ${
                message.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-2xl rounded-2xl px-5 py-3.5 shadow-lg ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                    : 'bg-gray-900 text-white border border-gray-800'
                }`}
              >
                <div className="whitespace-pre-wrap text-base leading-relaxed">{message.content}</div>
              </div>
              
              {message.sources && message.sources.length > 0 && (
                <div className="mt-3 ml-2">
                  <button
                    data-testid="view-sources"
                    onClick={() => handleViewSources(message.sources || [])}
                    className="inline-flex items-center text-sm text-purple-400 hover:text-purple-300 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4 mr-1.5" />
                    {t('interface.viewSources')}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
        
        {isLoading && (
          <div data-testid="message-assistant" className="flex flex-col items-start">
            <div className="max-w-2xl rounded-2xl px-5 py-3.5 bg-gray-900 text-white border border-gray-800 shadow-lg">
              <div className="flex items-center space-x-2">
                <div className="h-2.5 w-2.5 bg-purple-500 rounded-full animate-pulse"></div>
                <div className="h-2.5 w-2.5 bg-purple-500 rounded-full animate-pulse delay-300"></div>
                <div className="h-2.5 w-2.5 bg-purple-500 rounded-full animate-pulse delay-600"></div>
                <span className="ml-2 text-gray-300">{t('interface.typing')}</span>
              </div>
            </div>
          </div>
        )}
        
        {/* This div is used to scroll to the bottom */}
        <div ref={endOfMessagesRef} />
      </div>
      
      <div className="relative bg-black">
        {showFileUpload && (
          <div 
            id="file-upload-container"
            className="absolute bottom-full w-full p-5 bg-gray-950 border-t border-gray-800 rounded-t-2xl shadow-2xl"
          >
            <FileUpload 
              model={currentModel}
              conversationId={conversationId}
              onUploadComplete={(fileData) => {
                console.log("ChatArea: Archivo subido correctamente", fileData);
                console.log("ChatArea: Conversación ID:", conversationId);
                console.log("ChatArea: fileId/chatbotId recibido:", fileData?.fileId || fileData?.chatbot_id);
                setShowFileUpload(false);
                // Mostrar notificación en lugar de enviar un mensaje
                showTemporaryNotification(t('FileUpload.uploadSuccess'));
              }} 
              onError={(error) => {
                console.error('ChatArea: Error uploading file:', error);
                setShowFileUpload(false);
                showTemporaryNotification(t('FileUpload.uploadError'));
              }} 
            />
          </div>
        )}

        <div className="flex items-center border-t border-gray-200 dark:border-gray-700 p-2">
          <div className="flex-1">
            <ChatInput onSendMessage={onSendMessage} isLoading={isLoading} />
          </div>
        </div>
      </div>
      
      <SourcesView
        sources={activeSources}
        isOpen={showSources}
        onClose={() => setShowSources(false)}
      />
      
      {/* Notificación pop-up */}
      {showNotification && (
        <div className="fixed top-16 right-4 z-50 flex items-center p-4 mb-4 text-sm text-green-800 rounded-lg bg-green-50 dark:bg-gray-800 dark:text-green-400 animate-fade-in-out">
          <CheckCircle className="h-4 w-4 mr-2" />
          <span className="font-medium">{notificationMessage}</span>
        </div>
      )}
    </div>
  );
}

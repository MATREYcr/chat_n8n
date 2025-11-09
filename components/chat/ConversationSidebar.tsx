'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MessageSquarePlus, PaperclipIcon, Trash2, MoreVertical } from 'lucide-react';
import { ConversationSidebarProps } from '@/types/chat.types';

export function ConversationSidebar({
  conversations,
  activeConversationId,
  onNewConversation,
  onSelectConversation,
  onDeleteConversation,
  onShowFileUpload,
  currentModel,
}: ConversationSidebarProps) {
  const t = useTranslations('chat');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  // Format conversation title to ensure date and time are fully visible
  const formatConversationTitle = (title: string) => {
    // Split the title if it contains a date-like format
    if (title.includes('Conversación')) {
      const parts = title.split('Conversación ');
      if (parts.length > 1) {
        // Format the date part to be more readable
        return parts[1];
      }
    }
    return title;
  };

  // Filter conversations based on search query
  const filteredConversations = searchQuery
    ? conversations.filter((conv) =>
        (conv.title || '').toLowerCase().includes(searchQuery.toLowerCase())
      )
    : conversations;

  return (
    <div className="w-64 h-full border-r border-gray-800 flex flex-col bg-gray-950">
      {/* New conversation button */}
      <div className="p-3 border-b border-gray-800 space-y-2">
        <button
          data-testid="new-conversation"
          onClick={onNewConversation}
          className="flex items-center justify-center gap-2 w-full px-3 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all shadow-lg text-sm"
        >
          <MessageSquarePlus className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">{t('interface.newConversation')}</span>
        </button>
        
        {/* Botón de subida de archivos */}
        {onShowFileUpload && (
          <button
            onClick={onShowFileUpload}
            className="flex items-center justify-center gap-2 w-full px-3 py-2.5 bg-gray-900 hover:bg-gray-800 text-white font-medium rounded-lg transition-all border border-gray-800 text-sm"
          >
            <PaperclipIcon className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{t('interface.uploadFile')}</span>
          </button>
        )}
      </div>
      
      {/* Search input */}
      <div className="p-3 border-b border-gray-800">
        <input
          type="text"
          data-testid="sidebar-search"
          placeholder={t('sidebar.search')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-gray-800 rounded-lg bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>
      
      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto scrollbar-hide p-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 px-2">
          {t('sidebar.conversations')}
        </h2>
        
        {filteredConversations.length > 0 ? (
          <ul className="space-y-1.5">
            {filteredConversations.map((conversation) => (
              <li key={conversation.id} className="relative">
                <div className={`w-full p-2.5 rounded-lg flex items-start justify-between transition-all ${
                  activeConversationId === conversation.id
                    ? 'bg-gray-900 border border-purple-600'
                    : 'hover:bg-gray-900 border border-transparent'
                }`}>
                  <button
                    onClick={() => onSelectConversation(conversation.id)}
                    className="flex-grow text-left overflow-hidden mr-1.5"
                  >
                    <div className="w-full">
                      <span className="block text-white text-xs whitespace-normal leading-relaxed font-medium">
                        {formatConversationTitle(conversation.title || 'Untitled conversation')}
                      </span>
                    </div>
                  </button>
                  
                  <button 
                    className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-md flex-shrink-0 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onDeleteConversation) {
                        onDeleteConversation(conversation.id);
                      }
                    }}
                    title={t('sidebar.delete')}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  
                  {/* Eliminado el menú desplegable ya que ahora mostramos el botón de eliminar directamente */}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-400 p-2">
            {searchQuery ? 'No conversations found' : t('sidebar.noConversations')}
          </p>
        )}
      </div>
    </div>
  );
}

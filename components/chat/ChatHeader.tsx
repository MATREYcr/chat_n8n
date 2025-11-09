'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Menu, Settings, LogOut, User, ChevronDown } from 'lucide-react';
import { ChatHeaderProps } from '@/types/chat.types';
import { signOut, useSession } from 'next-auth/react';
import BackendSelector from '@/components/ui/BackendSelector';
import { getActiveBackend } from '@/lib/backend-config';

export function ChatHeader({ 
  title, 
  onToggleSidebar, 
  onOpenSettings, 
  currentModel = 'gemini', 
  onModelChange 
}: ChatHeaderProps) {
  const t = useTranslations('chat');
  const { data: session } = useSession();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [activeBackend, setActiveBackend] = useState<'n8n' | 'python'>('n8n');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const modelDropdownRef = useRef<HTMLDivElement>(null);
  
  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(event.target as Node)) {
        setShowModelDropdown(false);
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Actualizar el backend activo cuando cambie
  useEffect(() => {
    const backend = getActiveBackend();
    setActiveBackend(backend);
  }, []);

  // Escuchar cambios en localStorage para el backend
  useEffect(() => {
    const handleStorageChange = () => {
      const backend = getActiveBackend();
      setActiveBackend(backend);
    };

    window.addEventListener('storage', handleStorageChange);
    
    // También escuchar cambios en el backend usando un intervalo
    const interval = setInterval(() => {
      const backend = getActiveBackend();
      setActiveBackend(backend);
    }, 500);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);
  
  // Handle logout
  const handleLogout = async () => {
    setShowDropdown(false);
    // Use the current locale from the URL for the redirect
    const locale = window.location.pathname.split('/')[1];
    await signOut({ callbackUrl: `/${locale}/login` });
  };

  // Solo mostrar el selector de modelo si el backend es n8n
  const canChangeModel = activeBackend === 'n8n';
  
  return (
    <header className="border-b border-gray-800 bg-black sticky top-0 z-10 shadow-lg">
      <div className="flex items-center justify-between h-16 px-4 gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-gray-400 hover:bg-gray-900 hover:text-white lg:hidden transition-all flex-shrink-0"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle sidebar</span>
          </button>
          <h1 className="text-lg font-bold text-white tracking-tight truncate">{title}</h1>
        </div>
          
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Selector de modelo - Solo visible cuando se usa n8n */}
          {onModelChange && canChangeModel && (
            <div className="relative" ref={modelDropdownRef}>
              <button 
                onClick={() => setShowModelDropdown(!showModelDropdown)}
                className="flex items-center px-3 py-2 text-xs font-semibold rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white transition-all whitespace-nowrap"
              >
                <span className="mr-1">{currentModel === 'gemini' ? t('settings.modelGemini') : t('settings.modelOpenAI')}</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              
              {showModelDropdown && (
                <div className="absolute left-0 mt-2 w-40 bg-gray-950 rounded-xl shadow-2xl py-2 z-10 border border-gray-800">
                  <button
                    onClick={() => {
                      if (onModelChange) onModelChange('gemini');
                      setShowModelDropdown(false);
                    }}
                    className={`block w-full text-left px-4 py-3 text-sm font-medium transition-all ${
                      currentModel === 'gemini' 
                        ? 'bg-purple-600 text-white' 
                        : 'text-gray-300 hover:bg-gray-900'
                    }`}
                  >
                    {t('settings.modelGemini')}
                  </button>
                  <button
                    onClick={() => {
                      if (onModelChange) onModelChange('openai');
                      setShowModelDropdown(false);
                    }}
                    className={`block w-full text-left px-4 py-3 text-sm font-medium transition-all ${
                      currentModel === 'openai' 
                        ? 'bg-purple-600 text-white' 
                        : 'text-gray-300 hover:bg-gray-900'
                    }`}
                  >
                    {t('settings.modelOpenAI')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Selector de modelo deshabilitado cuando se usa Python */}
          {onModelChange && !canChangeModel && (
            <div className="flex items-center px-3 py-2 text-xs font-semibold rounded-lg bg-gray-900 border border-gray-800 text-gray-500 cursor-not-allowed opacity-50 whitespace-nowrap">
              <span className="mr-1">{currentModel === 'gemini' ? t('settings.modelGemini') : t('settings.modelOpenAI')}</span>
              <ChevronDown className="h-3 w-3" />
            </div>
          )}
          
          {/* Selector de Backend */}
          <div className="flex-shrink-0">
            <BackendSelector />
          </div>
          
          {session?.user && (
            <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-900 rounded-lg border border-gray-800 max-w-[150px]">
              <User className="h-4 w-4 text-purple-400 flex-shrink-0" />
              <span className="text-xs font-medium text-white truncate">
                {session.user.name || session.user.email}
              </span>
            </div>
          )}
          
          <div className="relative flex-shrink-0" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-2 rounded-lg text-gray-400 hover:bg-gray-900 hover:text-white transition-all"
              data-testid="settings-button"
            >
              <Settings className="h-5 w-5" />
              <span className="sr-only">{t('settings.title')}</span>
            </button>
            
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-950 rounded-xl shadow-2xl py-2 z-10 border border-gray-800">
                <button
                  onClick={onOpenSettings}
                  className="block w-full text-left px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-900 transition-all"
                >
                  {t('settings.title')}
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-gray-900 transition-all flex items-center"
                  data-testid="logout-button"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  {t('settings.logout') || 'Cerrar sesión'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

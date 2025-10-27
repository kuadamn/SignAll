'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/languageContext';

type User = {
  id: string;
  email: string;
  username: string;
  role: 'user' | 'admin';
};

type MainMenuProps = {
  user: User;
  onStartLearning: () => void;
  onProgressDashboard: () => void;
  onSettings: () => void;
  onAbout: () => void;
  onAdmin: () => void;
  onTutorial?: () => void;
  onBackToHome: () => void;
  onLogout: () => void;
};

export default function MainMenu({ user, onStartLearning, onProgressDashboard, onSettings, onAbout, onAdmin, onTutorial, onBackToHome, onLogout }: MainMenuProps) {
  const { language, setLanguage, t } = useLanguage();
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ms' : 'en');
    setShowLanguageDropdown(false);
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-gradient)' }}>
      {/* Unified Header */}
      <div className="w-full bg-black/30 backdrop-blur-md border-b border-white/20 px-6 py-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Left Side - Branding and Language */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg purple-gradient shadow-lg glow border border-white/20" />
              <span className="text-lg font-semibold tracking-tight text-white drop-shadow-lg">SignAll</span>
            </div>
            <div className="relative">
              <button
                onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                className="flex items-center gap-3 hover:bg-white/20 rounded-lg px-3 py-2 transition-all duration-300 bg-black/20 border border-white/20 backdrop-blur-sm"
              >
                <div className="w-6 h-6 bg-white/30 rounded-full flex items-center justify-center glow border border-white/20">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-white font-medium">{language === 'en' ? 'English' : 'Bahasa Malaysia'}</span>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Language Dropdown */}
              {showLanguageDropdown && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-gray-800/95 backdrop-blur-md border border-white/20 rounded-lg shadow-lg z-50">
                  <button
                    onClick={() => {
                      setLanguage('en');
                      setShowLanguageDropdown(false);
                    }}
                    className={`w-full px-4 py-3 text-left text-white hover:bg-white/10 transition-colors flex items-center gap-3 ${
                      language === 'en' ? 'bg-white/10' : ''
                    }`}
                  >
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">EN</span>
                    </div>
                    <span>English</span>
                  </button>
                  <button
                    onClick={() => {
                      setLanguage('ms');
                      setShowLanguageDropdown(false);
                    }}
                    className={`w-full px-4 py-3 text-left text-white hover:bg-white/10 transition-colors flex items-center gap-3 ${
                      language === 'ms' ? 'bg-white/10' : ''
                    }`}
                  >
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">MS</span>
                    </div>
                    <span>Bahasa Malaysia</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Side - Navigation and User Info */}
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToHome}
              className="flex items-center gap-2 px-4 py-2 text-sm text-white hover:text-white transition-all duration-300 border border-white/30 rounded-lg hover:border-white/50 bg-black/40 hover:bg-black/60 backdrop-blur-sm shadow-lg hover:shadow-xl"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              {t('backToHome')}
            </button>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-2 bg-black/40 rounded-lg border border-white/30 backdrop-blur-sm shadow-lg">
                <div className="w-6 h-6 purple-gradient-reverse rounded-full flex items-center justify-center glow border border-white/20">
                  <span className="text-xs font-semibold text-white">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-white font-medium">{t('welcome')}, {user.username}</span>
                  {user.role === 'admin' && (
                    <span className="px-2 py-1 bg-[#6813DE] text-xs font-semibold text-white rounded-full glow border border-white/20">
                      {t('admin')}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={onLogout}
                className="px-3 py-2 text-sm text-white bg-red-600/80 hover:bg-red-600 transition-all duration-300 border border-red-500/50 rounded-lg hover:border-red-400 shadow-lg hover:shadow-xl backdrop-blur-sm"
              >
                {t('logout')}
              </button>
            </div>
            
            <nav className="hidden sm:flex items-center gap-4 text-sm">
              <a href="#demo" className="text-white hover:text-[#D4B4FF] transition-colors font-medium drop-shadow-sm">{t('demo')}</a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="text-white hover:text-[#D4B4FF] transition-colors font-medium drop-shadow-sm">{t('github')}</a>
            </nav>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6">
        <div className="text-center mb-12 slide-in">
          <h1 className="text-6xl md:text-7xl font-bold mb-4">
            <span className="text-gradient">Sign</span>
            <span className="text-white">All</span>
          </h1>
          <p className="text-xl md:text-2xl text-purple-800 dark:text-purple-200 font-medium">
            {t('learnBIM')}
          </p>
        </div>

        {/* Menu Buttons */}
        <div className="space-y-4 w-full max-w-sm fade-in">
          <button
            onClick={onStartLearning}
            className="w-full btn-primary py-4 px-8 text-lg font-semibold hover-lift hover-glow shadow-lg hover:shadow-xl"
          >
            {t('startLearning')}
          </button>
          
          <button
            onClick={onProgressDashboard}
            className="w-full btn-primary py-4 px-8 text-lg font-semibold hover-lift hover-glow shadow-lg hover:shadow-xl"
          >
            {t('progressDashboard')}
          </button>
          
          <button
            onClick={onSettings}
            className="w-full btn-primary py-4 px-8 text-lg font-semibold hover-lift hover-glow shadow-lg hover:shadow-xl"
          >
            {t('settings')}
          </button>
          
          <button
            onClick={onAbout}
            className="w-full btn-primary py-4 px-8 text-lg font-semibold hover-lift hover-glow shadow-lg hover:shadow-xl"
          >
            {t('about')}
          </button>
          
          {onTutorial && (
            <button
              onClick={onTutorial}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
            >
              📚 Take Tutorial
            </button>
          )}
          
          {user.role === 'admin' && (
            <button
              onClick={onAdmin}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 border-2 border-gray-500 hover:border-gray-400"
            >
              {t('viewDatabase')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

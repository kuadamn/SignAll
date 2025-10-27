'use client';

import { useEffect } from 'react';
import { applyTheme, applyLanguage } from '@/lib/settingsUtils';

type ThemeProviderProps = {
  userId: string;
  children: React.ReactNode;
};

export default function ThemeProvider({ userId, children }: ThemeProviderProps) {
  useEffect(() => {
    // Apply theme and language on mount
    applyTheme(userId);
    applyLanguage(userId);
    
    // Listen for system theme changes when using auto theme
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleThemeChange = () => {
      applyTheme(userId);
    };
    
    mediaQuery.addEventListener('change', handleThemeChange);
    
    return () => {
      mediaQuery.removeEventListener('change', handleThemeChange);
    };
  }, [userId]);

  return <>{children}</>;
}

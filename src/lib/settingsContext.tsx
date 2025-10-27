'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getUserSettings, type UserSettings } from './userSettings';

type SettingsContextType = {
  settings: UserSettings | null;
  isLoading: boolean;
  updateSetting: (key: keyof Omit<UserSettings, 'userId' | 'createdAt' | 'updatedAt'>, value: any) => void;
};

const SettingsContext = createContext<SettingsContextType | null>(null);

export function SettingsProvider({ children, userId }: { children: React.ReactNode; userId: string }) {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSettings = () => {
      const userSettings = getUserSettings(userId);
      setSettings(userSettings);
      setIsLoading(false);
    };

    loadSettings();
  }, [userId]);

  const updateSetting = (key: keyof Omit<UserSettings, 'userId' | 'createdAt' | 'updatedAt'>, value: any) => {
    if (settings) {
      setSettings({
        ...settings,
        [key]: value
      });
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, isLoading, updateSetting }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

// Utility functions to get specific settings
export function useCameraSettings() {
  const { settings } = useSettings();
  return {
    autoStart: settings?.cameraAutoStart ?? false,
    quality: settings?.cameraQuality ?? 'medium',
  };
}

export function useGameSettings() {
  const { settings } = useSettings();
  return {
    timeLimit: settings?.gameTimeLimit ?? 30,
    sensitivity: settings?.gestureDetectionSensitivity ?? 'medium',
  };
}

export function useNotificationSettings() {
  const { settings } = useSettings();
  return {
    levelUp: settings?.levelUpNotifications ?? true,
    achievements: settings?.achievementNotifications ?? true,
    sound: settings?.soundEnabled ?? true,
  };
}

export function usePrivacySettings() {
  const { settings } = useSettings();
  return {
    saveProgress: settings?.saveLearningProgress ?? true,
    allowAnalytics: settings?.allowAnalytics ?? false,
  };
}

export function useAppSettings() {
  const { settings } = useSettings();
  return {
    theme: settings?.theme ?? 'dark',
    language: settings?.language ?? 'en',
  };
}

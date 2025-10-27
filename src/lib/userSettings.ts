export type UserSettings = {
  userId: string;
  // Camera Settings
  cameraAutoStart: boolean;
  cameraQuality: 'low' | 'medium' | 'high';
  // Game Settings
  gameTimeLimit: number; // in seconds
  gestureDetectionSensitivity: 'low' | 'medium' | 'high';
  // Notification Settings
  levelUpNotifications: boolean;
  achievementNotifications: boolean;
  soundEnabled: boolean;
  // Privacy Settings
  saveLearningProgress: boolean;
  allowAnalytics: boolean;
  // App Settings
  theme: 'dark' | 'light' | 'auto';
  language: 'en' | 'es' | 'fr';
  // Timestamps
  createdAt: number;
  updatedAt: number;
};

const SETTINGS_STORAGE_KEY = 'SignAll-user-settings';

// Default settings for new users
export const DEFAULT_SETTINGS: Omit<UserSettings, 'userId' | 'createdAt' | 'updatedAt'> = {
  // Camera Settings
  cameraAutoStart: false,
  cameraQuality: 'medium',
  // Game Settings
  gameTimeLimit: 30, // 30 seconds default
  gestureDetectionSensitivity: 'medium',
  // Notification Settings
  levelUpNotifications: true,
  achievementNotifications: true,
  soundEnabled: true,
  // Privacy Settings
  saveLearningProgress: true,
  allowAnalytics: false,
  // App Settings
  theme: 'dark',
  language: 'en',
};

// Get all user settings from localStorage
export function getAllUserSettings(): UserSettings[] {
  try {
    const data = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading user settings:', error);
    return [];
  }
}

// Save all user settings to localStorage
export function saveAllUserSettings(settings: UserSettings[]): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving user settings:', error);
  }
}

// Get settings for a specific user
export function getUserSettings(userId: string): UserSettings | null {
  const allSettings = getAllUserSettings();
  return allSettings.find(settings => settings.userId === userId) || null;
}

// Save or update user settings
export function saveUserSettings(settings: UserSettings): void {
  const allSettings = getAllUserSettings();
  const existingIndex = allSettings.findIndex(s => s.userId === settings.userId);
  
  if (existingIndex >= 0) {
    // Update existing settings
    allSettings[existingIndex] = {
      ...settings,
      updatedAt: Date.now()
    };
  } else {
    // Add new settings
    allSettings.push({
      ...settings,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  }
  
  saveAllUserSettings(allSettings);
}

// Create default settings for a new user
export function createDefaultUserSettings(userId: string): UserSettings {
  const now = Date.now();
  return {
    userId,
    ...DEFAULT_SETTINGS,
    createdAt: now,
    updatedAt: now
  };
}

// Update specific setting for a user
export function updateUserSetting(
  userId: string, 
  key: keyof Omit<UserSettings, 'userId' | 'createdAt' | 'updatedAt'>, 
  value: any
): void {
  const currentSettings = getUserSettings(userId);
  
  if (currentSettings) {
    const updatedSettings = {
      ...currentSettings,
      [key]: value,
      updatedAt: Date.now()
    };
    saveUserSettings(updatedSettings);
  } else {
    // Create new settings with the updated value
    const newSettings = createDefaultUserSettings(userId);
    newSettings[key] = value;
    saveUserSettings(newSettings);
  }
}

// Get a specific setting value for a user
export function getUserSetting(
  userId: string, 
  key: keyof Omit<UserSettings, 'userId' | 'createdAt' | 'updatedAt'>
): any {
  const settings = getUserSettings(userId);
  return settings ? settings[key] : DEFAULT_SETTINGS[key];
}

// Clear all settings (for testing)
export function clearAllUserSettings(): void {
  localStorage.removeItem(SETTINGS_STORAGE_KEY);
}

// Export settings for backup
export function exportUserSettings(userId: string): string {
  const settings = getUserSettings(userId);
  return settings ? JSON.stringify(settings, null, 2) : '';
}

// Import settings from backup
export function importUserSettings(userId: string, settingsJson: string): boolean {
  try {
    const settings = JSON.parse(settingsJson) as UserSettings;
    settings.userId = userId; // Ensure correct user ID
    settings.updatedAt = Date.now();
    saveUserSettings(settings);
    return true;
  } catch (error) {
    console.error('Error importing user settings:', error);
    return false;
  }
}

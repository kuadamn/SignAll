'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/languageContext';
import { 
  getUserSettings, 
  saveUserSettings, 
  createDefaultUserSettings,
  type UserSettings 
} from '@/lib/userSettings';
import { applyTheme, applyLanguage } from '@/lib/settingsUtils';

type User = {
  id: string;
  email: string;
  username: string;
};

type SettingsProps = {
  user: User;
  onBack: () => void;
};

export default function Settings({ user, onBack }: SettingsProps) {
  const { t } = useLanguage();
  
  // Settings state
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load user settings on component mount
  useEffect(() => {
    const loadSettings = () => {
      let userSettings = getUserSettings(user.id);
      
      if (!userSettings) {
        // Create default settings for new user
        userSettings = createDefaultUserSettings(user.id);
        saveUserSettings(userSettings);
      }
      
      setSettings(userSettings);
      setIsLoading(false);
    };

    loadSettings();
  }, [user.id]);

  // Handle setting changes
  const handleSettingChange = (key: keyof Omit<UserSettings, 'userId' | 'createdAt' | 'updatedAt'>, value: any) => {
    if (settings) {
      setSettings({
        ...settings,
        [key]: value
      });
      setHasChanges(true);
    }
  };

  // Save settings
  const handleSave = async () => {
    if (!settings) return;
    
    setIsSaving(true);
    try {
      saveUserSettings(settings);
      
      // Apply theme and language changes immediately
      applyTheme(user.id);
      applyLanguage(user.id);
      
      setHasChanges(false);
      // Show success message (you could add a toast notification here)
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel changes
  const handleCancel = () => {
    if (hasChanges) {
      const confirmCancel = window.confirm('Are you sure you want to cancel? All unsaved changes will be lost.');
      if (confirmCancel) {
        // Reload original settings
        const originalSettings = getUserSettings(user.id);
        if (originalSettings) {
          setSettings(originalSettings);
          setHasChanges(false);
        }
        onBack();
      }
    } else {
      onBack();
    }
  };
  
  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚙️</div>
          <h2 className="text-2xl font-semibold text-white mb-2">Loading Settings...</h2>
          <p className="text-gray-300">Please wait while we load your preferences.</p>
        </div>
      </div>
    );
  }

  // No settings loaded
  if (!settings) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-semibold text-white mb-2">Error Loading Settings</h2>
          <p className="text-gray-300 mb-4">Unable to load your settings. Please try again.</p>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-primary" style={{ background: 'var(--bg-gradient)' }}>
      {/* Header */}
      <div className="w-full bg-black/30 backdrop-blur-md border-b border-white/20 px-6 py-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>{t('backToMenu')}</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-white">{t('welcome')}, {user.username}</span>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-sm font-semibold text-white">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-primary mb-8">{t('settings')}</h1>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Camera Settings */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 glass bg-secondary border-primary shadow-theme-md">
            <h2 className="text-xl font-semibold text-primary mb-4">Camera Settings</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-secondary">Auto-start camera</span>
                <input 
                  type="checkbox" 
                  checked={settings.cameraAutoStart}
                  onChange={(e) => handleSettingChange('cameraAutoStart', e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-2">Camera Quality</label>
                <select 
                  value={settings.cameraQuality}
                  onChange={(e) => handleSettingChange('cameraQuality', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="low">Low (Faster)</option>
                  <option value="medium">Medium (Balanced)</option>
                  <option value="high">High (Best Quality)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Game Settings */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 glass bg-secondary border-primary shadow-theme-md">
            <h2 className="text-xl font-semibold text-primary mb-4">Game Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary mb-2">
                  Game Time Limit: {settings.gameTimeLimit} seconds
                </label>
                <input
                  type="range"
                  min="15"
                  max="120"
                  step="15"
                  value={settings.gameTimeLimit}
                  onChange={(e) => handleSettingChange('gameTimeLimit', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-secondary mt-1">
                  <span>15s</span>
                  <span>60s</span>
                  <span>120s</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-2">Gesture Detection Sensitivity</label>
                <select 
                  value={settings.gestureDetectionSensitivity}
                  onChange={(e) => handleSettingChange('gestureDetectionSensitivity', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="low">Low (Strict)</option>
                  <option value="medium">Medium (Balanced)</option>
                  <option value="high">High (Sensitive)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 glass bg-secondary border-primary shadow-theme-md">
            <h2 className="text-xl font-semibold text-primary mb-4">Notifications</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-secondary">Level-up notifications</span>
                <input 
                  type="checkbox" 
                  checked={settings.levelUpNotifications}
                  onChange={(e) => handleSettingChange('levelUpNotifications', e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded" 
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-secondary">Achievement notifications</span>
                <input 
                  type="checkbox" 
                  checked={settings.achievementNotifications}
                  onChange={(e) => handleSettingChange('achievementNotifications', e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded" 
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-secondary">Sound effects</span>
                <input 
                  type="checkbox" 
                  checked={settings.soundEnabled}
                  onChange={(e) => handleSettingChange('soundEnabled', e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded" 
                />
              </div>
            </div>
          </div>

          {/* Privacy & Data */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 glass bg-secondary border-primary shadow-theme-md">
            <h2 className="text-xl font-semibold text-primary mb-4">Privacy & Data</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-secondary">Save learning progress</span>
                <input 
                  type="checkbox" 
                  checked={settings.saveLearningProgress}
                  onChange={(e) => handleSettingChange('saveLearningProgress', e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded" 
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-secondary">Allow analytics</span>
                <input 
                  type="checkbox" 
                  checked={settings.allowAnalytics}
                  onChange={(e) => handleSettingChange('allowAnalytics', e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded" 
                />
              </div>
            </div>
          </div>

          {/* App Settings */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 glass bg-secondary border-primary shadow-theme-md">
            <h2 className="text-xl font-semibold text-primary mb-4">App Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary mb-2">Theme</label>
                <select 
                  value={settings.theme}
                  onChange={(e) => handleSettingChange('theme', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="auto">Auto</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-2">Language</label>
                <select 
                  value={settings.language}
                  onChange={(e) => handleSettingChange('language', e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Save/Cancel Buttons */}
        <div className="mt-8 flex justify-between items-center">
          <div className="text-sm text-gray-400">
            {hasChanges && (
              <span className="text-yellow-400">⚠️ You have unsaved changes</span>
            )}
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleCancel}
              className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
              className={`px-6 py-3 font-semibold rounded-lg transition-colors ${
                hasChanges && !isSaving
                  ? 'bg-purple-600 hover:bg-purple-700 text-white'
                  : 'bg-gray-500 text-gray-300 cursor-not-allowed'
              }`}
            >
              {isSaving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

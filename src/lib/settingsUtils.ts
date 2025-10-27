import { getUserSettings } from './userSettings';

// Camera settings utilities
export function getCameraConstraints(quality: 'low' | 'medium' | 'high') {
  const constraints = {
    video: {
      width: { ideal: 640 },
      height: { ideal: 480 },
      frameRate: { ideal: 30 }
    }
  };

  switch (quality) {
    case 'low':
      return {
        video: {
          width: { ideal: 320 },
          height: { ideal: 240 },
          frameRate: { ideal: 15 }
        }
      };
    case 'medium':
      return {
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 }
        }
      };
    case 'high':
      return {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 60 }
        }
      };
    default:
      return constraints;
  }
}

// Game settings utilities
export function getGameTimeLimit(userId: string): number {
  const settings = getUserSettings(userId);
  return settings?.gameTimeLimit ?? 30;
}

export function getGestureSensitivity(userId: string): number {
  const settings = getUserSettings(userId);
  const sensitivity = settings?.gestureDetectionSensitivity ?? 'medium';
  
  switch (sensitivity) {
    case 'low':
      return 0.8; // More strict, requires higher confidence
    case 'medium':
      return 0.6; // Balanced
    case 'high':
      return 0.4; // More sensitive, lower confidence threshold
    default:
      return 0.6;
  }
}

// Notification utilities
export function shouldShowLevelUpNotification(userId: string): boolean {
  const settings = getUserSettings(userId);
  return settings?.levelUpNotifications ?? true;
}

export function shouldShowAchievementNotification(userId: string): boolean {
  const settings = getUserSettings(userId);
  return settings?.achievementNotifications ?? true;
}

export function shouldPlaySound(userId: string): boolean {
  const settings = getUserSettings(userId);
  return settings?.soundEnabled ?? true;
}

// Privacy utilities
export function shouldSaveProgress(userId: string): boolean {
  const settings = getUserSettings(userId);
  return settings?.saveLearningProgress ?? true;
}

export function shouldAllowAnalytics(userId: string): boolean {
  const settings = getUserSettings(userId);
  return settings?.allowAnalytics ?? false;
}

// App utilities
export function getAppTheme(userId: string): 'dark' | 'light' | 'auto' {
  const settings = getUserSettings(userId);
  return settings?.theme ?? 'dark';
}

export function getAppLanguage(userId: string): string {
  const settings = getUserSettings(userId);
  return settings?.language ?? 'en';
}

// Camera auto-start utility
export function shouldAutoStartCamera(userId: string): boolean {
  const settings = getUserSettings(userId);
  return settings?.cameraAutoStart ?? false;
}

// Sound utilities
export function playNotificationSound(userId: string, soundType: 'levelup' | 'achievement' | 'success' | 'error' = 'success') {
  if (!shouldPlaySound(userId)) return;
  
  // Create audio context for sound effects
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  const frequencies = {
    levelup: [523, 659, 784], // C5, E5, G5
    achievement: [440, 554, 659], // A4, C#5, E5
    success: [523, 659], // C5, E5
    error: [220, 185] // A3, F#3
  };
  
  const frequency = frequencies[soundType];
  const duration = 0.2;
  
  frequency.forEach((freq, index) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime + index * 0.1);
    oscillator.stop(audioContext.currentTime + duration + index * 0.1);
  });
}

// Apply theme to document
export function applyTheme(userId: string) {
  const theme = getAppTheme(userId);
  const root = document.documentElement;
  
  // Remove existing theme classes
  root.classList.remove('dark', 'light');
  
  if (theme === 'auto') {
    // Use system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.toggle('dark', prefersDark);
  } else if (theme === 'dark') {
    root.classList.add('dark');
  } else if (theme === 'light') {
    root.classList.add('light');
  }
  
  // Update CSS custom properties for immediate effect
  updateThemeVariables(theme);
}

// Update CSS custom properties based on theme
function updateThemeVariables(theme: 'dark' | 'light' | 'auto') {
  const root = document.documentElement;
  
  if (theme === 'light') {
    // Light theme variables - clean and elegant
    root.style.setProperty('--background', '#ffffff');
    root.style.setProperty('--foreground', '#1a1a1a');
    root.style.setProperty('--card', '#fafafa');
    root.style.setProperty('--muted', '#4a4a4a');
    root.style.setProperty('--primary-purple', '#5b21b6');
    root.style.setProperty('--light-purple', '#8b5cf6');
    root.style.setProperty('--bg-gradient', 
      'radial-gradient(ellipse 80% 60% at 20% 30%, rgba(147, 51, 234, 0.4) 0%, transparent 50%), ' +
      'radial-gradient(ellipse 60% 80% at 70% 20%, rgba(236, 72, 153, 0.3) 0%, transparent 50%), ' +
      'radial-gradient(ellipse 100% 40% at 80% 80%, rgba(168, 85, 247, 0.2) 0%, transparent 60%), ' +
      'radial-gradient(ellipse 70% 70% at 40% 60%, rgba(251, 113, 133, 0.25) 0%, transparent 50%), ' +
      'radial-gradient(ellipse 90% 50% at 10% 80%, rgba(139, 92, 246, 0.15) 0%, transparent 40%), ' +
      'linear-gradient(135deg, #ffffff 0%, #faf7ff 100%)'
    );
    // Add light theme class for CSS targeting
    root.classList.add('light');
    root.classList.remove('dark');
  } else if (theme === 'dark') {
    // Dark theme variables
    root.style.setProperty('--background', '#0f172a');
    root.style.setProperty('--foreground', '#f8fafc');
    root.style.setProperty('--card', '#1e293b');
    root.style.setProperty('--muted', '#94a3b8');
    root.style.setProperty('--bg-gradient', 
      'radial-gradient(ellipse 80% 60% at 20% 30%, rgba(147, 51, 234, 0.6) 0%, transparent 50%), ' +
      'radial-gradient(ellipse 60% 80% at 70% 20%, rgba(236, 72, 153, 0.4) 0%, transparent 50%), ' +
      'radial-gradient(ellipse 100% 40% at 80% 80%, rgba(168, 85, 247, 0.4) 0%, transparent 60%), ' +
      'radial-gradient(ellipse 70% 70% at 40% 60%, rgba(251, 113, 133, 0.3) 0%, transparent 50%), ' +
      'radial-gradient(ellipse 90% 50% at 10% 80%, rgba(139, 92, 246, 0.25) 0%, transparent 40%), ' +
      'linear-gradient(135deg, #0f172a 0%, #1e0a3e 100%)'
    );
    // Add dark theme class for CSS targeting
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    // Auto theme - use system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      root.style.setProperty('--background', '#0f172a');
      root.style.setProperty('--foreground', '#f8fafc');
      root.style.setProperty('--card', '#1e293b');
      root.style.setProperty('--muted', '#94a3b8');
      root.style.setProperty('--bg-gradient', 
        'radial-gradient(ellipse 80% 60% at 20% 30%, rgba(147, 51, 234, 0.6) 0%, transparent 50%), ' +
        'radial-gradient(ellipse 60% 80% at 70% 20%, rgba(236, 72, 153, 0.4) 0%, transparent 50%), ' +
        'radial-gradient(ellipse 100% 40% at 80% 80%, rgba(168, 85, 247, 0.4) 0%, transparent 60%), ' +
        'radial-gradient(ellipse 70% 70% at 40% 60%, rgba(251, 113, 133, 0.3) 0%, transparent 50%), ' +
        'radial-gradient(ellipse 90% 50% at 10% 80%, rgba(139, 92, 246, 0.25) 0%, transparent 40%), ' +
        'linear-gradient(135deg, #0f172a 0%, #1e0a3e 100%)'
      );
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.style.setProperty('--background', '#ffffff');
      root.style.setProperty('--foreground', '#1a1a1a');
      root.style.setProperty('--card', '#fafafa');
      root.style.setProperty('--muted', '#4a4a4a');
      root.style.setProperty('--primary-purple', '#5b21b6');
      root.style.setProperty('--light-purple', '#8b5cf6');
      root.style.setProperty('--bg-gradient', 
        'radial-gradient(ellipse 80% 60% at 20% 30%, rgba(147, 51, 234, 0.4) 0%, transparent 50%), ' +
        'radial-gradient(ellipse 60% 80% at 70% 20%, rgba(236, 72, 153, 0.3) 0%, transparent 50%), ' +
        'radial-gradient(ellipse 100% 40% at 80% 80%, rgba(168, 85, 247, 0.2) 0%, transparent 60%), ' +
        'radial-gradient(ellipse 70% 70% at 40% 60%, rgba(251, 113, 133, 0.25) 0%, transparent 50%), ' +
        'radial-gradient(ellipse 90% 50% at 10% 80%, rgba(139, 92, 246, 0.15) 0%, transparent 40%), ' +
        'linear-gradient(135deg, #ffffff 0%, #faf7ff 100%)'
      );
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }
}

// Apply language to document
export function applyLanguage(userId: string) {
  const language = getAppLanguage(userId);
  document.documentElement.lang = language;
}

// Default Gestures System
// This module handles the initialization of default gestures including Malaysian Sign Language

import { GestureData } from './gestureDatabase-client';

// Stub functions for client-side compatibility
function checkMalaysianGesturesImported(): boolean {
  return false; // Client-side stub
}

function getMalaysianGestureStats(): any {
  return { total: 0, letters: 0, words: 0, numbers: 0 }; // Client-side stub
}

async function importMalaysianSignLanguageAsDefault(): Promise<GestureData[]> {
  return []; // Client-side stub
}

export interface DefaultGestureStats {
  malaysianGestures: {
    imported: boolean;
    total: number;
    letters: number;
    words: number;
    numbers: number;
  };
  systemGestures: {
    total: number;
    levels: Record<number, number>;
  };
}

/**
 * Initialize default gestures for the system
 * This should be called when the application starts
 */
export async function initializeDefaultGestures(): Promise<DefaultGestureStats> {
  console.log('Initializing default gestures...');
  
  const stats: DefaultGestureStats = {
    malaysianGestures: {
      imported: false,
      total: 0,
      letters: 0,
      words: 0,
      numbers: 0
    },
    systemGestures: {
      total: 0,
      levels: {}
    }
  };

  try {
    // Check if Malaysian Sign Language gestures are already imported
    const isMalaysianImported = checkMalaysianGesturesImported();
    stats.malaysianGestures.imported = isMalaysianImported;

    if (isMalaysianImported) {
      // Get existing Malaysian gesture stats
      const malaysianStats = getMalaysianGestureStats();
      stats.malaysianGestures = {
        imported: true,
        ...malaysianStats
      };
      console.log('Malaysian Sign Language gestures already imported:', malaysianStats);
    } else {
      // Import Malaysian Sign Language gestures as default
      console.log('Importing Malaysian Sign Language gestures as default...');
      const importedGestures = await importMalaysianSignLanguageAsDefault();
      
      stats.malaysianGestures = {
        imported: true,
        total: importedGestures.length,
        letters: importedGestures.filter(g => g.letter && g.letter.length === 1 && /[A-Z]/.test(g.letter)).length,
        words: importedGestures.filter(g => g.word && g.word.length > 1).length,
        numbers: importedGestures.filter(g => g.letter && /[0-9]/.test(g.letter)).length
      };
      
      console.log('Successfully imported Malaysian Sign Language gestures:', stats.malaysianGestures);
    }

    // Get system gesture stats
    stats.systemGestures = await getSystemGestureStats();

    console.log('Default gestures initialization completed:', stats);
    return stats;
  } catch (error) {
    console.error('Failed to initialize default gestures:', error);
    return stats;
  }
}

/**
 * Get statistics about system gestures
 */
async function getSystemGestureStats(): Promise<{ total: number; levels: Record<number, number> }> {
  try {
    const stored = localStorage.getItem('SignAll-gestures');
    if (stored) {
      const gestures: GestureData[] = JSON.parse(stored);
      const activeGestures = gestures.filter(g => g.isActive);
      
      const levels: Record<number, number> = {};
      activeGestures.forEach(gesture => {
        levels[gesture.level] = (levels[gesture.level] || 0) + 1;
      });

      return {
        total: activeGestures.length,
        levels
      };
    }
  } catch (error) {
    console.error('Error getting system gesture stats:', error);
  }

  return { total: 0, levels: {} };
}

/**
 * Check if default gestures are properly initialized
 */
export function checkDefaultGesturesInitialized(): boolean {
  try {
    const stored = localStorage.getItem('SignAll-gestures');
    if (stored) {
      const gestures: GestureData[] = JSON.parse(stored);
      const activeGestures = gestures.filter(g => g.isActive);
      
      // Check if we have at least some basic gestures
      return activeGestures.length > 0;
    }
  } catch (error) {
    console.error('Error checking default gestures:', error);
  }
  
  return false;
}

/**
 * Get comprehensive gesture statistics
 */
export async function getGestureStatistics(): Promise<DefaultGestureStats> {
  const stats: DefaultGestureStats = {
    malaysianGestures: {
      imported: false,
      total: 0,
      letters: 0,
      words: 0,
      numbers: 0
    },
    systemGestures: {
      total: 0,
      levels: {}
    }
  };

  try {
    // Get Malaysian gesture stats
    const isMalaysianImported = checkMalaysianGesturesImported();
    if (isMalaysianImported) {
      const malaysianStats = getMalaysianGestureStats();
      stats.malaysianGestures = {
        imported: true,
        ...malaysianStats
      };
    }

    // Get system gesture stats
    stats.systemGestures = await getSystemGestureStats();

    return stats;
  } catch (error) {
    console.error('Error getting gesture statistics:', error);
    return stats;
  }
}

/**
 * Force re-initialization of default gestures
 * This will clear existing Malaysian gestures and re-import them
 */
export async function reinitializeDefaultGestures(): Promise<DefaultGestureStats> {
  console.log('Re-initializing default gestures...');
  
  try {
    // Clear existing Malaysian gestures
    const stored = localStorage.getItem('SignAll-gestures');
    if (stored) {
      const gestures: GestureData[] = JSON.parse(stored);
      const filteredGestures = gestures.filter(gesture => 
        !gesture.description?.includes('Malaysian Sign Language')
      );
      localStorage.setItem('SignAll-gestures', JSON.stringify(filteredGestures));
      console.log('Cleared existing Malaysian gestures');
    }

    // Re-initialize
    return await initializeDefaultGestures();
  } catch (error) {
    console.error('Failed to re-initialize default gestures:', error);
    return await getGestureStatistics();
  }
}

/**
 * Auto-initialize default gestures on app start
 * This function should be called when the application loads
 * Note: This is a client-side stub that doesn't perform actual initialization
 */
export function autoInitializeDefaultGestures(): void {
  // Only run in browser environment
  if (typeof window === 'undefined') return;

  // Check if we've already initialized today
  const lastInit = localStorage.getItem('SignAll-last-init');
  const today = new Date().toDateString();
  
  if (lastInit === today) {
    console.log('Default gestures already initialized today');
    return;
  }

  // For client-side, we just mark as initialized
  // The actual initialization should be done server-side or via admin panel
  console.log('Default gestures initialization skipped on client-side');
  localStorage.setItem('SignAll-last-init', today);
}

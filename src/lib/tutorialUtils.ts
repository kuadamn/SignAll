// Tutorial Utilities
// This module handles tutorial state and tracking for new users

export interface TutorialState {
  hasCompletedTutorial: boolean;
  completedAt?: Date;
  skippedAt?: Date;
  userId: string;
}

/**
 * Check if a user has completed the tutorial
 */
export function hasUserCompletedTutorial(userId: string): boolean {
  try {
    const tutorialData = localStorage.getItem(`SignAll-tutorial-${userId}`);
    if (tutorialData) {
      const state: TutorialState = JSON.parse(tutorialData);
      return state.hasCompletedTutorial;
    }
  } catch (error) {
    console.error('Error checking tutorial completion:', error);
  }
  return false;
}

/**
 * Mark tutorial as completed for a user
 */
export function markTutorialCompleted(userId: string): void {
  try {
    const tutorialState: TutorialState = {
      hasCompletedTutorial: true,
      completedAt: new Date(),
      userId
    };
    
    localStorage.setItem(`SignAll-tutorial-${userId}`, JSON.stringify(tutorialState));
    console.log('Tutorial marked as completed for user:', userId);
  } catch (error) {
    console.error('Error marking tutorial as completed:', error);
  }
}

/**
 * Mark tutorial as skipped for a user
 */
export function markTutorialSkipped(userId: string): void {
  try {
    const tutorialState: TutorialState = {
      hasCompletedTutorial: false,
      skippedAt: new Date(),
      userId
    };
    
    localStorage.setItem(`SignAll-tutorial-${userId}`, JSON.stringify(tutorialState));
    console.log('Tutorial marked as skipped for user:', userId);
  } catch (error) {
    console.error('Error marking tutorial as skipped:', error);
  }
}

/**
 * Get tutorial state for a user
 */
export function getTutorialState(userId: string): TutorialState | null {
  try {
    const tutorialData = localStorage.getItem(`SignAll-tutorial-${userId}`);
    if (tutorialData) {
      const state: TutorialState = JSON.parse(tutorialData);
      return {
        ...state,
        completedAt: state.completedAt ? new Date(state.completedAt) : undefined,
        skippedAt: state.skippedAt ? new Date(state.skippedAt) : undefined
      };
    }
  } catch (error) {
    console.error('Error getting tutorial state:', error);
  }
  return null;
}

/**
 * Reset tutorial state for a user (for testing or re-taking tutorial)
 */
export function resetTutorialState(userId: string): void {
  try {
    localStorage.removeItem(`SignAll-tutorial-${userId}`);
    console.log('Tutorial state reset for user:', userId);
  } catch (error) {
    console.error('Error resetting tutorial state:', error);
  }
}

/**
 * Check if user should see tutorial (new user or hasn't completed)
 */
export function shouldShowTutorial(userId: string): boolean {
  return !hasUserCompletedTutorial(userId);
}

/**
 * Get tutorial statistics for admin purposes
 */
export function getTutorialStats(): {
  totalUsers: number;
  completedTutorial: number;
  skippedTutorial: number;
  completionRate: number;
} {
  try {
    const allKeys = Object.keys(localStorage);
    const tutorialKeys = allKeys.filter(key => key.startsWith('SignAll-tutorial-'));
    
    let totalUsers = 0;
    let completedTutorial = 0;
    let skippedTutorial = 0;
    
    tutorialKeys.forEach(key => {
      try {
        const tutorialData = localStorage.getItem(key);
        if (tutorialData) {
          const state: TutorialState = JSON.parse(tutorialData);
          totalUsers++;
          
          if (state.hasCompletedTutorial) {
            completedTutorial++;
          } else if (state.skippedAt) {
            skippedTutorial++;
          }
        }
      } catch (error) {
        console.error('Error parsing tutorial data for key:', key, error);
      }
    });
    
    const completionRate = totalUsers > 0 ? (completedTutorial / totalUsers) * 100 : 0;
    
    return {
      totalUsers,
      completedTutorial,
      skippedTutorial,
      completionRate: Math.round(completionRate * 100) / 100
    };
  } catch (error) {
    console.error('Error getting tutorial stats:', error);
    return {
      totalUsers: 0,
      completedTutorial: 0,
      skippedTutorial: 0,
      completionRate: 0
    };
  }
}

/**
 * Check if this is a first-time user (no tutorial data exists)
 */
export function isFirstTimeUser(userId: string): boolean {
  try {
    const tutorialData = localStorage.getItem(`SignAll-tutorial-${userId}`);
    return !tutorialData;
  } catch (error) {
    console.error('Error checking if first-time user:', error);
    return true; // Assume first-time if error
  }
}

/**
 * Get all tutorial states (for admin dashboard)
 */
export function getAllTutorialStates(): TutorialState[] {
  try {
    const allKeys = Object.keys(localStorage);
    const tutorialKeys = allKeys.filter(key => key.startsWith('SignAll-tutorial-'));
    
    const states: TutorialState[] = [];
    
    tutorialKeys.forEach(key => {
      try {
        const tutorialData = localStorage.getItem(key);
        if (tutorialData) {
          const state: TutorialState = JSON.parse(tutorialData);
          states.push({
            ...state,
            completedAt: state.completedAt ? new Date(state.completedAt) : undefined,
            skippedAt: state.skippedAt ? new Date(state.skippedAt) : undefined
          });
        }
      } catch (error) {
        console.error('Error parsing tutorial data for key:', key, error);
      }
    });
    
    return states;
  } catch (error) {
    console.error('Error getting all tutorial states:', error);
    return [];
  }
}


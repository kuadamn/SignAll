import { 
  calculateLevelCompletionXP, 
  addXPToUser, 
  calculateLevelFromXP,
  type XPCalculation 
} from './levelingSystem';

export type LevelCompletionStats = {
  level: number;
  totalPoints: number;
  timeTaken: number; // in seconds
  averageTimePerGesture: number; // in seconds
  mostAccurateGesture: string;
  accuracyPercentage: number;
  totalGestures: number;
  correctGestures: number;
  completedAt: number; // timestamp
  userId: string;
  // XP data
  xpEarned: number;
  leveledUp: boolean;
  newLevel?: number;
};

export type UserProgress = {
  userId: string;
  totalGesturesLearned: number;
  averageAccuracy: number;
  totalTimeSpent: number; // in minutes
  streakDays: number;
  levelCompletions: LevelCompletionStats[];
  lastActivity: number; // timestamp
  // Leveling system
  totalXP: number;
  currentLevel: number;
  levelHistory: Array<{
    level: number;
    xpEarned: number;
    completedAt: number;
    leveledUp: boolean;
  }>;
};

const PROGRESS_STORAGE_KEY = 'SignAll-progress-data';

// Get all progress data from localStorage
export function getProgressData(): UserProgress[] {
  try {
    const data = localStorage.getItem(PROGRESS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading progress data:', error);
    return [];
  }
}

// Save progress data to localStorage
export function saveProgressData(data: UserProgress[]): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving progress data:', error);
  }
}

// Get progress data for a specific user
export function getUserProgress(userId: string): UserProgress | null {
  const allProgress = getProgressData();
  return allProgress.find(progress => progress.userId === userId) || null;
}

// Save level completion statistics
export function saveLevelCompletion(stats: LevelCompletionStats): { leveledUp: boolean; newLevel?: number; oldLevel: number } {
  const allProgress = getProgressData();
  let userProgress = getUserProgress(stats.userId);
  
  if (!userProgress) {
    // Create new user progress
    userProgress = {
      userId: stats.userId,
      totalGesturesLearned: 0,
      averageAccuracy: 0,
      totalTimeSpent: 0,
      streakDays: 0,
      levelCompletions: [],
      lastActivity: Date.now(),
      totalXP: 0,
      currentLevel: 1,
      levelHistory: []
    };
    allProgress.push(userProgress);
  }

  // Calculate XP earned from this completion
  const xpCalculation = calculateLevelCompletionXP({
    accuracyPercentage: stats.accuracyPercentage,
    timeTaken: stats.timeTaken,
    totalGestures: stats.totalGestures,
    correctGestures: stats.correctGestures,
    level: stats.level
  });

  // Add XP to user and check for level up
  const xpResult = addXPToUser(userProgress.totalXP, xpCalculation.totalXP);
  
  // Update stats with XP data
  const updatedStats = {
    ...stats,
    xpEarned: xpCalculation.totalXP,
    leveledUp: xpResult.leveledUp,
    newLevel: xpResult.newLevel
  };

  // Add the new level completion
  userProgress.levelCompletions.push(updatedStats);
  
  // Update XP and level
  userProgress.totalXP = xpResult.newTotalXP;
  userProgress.currentLevel = calculateLevelFromXP(userProgress.totalXP).level;
  
  // Add to level history
  userProgress.levelHistory.push({
    level: stats.level,
    xpEarned: xpCalculation.totalXP,
    completedAt: stats.completedAt,
    leveledUp: xpResult.leveledUp
  });
  
  // Update aggregated statistics
  userProgress.totalGesturesLearned = userProgress.levelCompletions.reduce(
    (sum, completion) => sum + completion.correctGestures, 0
  );
  
  userProgress.averageAccuracy = userProgress.levelCompletions.length > 0
    ? Math.round(userProgress.levelCompletions.reduce(
        (sum, completion) => sum + completion.accuracyPercentage, 0
      ) / userProgress.levelCompletions.length)
    : 0;
  
  userProgress.totalTimeSpent = Math.round(
    userProgress.levelCompletions.reduce(
      (sum, completion) => sum + completion.timeTaken, 0
    ) / 60 // convert seconds to minutes
  );
  
  userProgress.lastActivity = Date.now();
  
  // Calculate streak days (simplified - consecutive days with activity)
  userProgress.streakDays = calculateStreakDays(userProgress.levelCompletions);
  
  // Save updated data
  saveProgressData(allProgress);
  
  // Return level-up information
  return {
    leveledUp: xpResult.leveledUp,
    newLevel: xpResult.newLevel,
    oldLevel: xpResult.oldLevel
  };
}

// Calculate streak days based on completion dates
function calculateStreakDays(completions: LevelCompletionStats[]): number {
  if (completions.length === 0) return 0;
  
  // Sort completions by date (newest first)
  const sortedCompletions = [...completions].sort((a, b) => b.completedAt - a.completedAt);
  
  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  
  for (const completion of sortedCompletions) {
    const completionDate = new Date(completion.completedAt);
    completionDate.setHours(0, 0, 0, 0);
    
    const daysDiff = Math.floor((currentDate.getTime() - completionDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === streak) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
}

// Get level completion history for a user
export function getLevelCompletions(userId: string, level?: number): LevelCompletionStats[] {
  const userProgress = getUserProgress(userId);
  if (!userProgress) return [];
  
  if (level !== undefined) {
    return userProgress.levelCompletions.filter(completion => completion.level === level);
  }
  
  return userProgress.levelCompletions;
}

// Get recent activity (last 10 completions)
export function getRecentActivity(userId: string): LevelCompletionStats[] {
  const completions = getLevelCompletions(userId);
  return completions
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 10);
}

// Get achievements for a user
export function getUserAchievements(userId: string): Array<{
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  icon: string;
}> {
  const userProgress = getUserProgress(userId);
  if (!userProgress) return [];
  
  const achievements = [
    {
      id: 'first-gesture',
      name: 'First Gesture',
      description: 'Learned your first gesture',
      unlocked: userProgress.totalGesturesLearned >= 1,
      icon: '1'
    },
    {
      id: 'quick-learner',
      name: 'Quick Learner',
      description: 'Learned 5 gestures in a day',
      unlocked: userProgress.totalGesturesLearned >= 5,
      icon: '5'
    },
    {
      id: 'streak-master',
      name: 'Streak Master',
      description: '7-day learning streak',
      unlocked: userProgress.streakDays >= 7,
      icon: '7'
    },
    {
      id: 'accuracy-master',
      name: 'Accuracy Master',
      description: 'Achieved 90% accuracy',
      unlocked: userProgress.averageAccuracy >= 90,
      icon: '🎯'
    },
    {
      id: 'time-master',
      name: 'Time Master',
      description: 'Spent 60+ minutes learning',
      unlocked: userProgress.totalTimeSpent >= 60,
      icon: '⏰'
    },
    {
      id: 'level-master',
      name: 'Level Master',
      description: 'Completed 3 levels',
      unlocked: userProgress.levelCompletions.length >= 3,
      icon: '🏆'
    }
  ];
  
  return achievements;
}

// Clear all progress data (for testing)
export function clearAllProgress(): void {
  localStorage.removeItem(PROGRESS_STORAGE_KEY);
}

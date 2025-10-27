export type UserLevel = {
  level: number;
  currentXP: number;
  xpToNextLevel: number;
  totalXP: number;
};

export type XPCalculation = {
  baseXP: number;
  accuracyBonus: number;
  speedBonus: number;
  completionBonus: number;
  totalXP: number;
  leveledUp: boolean;
  newLevel?: number;
};

// XP requirements for each level (exponential growth)
const XP_REQUIREMENTS = [
  0,    // Level 1 (starting level)
  100,  // Level 2
  200,  // Level 3
  350,  // Level 4
  550,  // Level 5
  800,  // Level 6
  1100, // Level 7
  1450, // Level 8
  1850, // Level 9
  2300, // Level 10 (max level)
];

// Calculate XP required to reach a specific level
export function getXPRequiredForLevel(level: number): number {
  if (level < 1 || level > 10) return 0;
  return XP_REQUIREMENTS[level - 1];
}

// Calculate total XP required to reach next level
export function getXPToNextLevel(currentLevel: number, currentXP: number): number {
  if (currentLevel >= 10) return 0; // Max level reached
  const nextLevelXP = getXPRequiredForLevel(currentLevel + 1);
  return Math.max(0, nextLevelXP - currentXP);
}

// Calculate user's current level based on total XP
export function calculateLevelFromXP(totalXP: number): UserLevel {
  let level = 1;
  let xpForCurrentLevel = 0;
  
  // Find the highest level the user can reach with their XP
  for (let i = 1; i <= 10; i++) {
    const xpRequired = getXPRequiredForLevel(i);
    if (totalXP >= xpRequired) {
      level = i;
      xpForCurrentLevel = totalXP - xpRequired;
    } else {
      break;
    }
  }
  
  const xpToNextLevel = getXPToNextLevel(level, xpForCurrentLevel);
  
  return {
    level,
    currentXP: xpForCurrentLevel,
    xpToNextLevel,
    totalXP
  };
}

// Calculate XP earned from level completion
export function calculateLevelCompletionXP(stats: {
  accuracyPercentage: number;
  timeTaken: number;
  totalGestures: number;
  correctGestures: number;
  level: number;
}): XPCalculation {
  // Base XP for completing a level (scales with level difficulty)
  const baseXP = 50 + (stats.level * 10);
  
  // Accuracy bonus (0-50% of base XP)
  const accuracyMultiplier = Math.min(stats.accuracyPercentage / 100, 1);
  const accuracyBonus = Math.round(baseXP * accuracyMultiplier * 0.5);
  
  // Speed bonus (0-30% of base XP) - faster completion = more XP
  const averageTimePerGesture = stats.timeTaken / stats.totalGestures;
  const speedBonus = averageTimePerGesture < 5 ? Math.round(baseXP * 0.3) : 
                    averageTimePerGesture < 10 ? Math.round(baseXP * 0.2) :
                    averageTimePerGesture < 15 ? Math.round(baseXP * 0.1) : 0;
  
  // Completion bonus (0-20% of base XP) - perfect completion
  const completionBonus = stats.accuracyPercentage >= 90 ? Math.round(baseXP * 0.2) :
                         stats.accuracyPercentage >= 80 ? Math.round(baseXP * 0.1) :
                         stats.accuracyPercentage >= 70 ? Math.round(baseXP * 0.05) : 0;
  
  const totalXP = baseXP + accuracyBonus + speedBonus + completionBonus;
  
  return {
    baseXP,
    accuracyBonus,
    speedBonus,
    completionBonus,
    totalXP,
    leveledUp: false // Will be determined when adding to user's total XP
  };
}

// Add XP to user's total and check for level up
export function addXPToUser(currentTotalXP: number, xpToAdd: number): {
  newTotalXP: number;
  leveledUp: boolean;
  newLevel?: number;
  oldLevel: number;
} {
  const oldLevel = calculateLevelFromXP(currentTotalXP).level;
  const newTotalXP = currentTotalXP + xpToAdd;
  const newLevelData = calculateLevelFromXP(newTotalXP);
  
  return {
    newTotalXP,
    leveledUp: newLevelData.level > oldLevel,
    newLevel: newLevelData.level > oldLevel ? newLevelData.level : undefined,
    oldLevel
  };
}

// Get level name/title for display
export function getLevelTitle(level: number): string {
  const titles = [
    'Beginner',      // Level 1
    'Apprentice',   // Level 2
    'Student',      // Level 3
    'Practitioner', // Level 4
    'Skilled',      // Level 5
    'Expert',       // Level 6
    'Master',       // Level 7
    'Grand Master', // Level 8
    'Legend',       // Level 9
    'Champion'      // Level 10
  ];
  
  return titles[Math.min(level - 1, titles.length - 1)] || 'Unknown';
}

// Get level color for display
export function getLevelColor(level: number): string {
  if (level <= 2) return 'text-gray-400';
  if (level <= 4) return 'text-green-400';
  if (level <= 6) return 'text-blue-400';
  if (level <= 8) return 'text-purple-400';
  return 'text-yellow-400';
}

// Get level badge color for display
export function getLevelBadgeColor(level: number): string {
  if (level <= 2) return 'bg-gray-500';
  if (level <= 4) return 'bg-green-500';
  if (level <= 6) return 'bg-blue-500';
  if (level <= 8) return 'bg-purple-500';
  return 'bg-yellow-500';
}

// Calculate progress percentage to next level
export function getLevelProgressPercentage(userLevel: UserLevel): number {
  if (userLevel.level >= 10) return 100; // Max level
  if (userLevel.xpToNextLevel === 0) return 100;
  
  const currentLevelXP = getXPRequiredForLevel(userLevel.level);
  const nextLevelXP = getXPRequiredForLevel(userLevel.level + 1);
  const xpNeededForNextLevel = nextLevelXP - currentLevelXP;
  const xpProgress = userLevel.currentXP;
  
  return Math.round((xpProgress / xpNeededForNextLevel) * 100);
}

// Get level rewards/unlocks (for future features)
export function getLevelRewards(level: number): string[] {
  const rewards: { [key: number]: string[] } = {
    1: ['Basic Gestures'],
    2: ['Speed Training'],
    3: ['Advanced Gestures'],
    4: ['Accuracy Training'],
    5: ['Custom Gestures'],
    6: ['Challenge Mode'],
    7: ['Expert Mode'],
    8: ['Master Training'],
    9: ['Legendary Mode'],
    10: ['Champion Status']
  };
  
  return rewards[level] || [];
}

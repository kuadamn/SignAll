'use client';

import { useEffect, useState } from 'react';
import { 
  getUserProgress, 
  getRecentActivity, 
  getUserAchievements,
  type UserProgress,
  type LevelCompletionStats 
} from '@/lib/progressData';
import { 
  calculateLevelFromXP, 
  getLevelTitle, 
  getLevelColor, 
  getLevelBadgeColor,
  getLevelProgressPercentage 
} from '@/lib/levelingSystem';

type User = {
  id: string;
  email: string;
  username: string;
};

type ProgressDashboardProps = {
  user: User;
  onBack: () => void;
};

export default function ProgressDashboard({ user, onBack }: ProgressDashboardProps) {
  const [progressData, setProgressData] = useState<UserProgress | null>(null);
  const [recentActivity, setRecentActivity] = useState<LevelCompletionStats[]>([]);
  const [achievements, setAchievements] = useState<Array<{
    id: string;
    name: string;
    description: string;
    unlocked: boolean;
    icon: string;
  }>>([]);

  useEffect(() => {
    // Load user progress data
    const userProgress = getUserProgress(user.id);
    const activity = getRecentActivity(user.id);
    const userAchievements = getUserAchievements(user.id);
    
    setProgressData(userProgress);
    setRecentActivity(activity);
    setAchievements(userAchievements);
  }, [user.id]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-purple-900">
      {/* Header */}
      <div className="w-full bg-purple-600 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Menu</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-white">Welcome, {user.username}</span>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-sm font-semibold text-white">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-white mb-8">Progress Dashboard</h1>
        
        {/* User Level Display */}
        {progressData && (
          <div className="mb-8">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-6 border border-white/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 ${getLevelBadgeColor(progressData.currentLevel)} rounded-full flex items-center justify-center`}>
                    <span className="text-2xl font-bold text-white">
                      {progressData.currentLevel}
                    </span>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">
                      Level {progressData.currentLevel} - {getLevelTitle(progressData.currentLevel)}
                    </div>
                    <div className="text-gray-200">
                      {progressData.totalXP} Total XP
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-semibold">
                    {progressData.currentLevel < 10 ? (
                      <>
                        {calculateLevelFromXP(progressData.totalXP).currentXP} / {calculateLevelFromXP(progressData.totalXP).xpToNextLevel} XP
                        <div className="text-sm text-gray-200">
                          to Level {progressData.currentLevel + 1}
                        </div>
                      </>
                    ) : (
                      <div className="text-yellow-400 font-bold">MAX LEVEL!</div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* XP Progress Bar */}
              {progressData.currentLevel < 10 && (
                <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-200 mb-2">
                    <span>Progress to Level {progressData.currentLevel + 1}</span>
                    <span>{getLevelProgressPercentage(calculateLevelFromXP(progressData.totalXP))}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-yellow-400 to-orange-400 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${getLevelProgressPercentage(calculateLevelFromXP(progressData.totalXP))}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
            <div className="text-3xl font-bold text-purple-400 mb-2">
              {progressData?.totalGesturesLearned || 0}
            </div>
            <div className="text-gray-300">Gestures Learned</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">
              {progressData?.averageAccuracy || 0}%
            </div>
            <div className="text-gray-300">Average Accuracy</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
            <div className="text-3xl font-bold text-blue-400 mb-2">
              {progressData?.streakDays || 0}
            </div>
            <div className="text-gray-300">Day Streak</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
            <div className="text-3xl font-bold text-orange-400 mb-2">
              {progressData?.totalTimeSpent || 0}m
            </div>
            <div className="text-gray-300">Time Spent</div>
          </div>
        </div>

        {/* Progress Chart Placeholder */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">Learning Progress</h2>
          <div className="h-64 bg-white/5 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-gray-400">Progress chart will be displayed here</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <h2 className="text-2xl font-semibold text-white mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-2">No activity yet</div>
                <div className="text-gray-500 text-sm">Complete some levels to see your progress here!</div>
              </div>
            ) : (
              recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-white">
                        L{activity.level}
                      </span>
                    </div>
                    <div>
                      <div className="text-white font-medium">Level {activity.level} Completed</div>
                      <div className="text-gray-400 text-sm">
                        {new Date(activity.completedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 font-semibold">{activity.accuracyPercentage}%</div>
                    <div className="text-gray-400 text-sm">accuracy</div>
                    <div className="text-yellow-400 font-semibold text-sm">+{activity.xpEarned} XP</div>
                    {activity.leveledUp && (
                      <div className="text-blue-400 font-semibold text-xs">LEVEL UP!</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Achievements */}
        <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <h2 className="text-2xl font-semibold text-white mb-4">Achievements</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {achievements.map((achievement) => (
              <div 
                key={achievement.id} 
                className={`flex items-center gap-3 p-4 rounded-lg transition-all duration-200 ${
                  achievement.unlocked 
                    ? 'bg-white/10 border border-green-500/30' 
                    : 'bg-white/5 border border-white/10'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  achievement.unlocked 
                    ? 'bg-green-500' 
                    : 'bg-gray-500'
                }`}>
                  <span className="text-white font-bold">
                    {achievement.icon}
                  </span>
                </div>
                <div>
                  <div className={`font-medium ${
                    achievement.unlocked ? 'text-white' : 'text-gray-400'
                  }`}>
                    {achievement.name}
                  </div>
                  <div className="text-gray-400 text-sm">
                    {achievement.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

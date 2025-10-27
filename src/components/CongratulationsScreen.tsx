'use client';

import { useEffect, useState } from 'react';
import { saveLevelCompletion, type LevelCompletionStats } from '@/lib/progressData';
import LevelUpNotification from './LevelUpNotification';

type GameStats = {
  totalPoints: number;
  timeTaken: number; // in seconds
  averageTimePerGesture: number; // in seconds
  mostAccurateGesture: string;
  accuracyPercentage: number;
  totalGestures: number;
  correctGestures: number;
};

type CongratulationsScreenProps = {
  stats: GameStats;
  level: number;
  userId: string;
  onContinue: () => void;
  onRestart: () => void;
  onBackToMenu: () => void;
};

export default function CongratulationsScreen({ 
  stats, 
  level, 
  userId,
  onContinue, 
  onRestart, 
  onBackToMenu 
}: CongratulationsScreenProps) {
  const [showAnimation, setShowAnimation] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{ newLevel: number; oldLevel: number } | null>(null);

  useEffect(() => {
    // Trigger animation after component mounts
    const timer = setTimeout(() => setShowAnimation(true), 100);
    
    // Save level completion data
    const completionStats: LevelCompletionStats = {
      level,
      totalPoints: stats.totalPoints,
      timeTaken: stats.timeTaken,
      averageTimePerGesture: stats.averageTimePerGesture,
      mostAccurateGesture: stats.mostAccurateGesture,
      accuracyPercentage: stats.accuracyPercentage,
      totalGestures: stats.totalGestures,
      correctGestures: stats.correctGestures,
      completedAt: Date.now(),
      userId,
      xpEarned: stats.totalPoints, // Use totalPoints as XP
      leveledUp: false // Default to false, can be calculated later
    };
    
    const result = saveLevelCompletion(completionStats);
    
    // Check if user leveled up
    if (result.leveledUp && result.newLevel) {
      setLevelUpData({
        newLevel: result.newLevel,
        oldLevel: result.oldLevel
      });
      setShowLevelUp(true);
    }
    
    return () => clearTimeout(timer);
  }, [stats, level, userId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`;
  };

  const getPerformanceMessage = (accuracy: number) => {
    if (accuracy >= 90) return "Outstanding! 🌟";
    if (accuracy >= 80) return "Excellent! 🎉";
    if (accuracy >= 70) return "Great job! 👏";
    if (accuracy >= 60) return "Good work! 👍";
    return "Keep practicing! 💪";
  };

  const getPerformanceColor = (accuracy: number) => {
    if (accuracy >= 90) return "text-yellow-400";
    if (accuracy >= 80) return "text-green-400";
    if (accuracy >= 70) return "text-blue-400";
    if (accuracy >= 60) return "text-orange-400";
    return "text-red-400";
  };

  return (
    <>
      {/* Level Up Notification */}
      {showLevelUp && levelUpData && (
        <LevelUpNotification
          newLevel={levelUpData.newLevel}
          oldLevel={levelUpData.oldLevel}
          onClose={() => setShowLevelUp(false)}
        />
      )}
      
      <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className={`max-w-2xl w-full bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 transform transition-all duration-1000 ${
        showAnimation ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
      }`}>
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4 animate-bounce">🎉</div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Congratulations!
          </h1>
          <p className="text-xl text-gray-300">
            You completed Level {level}!
          </p>
        </div>

        {/* Performance Message */}
        <div className="text-center mb-8">
          <p className={`text-2xl font-semibold ${getPerformanceColor(stats.accuracyPercentage)}`}>
            {getPerformanceMessage(stats.accuracyPercentage)}
          </p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Total Points */}
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-white">Total Points</h3>
              <span className="text-2xl">🏆</span>
            </div>
            <p className="text-3xl font-bold text-yellow-400">{stats.totalPoints}</p>
          </div>

          {/* Time Taken */}
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-white">Time Taken</h3>
              <span className="text-2xl">⏱️</span>
            </div>
            <p className="text-3xl font-bold text-blue-400">{formatTime(stats.timeTaken)}</p>
          </div>

          {/* Average Time per Gesture */}
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-white">Avg. Time per Gesture</h3>
              <span className="text-2xl">⚡</span>
            </div>
            <p className="text-3xl font-bold text-green-400">{formatTime(stats.averageTimePerGesture)}</p>
          </div>

          {/* Accuracy */}
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-white">Accuracy</h3>
              <span className="text-2xl">🎯</span>
            </div>
            <p className="text-3xl font-bold text-purple-400">{stats.accuracyPercentage}%</p>
          </div>
        </div>

        {/* Most Accurate Gesture */}
        <div className="bg-white/5 rounded-xl p-6 border border-white/10 mb-8">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-white">Most Accurate Gesture</h3>
            <span className="text-2xl">👑</span>
          </div>
          <p className="text-2xl font-bold text-yellow-400">{stats.mostAccurateGesture}</p>
        </div>

        {/* Gesture Breakdown */}
        <div className="bg-white/5 rounded-xl p-6 border border-white/10 mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">Gesture Performance</h3>
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Correct Gestures</span>
            <span className="text-green-400 font-semibold">{stats.correctGestures}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Total Gestures</span>
            <span className="text-white font-semibold">{stats.totalGestures}</span>
          </div>
          <div className="mt-4 bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-green-400 to-blue-400 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${stats.accuracyPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={onContinue}
            className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105"
          >
            Continue to Next Level
          </button>
          <button
            onClick={onRestart}
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105"
          >
            Play Again
          </button>
          <button
            onClick={onBackToMenu}
            className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105"
          >
            Back to Menu
          </button>
        </div>
      </div>
      </div>
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { getLevelTitle, getLevelBadgeColor } from '@/lib/levelingSystem';

type LevelUpNotificationProps = {
  newLevel: number;
  oldLevel: number;
  onClose: () => void;
};

export default function LevelUpNotification({ newLevel, oldLevel, onClose }: LevelUpNotificationProps) {
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    // Trigger animation after component mounts
    const timer = setTimeout(() => setShowAnimation(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Auto-close after 5 seconds
    const autoCloseTimer = setTimeout(onClose, 5000);
    return () => clearTimeout(autoCloseTimer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className={`max-w-md w-full mx-4 transform transition-all duration-1000 ${
        showAnimation ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
      }`}>
        <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-8 border-4 border-yellow-300 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-6xl mb-4 animate-bounce">🎉</div>
            <h1 className="text-4xl font-bold text-white mb-2">
              LEVEL UP!
            </h1>
            <p className="text-xl text-yellow-100">
              Congratulations!
            </p>
          </div>

          {/* Level Display */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className={`w-12 h-12 bg-gray-500 rounded-full flex items-center justify-center`}>
                <span className="text-white font-bold text-lg">
                  {oldLevel}
                </span>
              </div>
              <div className="text-2xl text-white">→</div>
              <div className={`w-16 h-16 ${getLevelBadgeColor(newLevel)} rounded-full flex items-center justify-center`}>
                <span className="text-white font-bold text-2xl">
                  {newLevel}
                </span>
              </div>
            </div>
            <div className="text-2xl font-bold text-white">
              {getLevelTitle(newLevel)}
            </div>
          </div>

          {/* Rewards */}
          <div className="bg-white/20 rounded-xl p-4 mb-6">
            <h3 className="text-lg font-semibold text-white mb-2">New Rewards Unlocked!</h3>
            <div className="space-y-2">
              {newLevel === 2 && (
                <div className="text-yellow-100">⚡ Speed Training Mode</div>
              )}
              {newLevel === 3 && (
                <div className="text-yellow-100">🎯 Advanced Gestures</div>
              )}
              {newLevel === 4 && (
                <div className="text-yellow-100">📊 Accuracy Training</div>
              )}
              {newLevel === 5 && (
                <div className="text-yellow-100">🛠️ Custom Gestures</div>
              )}
              {newLevel === 6 && (
                <div className="text-yellow-100">🏆 Challenge Mode</div>
              )}
              {newLevel === 7 && (
                <div className="text-yellow-100">⭐ Expert Mode</div>
              )}
              {newLevel === 8 && (
                <div className="text-yellow-100">👑 Master Training</div>
              )}
              {newLevel === 9 && (
                <div className="text-yellow-100">🌟 Legendary Mode</div>
              )}
              {newLevel === 10 && (
                <div className="text-yellow-100">🏆 CHAMPION STATUS!</div>
              )}
            </div>
          </div>

          {/* Close Button */}
          <div className="text-center">
            <button
              onClick={onClose}
              className="bg-white/20 hover:bg-white/30 text-white font-semibold py-2 px-6 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

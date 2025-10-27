'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/languageContext';

type LevelSelectionProps = {
  onLevelSelect: (level: number) => void;
  onBack: () => void;
};

export default function LevelSelection({ onLevelSelect, onBack }: LevelSelectionProps) {
  const { t } = useLanguage();
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);

  const levels = [
    { number: 1, title: t('beginner'), description: t('basicGestures') },
    { number: 2, title: t('elementary'), description: t('commonWords') },
    { number: 3, title: t('intermediate'), description: t('complexGestures') },
    { number: 4, title: t('advanced'), description: t('professionalSigns') },
    { number: 5, title: t('expert'), description: t('masterLevel') }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'var(--bg-gradient)' }}>
      {/* Translucent Hand Graphic */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-96 h-96 opacity-20">
          {/* Hand silhouette with glass morphism effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#D4B4FF] to-[#6813DE] rounded-full blur-3xl transform rotate-12 scale-110"></div>
          <div className="absolute inset-4 bg-gradient-to-tr from-[#6813DE] to-[#D4B4FF] rounded-full blur-2xl transform -rotate-12 scale-90"></div>
          <div className="absolute inset-8 bg-gradient-to-bl from-[#D4B4FF]/60 to-[#6813DE]/60 rounded-full blur-xl transform rotate-6 scale-75"></div>
        </div>
      </div>

      {/* Main Menu Button */}
      <button
        onClick={() => {
          console.log('Main Menu button clicked in LevelSelection');
          onBack();
        }}
        className="absolute top-6 left-6 z-30 flex items-center gap-2 px-4 py-2 text-sm text-white hover:text-white transition-all duration-300 border border-white/30 rounded-lg hover:border-white/50 cursor-pointer bg-gradient-to-r from-[#5b21b6] to-[#8b5cf6] hover:from-[#4c1d95] hover:to-[#7c3aed] backdrop-blur-sm shadow-lg hover:shadow-xl"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        Main Menu
      </button>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-8">
        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 text-glow">
          {t('learnTheRopes')}
        </h1>

        {/* Level Selection */}
        <div className="w-full max-w-md space-y-4 mb-12">
          {levels.map((level, index) => (
            <button
              key={level.number}
              onClick={() => setSelectedLevel(level.number)}
              className={`w-full p-6 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 hover-lift ${
                selectedLevel === level.number
                  ? 'border-[#D4B4FF] bg-[#D4B4FF]/20 shadow-lg shadow-[#D4B4FF]/30'
                  : 'border-white/30 bg-white/10 hover:border-[#D4B4FF]/50 hover:bg-[#D4B4FF]/10'
              } glass`}
            >
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-2">
                  {t('level')} {level.number}
                </div>
                <div className="text-sm text-gray-300 mb-1 font-medium">
                  {level.title}
                </div>
                <div className="text-xs text-gray-400">
                  {level.description}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Continue Button */}
        {selectedLevel && (
          <button
            onClick={() => onLevelSelect(selectedLevel)}
            className="btn-primary px-8 py-4 text-lg font-semibold hover-lift hover-glow glow"
          >
{t('startLevel')} {selectedLevel}
          </button>
        )}

        {/* About Button */}
        <button className="mt-8 text-gray-300 hover:text-[#D4B4FF] transition-colors duration-300 text-lg font-medium">
          {t('about')}
        </button>
      </div>

      {/* Floating Particles Effect */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-[#D4B4FF]/30 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}

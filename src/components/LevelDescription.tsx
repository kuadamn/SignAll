'use client';

import { useState, useEffect } from 'react';

type LevelDescriptionProps = {
  level: number;
  onStart: () => void;
  onBack: () => void;
};

// Level-specific data
const levelData = {
  1: {
    title: 'Level 1',
    letters: ['A', 'B', 'C', 'E', 'L', 'O', 'V', 'W', 'U', 'Y'],
    description: 'Get ready to learn the letters: A,B,C,E,L,O,V,W,U,Y',
    instruction: 'When you start the game, look at the hand and copy the handshape with your own hand.'
  },
  2: {
    title: 'Level 2',
    letters: ['D', 'F', 'G', 'H', 'I', 'J', 'K', 'M', 'N', 'P'],
    description: 'Get ready to learn the letters: D,F,G,H,I,J,K,M,N,P',
    instruction: 'When you start the game, look at the hand and copy the handshape with your own hand.'
  },
  3: {
    title: 'Level 3',
    letters: ['Q', 'R', 'S', 'T', 'X', 'Z'],
    description: 'Get ready to learn the letters: Q,R,S,T,X,Z',
    instruction: 'When you start the game, look at the hand and copy the handshape with your own hand.'
  },
  4: {
    title: 'Level 4',
    letters: ['Numbers 0-9'],
    description: 'Get ready to learn numbers: 0,1,2,3,4,5,6,7,8,9',
    instruction: 'When you start the game, look at the hand and copy the handshape with your own hand.'
  },
  5: {
    title: 'Level 5',
    letters: ['Common Words'],
    description: 'Get ready to learn common words and phrases',
    instruction: 'When you start the game, look at the hand and copy the handshape with your own hand.'
  }
};

export default function LevelDescription({ level, onStart, onBack }: LevelDescriptionProps) {
  const [currentData, setCurrentData] = useState(levelData[level as keyof typeof levelData]);

  useEffect(() => {
    setCurrentData(levelData[level as keyof typeof levelData]);
  }, [level]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FDF2D0' }}>
      {/* Back Button */}
      <button
        onClick={() => {
          console.log('Back button clicked in LevelDescription');
          onBack();
        }}
        className="absolute top-6 left-6 z-10 flex items-center gap-2 px-4 py-2 text-sm text-[#6813DE] hover:text-[#D4B4FF] transition-all duration-300 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30 cursor-pointer hover:bg-white/30"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back
      </button>

      {/* Title */}
      <div className="absolute top-6 left-1/2 transform -translate-x-1/2">
        <h1 className="text-2xl font-bold text-[#6813DE]">Fingerspelling</h1>
      </div>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center min-h-screen px-6 relative">
        {/* Background Circles */}
        <div className="absolute left-0 top-1/4 w-32 h-32 bg-yellow-200/30 rounded-full blur-3xl"></div>
        <div className="absolute right-0 top-1/3 w-40 h-40 bg-yellow-200/20 rounded-full blur-3xl"></div>

        {/* Central Hand Graphic */}
        <div className="relative mb-8">
          {/* Hand Silhouette */}
          <div className="w-80 h-80 relative">
            {/* Hand base */}
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-200/40 to-yellow-300/60 rounded-full blur-2xl"></div>
            <div className="absolute inset-4 bg-gradient-to-tr from-yellow-100/50 to-yellow-200/70 rounded-full blur-xl"></div>
            <div className="absolute inset-8 bg-gradient-to-bl from-yellow-100/60 to-yellow-200/80 rounded-full blur-lg"></div>
            
            {/* Hand shape overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-40 bg-gradient-to-b from-yellow-200/80 to-yellow-300/90 rounded-full transform rotate-12 shadow-2xl"></div>
            </div>
          </div>

          {/* Level Text Overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl font-bold text-[#6813DE] mb-2">Level</div>
              <div className="text-8xl font-bold text-[#D4B4FF]">{level}</div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="text-center max-w-2xl mb-12">
          <p className="text-lg text-[#6813DE] font-medium mb-4">
            {currentData.description}
          </p>
          <p className="text-base text-[#6813DE]/80">
            {currentData.instruction}
          </p>
        </div>

        {/* Start Button */}
        <button
          onClick={onStart}
          className="bg-[#6813DE] hover:bg-[#D4B4FF] text-white font-bold py-4 px-8 rounded-xl text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          Turn on Webcam
        </button>
      </div>
    </div>
  );
}

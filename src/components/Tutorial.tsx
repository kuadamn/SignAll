'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/languageContext';

interface TutorialProps {
  onComplete: () => void;
  onSkip: () => void;
  user: {
    id: string;
    username: string;
  };
}

type TutorialStep = 'welcome' | 'navigation' | 'camera-setup' | 'practice-gestures' | 'complete';

export default function Tutorial({ onComplete, onSkip, user }: TutorialProps) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState<TutorialStep>('welcome');
  const [currentPracticeGesture, setCurrentPracticeGesture] = useState(0);
  const [gestureDetected, setGestureDetected] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const practiceGestures = [
    {
      name: 'A',
      description: 'Make a fist with thumb tucked',
      instruction: 'Close your hand into a fist and tuck your thumb inside',
      emoji: '✊'
    },
    {
      name: 'B',
      description: 'Extend all fingers straight',
      instruction: 'Hold your hand flat with all fingers extended and thumb tucked',
      emoji: '🖐️'
    },
    {
      name: 'C',
      description: 'Curve fingers like a C',
      instruction: 'Curve your fingers to form the shape of the letter C',
      emoji: '🤏'
    }
  ];

  // Initialize camera for practice gestures
  useEffect(() => {
    if (currentStep === 'practice-gestures') {
      initializeCamera();
    }
  }, [currentStep]);

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraReady(true);
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      setCameraReady(false);
    }
  };

  const nextStep = () => {
    const steps: TutorialStep[] = ['welcome', 'navigation', 'camera-setup', 'practice-gestures', 'complete'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    } else {
      onComplete();
    }
  };

  const prevStep = () => {
    const steps: TutorialStep[] = ['welcome', 'navigation', 'camera-setup', 'practice-gestures', 'complete'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const nextPracticeGesture = () => {
    if (currentPracticeGesture < practiceGestures.length - 1) {
      setCurrentPracticeGesture(currentPracticeGesture + 1);
      setGestureDetected(false);
    } else {
      nextStep();
    }
  };

  const simulateGestureDetection = () => {
    setGestureDetected(true);
    setTimeout(() => {
      nextPracticeGesture();
    }, 2000);
  };

  const renderWelcomeStep = () => (
    <div className="text-center space-y-6">
      <div className="w-24 h-24 mx-auto bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mb-6">
        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
      
      <h2 className="text-3xl font-bold text-white mb-4">
        Welcome to SignAll, {user.username}! 👋
      </h2>
      
      <p className="text-lg text-gray-300 mb-6">
        Let's take a quick tour to help you get started with learning sign language.
      </p>
      
      <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
        <h3 className="text-xl font-semibold text-white mb-4">What you'll learn:</h3>
        <ul className="space-y-3 text-gray-300">
          <li className="flex items-center gap-3">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            How to navigate the application
          </li>
          <li className="flex items-center gap-3">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            How to position yourself for the camera
          </li>
          <li className="flex items-center gap-3">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Practice basic sign language gestures
          </li>
        </ul>
      </div>
    </div>
  );

  const renderNavigationStep = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white text-center mb-6">
        Application Navigation 🧭
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white">Start Learning</h3>
          </div>
          <p className="text-gray-300">
            Begin your sign language journey with structured lessons and interactive practice sessions.
          </p>
        </div>

        <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white">Progress Dashboard</h3>
          </div>
          <p className="text-gray-300">
            Track your learning progress, view achievements, and see how you're improving over time.
          </p>
        </div>

        <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white">Settings</h3>
          </div>
          <p className="text-gray-300">
            Customize your learning experience, adjust camera settings, and manage your preferences.
          </p>
        </div>

        <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white">About</h3>
          </div>
          <p className="text-gray-300">
            Learn more about SignAll, our mission, and how we're making sign language learning accessible.
          </p>
        </div>
      </div>
    </div>
  );

  const renderCameraSetupStep = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white text-center mb-6">
        Camera Setup 📹
      </h2>
      
      <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
        <h3 className="text-xl font-semibold text-white mb-4">Perfect Camera Position</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white font-bold text-sm">1</span>
              </div>
              <div>
                <h4 className="font-semibold text-white">Distance</h4>
                <p className="text-gray-300">Sit 2-3 feet away from your camera for best detection</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white font-bold text-sm">2</span>
              </div>
              <div>
                <h4 className="font-semibold text-white">Lighting</h4>
                <p className="text-gray-300">Ensure good lighting on your hands and face</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white font-bold text-sm">3</span>
              </div>
              <div>
                <h4 className="font-semibold text-white">Background</h4>
                <p className="text-gray-300">Use a plain background for better hand detection</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white font-bold text-sm">4</span>
              </div>
              <div>
                <h4 className="font-semibold text-white">Hand Position</h4>
                <p className="text-gray-300">Keep your hands visible and in the camera frame</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-4 border-2 border-dashed border-gray-600">
            <div className="text-center text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-sm">Camera View</p>
            </div>
            <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-3 text-center">
              <p className="text-green-300 text-sm font-medium">✅ Perfect Position</p>
              <p className="text-green-400 text-xs">Your hands are clearly visible</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-blue-300">
            <strong>Tip:</strong> Make sure your hands are well-lit and the camera can see your full hand gestures clearly.
          </p>
        </div>
      </div>
    </div>
  );

  const renderPracticeGesturesStep = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white text-center mb-6">
        Practice Gestures ✋
      </h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gesture Instructions */}
        <div className="space-y-4">
          <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
            <div className="text-center mb-4">
              <div className="text-6xl mb-2">{practiceGestures[currentPracticeGesture].emoji}</div>
              <h3 className="text-2xl font-bold text-white">
                Letter {practiceGestures[currentPracticeGesture].name}
              </h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-white mb-2">Description:</h4>
                <p className="text-gray-300">{practiceGestures[currentPracticeGesture].description}</p>
              </div>
              
              <div>
                <h4 className="font-semibold text-white mb-2">How to do it:</h4>
                <p className="text-gray-300">{practiceGestures[currentPracticeGesture].instruction}</p>
              </div>
            </div>
            
            <div className="mt-6">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Progress</span>
                <span>{currentPracticeGesture + 1} of {practiceGestures.length}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentPracticeGesture + 1) / practiceGestures.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
          
          {!gestureDetected && (
            <button
              onClick={simulateGestureDetection}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              I'm Ready to Practice!
            </button>
          )}
          
          {gestureDetected && (
            <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-green-300 font-semibold">Great job!</span>
              </div>
              <p className="text-green-400 text-sm">Gesture detected successfully!</p>
            </div>
          )}
        </div>
        
        {/* Camera Preview */}
        <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
          <h4 className="text-lg font-semibold text-white mb-4 text-center">Camera Preview</h4>
          
          <div className="relative bg-gray-900 rounded-lg overflow-hidden">
            {cameraReady ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-64 object-cover"
              />
            ) : (
              <div className="w-full h-64 flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm">Camera not available</p>
                  <p className="text-xs">Please allow camera access</p>
                </div>
              </div>
            )}
            
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
            />
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-gray-300 text-sm">
              Position your hand in the camera view and try the gesture
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCompleteStep = () => (
    <div className="text-center space-y-6">
      <div className="w-24 h-24 mx-auto bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center mb-6">
        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      
      <h2 className="text-3xl font-bold text-white mb-4">
        Tutorial Complete! 🎉
      </h2>
      
      <p className="text-lg text-gray-300 mb-6">
        You're all set to start learning sign language with SignAll!
      </p>
      
      <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
        <h3 className="text-xl font-semibold text-white mb-4">What's next?</h3>
        <ul className="space-y-3 text-gray-300 text-left">
          <li className="flex items-center gap-3">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Start with Level 1 to learn basic letters and numbers
          </li>
          <li className="flex items-center gap-3">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Check your progress in the Progress Dashboard
          </li>
          <li className="flex items-center gap-3">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Practice regularly to improve your skills
          </li>
        </ul>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'welcome':
        return renderWelcomeStep();
      case 'navigation':
        return renderNavigationStep();
      case 'camera-setup':
        return renderCameraSetupStep();
      case 'practice-gestures':
        return renderPracticeGesturesStep();
      case 'complete':
        return renderCompleteStep();
      default:
        return renderWelcomeStep();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">SignAll Tutorial</h1>
          <p className="text-gray-300">Let's get you started!</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Step {['welcome', 'navigation', 'camera-setup', 'practice-gestures', 'complete'].indexOf(currentStep) + 1} of 5</span>
            <span>{Math.round((['welcome', 'navigation', 'camera-setup', 'practice-gestures', 'complete'].indexOf(currentStep) + 1) / 5 * 100)}% Complete</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((['welcome', 'navigation', 'camera-setup', 'practice-gestures', 'complete'].indexOf(currentStep) + 1) / 5) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-2xl">
          {renderCurrentStep()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={prevStep}
            disabled={currentStep === 'welcome'}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
          >
            Previous
          </button>

          <button
            onClick={onSkip}
            className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors"
          >
            Skip Tutorial
          </button>

          <button
            onClick={currentStep === 'complete' ? onComplete : nextStep}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105"
          >
            {currentStep === 'complete' ? 'Start Learning!' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}


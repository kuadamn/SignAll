'use client';

import { useState, useEffect } from 'react';
import { getUserById } from '@/lib/auth-client';
import AuthPage from '@/components/AuthPage';
import LandingPage from '@/components/LandingPage';
import MainMenu from '@/components/MainMenu';
import LevelSelection from '@/components/LevelSelection';
import GameLayout from '@/components/GameLayout';
import AdminPanel from '@/components/AdminPanel';
import AdminGestureManager from '@/components/AdminGestureManager';
import Tutorial from '@/components/Tutorial';
import Settings from '@/components/Settings';
import ProgressDashboard from '@/components/ProgressDashboard';
import { User } from '@/lib/auth-client';

type AppStage = 
  | 'loading'
  | 'auth'
  | 'landing'
  | 'main-menu'
  | 'tutorial'
  | 'level-selection'
  | 'game'
  | 'admin'
  | 'gesture-management'
  | 'settings'
  | 'progress';

export default function Page() {
  const [currentStage, setCurrentStage] = useState<AppStage>('loading');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedGestureLevel, setSelectedGestureLevel] = useState<number>(1);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const userId = localStorage.getItem('currentUserId');
        if (userId) {
          const result = await getUserById(userId);
          if (result.success && result.user) {
            setCurrentUser(result.user);
            setCurrentStage('main-menu');
          } else {
            setCurrentStage('landing');
          }
        } else {
          setCurrentStage('landing');
        }
      } catch (error) {
        console.error('Error initializing app:', error);
        setCurrentStage('landing');
      }
    };

    initializeApp();
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentStage('main-menu');
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setCurrentUser(null);
    setCurrentStage('landing');
    localStorage.removeItem('currentUserId');
    setShowLogoutConfirm(false);
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const handleStageChange = (stage: AppStage, level?: number) => {
    setCurrentStage(stage);
    if (level !== undefined) {
      setSelectedLevel(level);
    }
  };

  const renderCurrentStage = () => {
    switch (currentStage) {
      case 'loading':
        return (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading SignAll...</p>
            </div>
          </div>
        );

      case 'auth':
        return <AuthPage onAuthSuccess={handleLogin} onBack={() => setCurrentStage('landing')} />;

      case 'landing':
        return (
          <LandingPage 
            onGetStarted={() => setCurrentStage('auth')}
            onContinueLearning={() => setCurrentStage('main-menu')}
            onLogout={handleLogout}
            user={currentUser}
          />
        );

      case 'main-menu':
        return (
          <MainMenu 
            user={currentUser!} 
            onStartLearning={() => setCurrentStage('level-selection')}
            onProgressDashboard={() => setCurrentStage('progress')}
            onSettings={() => setCurrentStage('settings')}
            onAbout={() => {
              // You can implement an About page later
              console.log('About page - coming soon');
            }}
            onAdmin={() => setCurrentStage('admin')}
            onTutorial={() => setCurrentStage('tutorial')}
            onBackToHome={() => setCurrentStage('landing')}
            onLogout={handleLogout}
          />
        );

      case 'tutorial':
        return (
          <Tutorial 
            user={currentUser!}
            onComplete={() => setCurrentStage('main-menu')}
            onSkip={() => setCurrentStage('main-menu')}
          />
        );

      case 'level-selection':
        return (
          <LevelSelection 
            onLevelSelect={(level) => handleStageChange('game', level)}
            onBack={() => setCurrentStage('main-menu')}
          />
        );

      case 'game':
        return (
          <GameLayout 
            level={selectedLevel}
            user={currentUser!}
            onLevelComplete={() => setCurrentStage('main-menu')}
            onBackToMenu={() => setCurrentStage('main-menu')}
          />
        );

      case 'admin':
        return (
          <AdminPanel 
            currentUserId={currentUser!.id}
            onBack={() => setCurrentStage('main-menu')}
            onManageGestures={(level) => {
              setSelectedGestureLevel(level);
              setCurrentStage('gesture-management');
            }}
            onImportMalaysianDataset={() => {
              // Import Malaysian Sign Language dataset
              console.log('Import Malaysian dataset');
              // You can implement dataset import functionality here
            }}
            onTutorialStats={() => {
              // Show tutorial statistics
              console.log('Show tutorial statistics');
              // You can implement tutorial stats functionality here
            }}
          />
        );

      case 'gesture-management':
        return (
          <AdminGestureManager 
            level={selectedGestureLevel}
            currentUserId={currentUser!.id}
            onBack={() => setCurrentStage('admin')}
          />
        );

      case 'settings':
        return (
          <Settings 
            user={currentUser!}
            onBack={() => setCurrentStage('main-menu')}
          />
        );

      case 'progress':
        return (
          <ProgressDashboard 
            user={currentUser!}
            onBack={() => setCurrentStage('main-menu')}
          />
        );

      default:
        return <AuthPage onAuthSuccess={handleLogin} onBack={() => setCurrentStage('landing')} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderCurrentStage()}
      
      {/* Logout Confirmation Popup */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md mx-4 shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Confirm Logout</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to logout? You'll need to sign in again to access your account.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelLogout}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

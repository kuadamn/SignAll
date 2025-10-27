'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/languageContext';
import { getAllUsers, isAdmin } from '@/lib/auth-client';

type User = {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  isActive: boolean;
  profileData?: any;
};

type AdminPanelProps = {
  onBack?: () => void;
  currentUserId?: string;
  onManageGestures?: (level: number) => void;
  onImportMalaysianDataset?: () => void;
  onTutorialStats?: () => void;
};

export default function AdminPanel({ onBack, currentUserId, onManageGestures, onImportMalaysianDataset, onTutorialStats }: AdminPanelProps) {
  const { t } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        console.log('AdminPanel: Checking admin access for user ID:', currentUserId);
        
        // Check if current user is admin
        if (currentUserId) {
          const adminCheck = await isAdmin(currentUserId);
          console.log('AdminPanel: isAdmin result:', adminCheck);
          
          if (adminCheck) {
            setIsAuthorized(true);
            const allUsers = await getAllUsers();
            setUsers(allUsers);
          } else {
            setIsAuthorized(false);
          }
        } else {
          console.log('AdminPanel: No currentUserId provided');
          setIsAuthorized(false);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading users:', error);
        setIsLoading(false);
      }
    };

    loadUsers();
  }, [currentUserId]);

  const refreshUsers = async () => {
    if (!isAuthorized) return;
    
    setIsLoading(true);
    try {
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    } catch (error) {
      console.error('Error refreshing users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Show unauthorized message if not admin
  if (!isAuthorized) {
    return (
      <div className="min-h-screen gradient-bg p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              {onBack && (
                <button
                  onClick={onBack}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white transition-all duration-300 border border-white/20 rounded-lg hover:border-white/40 glass hover-glow"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Menu
                </button>
              )}
              <h1 className="text-4xl font-bold text-gradient">Access Denied</h1>
            </div>
          </div>
          
          <div className="card-futuristic p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-6 bg-red-500/20 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-white mb-4">Admin Access Required</h2>
            <p className="text-gray-300 mb-6">
              You don't have permission to access the admin panel. Only administrators can view the user database.
            </p>
            <p className="text-sm text-gray-400">
              If you believe this is an error, please contact your system administrator.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white transition-all duration-300 border border-white/20 rounded-lg hover:border-white/40 glass hover-glow"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Menu
              </button>
            )}
            <h1 className="text-4xl font-bold text-gradient">User Database</h1>
          </div>
          <button
            onClick={refreshUsers}
            className="btn-primary px-4 py-2 text-sm hover-lift hover-glow"
          >
            Refresh
          </button>
        </div>

        {/* Gesture Management Section */}
        <div className="card-futuristic p-6 mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">Gesture Management</h2>
          <p className="text-gray-300 mb-6">Manage custom gestures and import datasets</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Level Management */}
            {onManageGestures && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Custom Gestures by Level</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      onClick={() => onManageGestures(level)}
                      className="px-4 py-3 bg-[#6813DE] hover:bg-[#D4B4FF] text-white font-semibold rounded-lg transition-all duration-300 hover-lift"
                    >
                      Level {level}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {/* Dataset Import */}
            {onImportMalaysianDataset && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Dataset Import</h3>
                <button
                  onClick={onImportMalaysianDataset}
                  className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all duration-300 hover-lift flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  Import Malaysian Sign Language Dataset
                </button>
                <p className="text-gray-400 text-sm mt-2">
                  Import authentic Malaysian Sign Language gestures from Kaggle dataset
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Analytics Section */}
        <div className="card-futuristic p-6 mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">Analytics & Insights</h2>
          <p className="text-gray-300 mb-6">Monitor user engagement and system performance</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tutorial Statistics */}
            {onTutorialStats && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Tutorial Analytics</h3>
                <button
                  onClick={onTutorialStats}
                  className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-all duration-300 hover-lift flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  View Tutorial Statistics
                </button>
                <p className="text-gray-400 text-sm mt-2">
                  Track tutorial completion rates and user onboarding metrics
                </p>
              </div>
            )}
            
            {/* Placeholder for future analytics */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">User Engagement</h3>
              <div className="w-full px-6 py-3 bg-gray-600 text-gray-300 font-semibold rounded-lg flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Coming Soon
              </div>
              <p className="text-gray-400 text-sm mt-2">
                Advanced user engagement analytics and insights
              </p>
            </div>
          </div>
        </div>

        <div className="card-futuristic p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-white">
              Registered Users ({users.length})
            </h2>
            <div className="text-sm text-gray-400">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6813DE]"></div>
              <span className="ml-3 text-gray-300">Loading users...</span>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <p className="text-gray-400 text-lg">No users registered yet</p>
              <p className="text-gray-500 text-sm mt-2">Users will appear here once they create accounts</p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((user, index) => (
                <div key={user.id} className="bg-white/5 rounded-lg p-4 border border-white/10 hover:border-[#6813DE]/30 transition-all duration-300">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 purple-gradient rounded-full flex items-center justify-center glow">
                        <span className="text-lg font-semibold text-white">
                          {user.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-white font-medium text-lg">{user.username}</h3>
                        <p className="text-gray-300 text-sm">{user.email}</p>
                        <p className="text-gray-400 text-xs mt-1">ID: {user.id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-400 text-sm">
                        Registered: {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-gray-500 text-xs">
                        {new Date(user.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Database Stats */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="card-futuristic p-6 text-center">
            <div className="text-3xl font-bold text-[#6813DE] mb-2">{users.length}</div>
            <div className="text-gray-300">Total Users</div>
          </div>
          <div className="card-futuristic p-6 text-center">
            <div className="text-3xl font-bold text-[#D4B4FF] mb-2">
              {users.filter(user => {
                const createdDate = new Date(user.createdAt);
                const today = new Date();
                return createdDate.toDateString() === today.toDateString();
              }).length}
            </div>
            <div className="text-gray-300">New Today</div>
          </div>
          <div className="card-futuristic p-6 text-center">
            <div className="text-3xl font-bold text-[#6813DE] mb-2">
              {users.length > 0 ? Math.round(users.reduce((acc, user) => {
                const createdDate = new Date(user.createdAt);
                const now = new Date();
                const daysSinceCreation = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
                return acc + daysSinceCreation;
              }, 0) / users.length) : 0}
            </div>
            <div className="text-gray-300">Avg. Account Age (days)</div>
          </div>
        </div>

        {/* Console Instructions */}
        <div className="card-futuristic p-6 mt-8">
          <h3 className="text-lg font-semibold text-white mb-4">Developer Tools</h3>
          <div className="space-y-3 text-sm text-gray-300">
            <p>You can also view users in the browser console:</p>
            <div className="bg-black/20 rounded-lg p-3 font-mono text-xs">
              <div className="text-[#D4B4FF]">// Open browser console (F12) and run:</div>
              <div className="text-white">console.log('All users:', getAllUsers());</div>
            </div>
            <p className="text-gray-400 text-xs">
              Note: This is an in-memory database, so data will reset when the page refreshes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { 
  importMalaysianSignLanguageAsDefault, 
  checkMalaysianGesturesImported, 
  getMalaysianGestureStats,
  MALAYSIAN_SIGN_LANGUAGE_CONFIG 
} from '../lib/malaysianSignLanguageDataset';
import { GestureData } from '../lib/gestureDatabase-client';

interface MalaysianSignLanguageImporterProps {
  onBack: () => void;
  currentUserId: string;
}

export default function MalaysianSignLanguageImporter({ onBack, currentUserId }: MalaysianSignLanguageImporterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isImported, setIsImported] = useState(false);
  const [importedGestures, setImportedGestures] = useState<GestureData[]>([]);
  const [stats, setStats] = useState({ totalGestures: 0, letters: 0, words: 0, numbers: 0 });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Check if Malaysian gestures are already imported
  useEffect(() => {
    const checkImported = checkMalaysianGesturesImported();
    setIsImported(checkImported);
    
    if (checkImported) {
      const currentStats = getMalaysianGestureStats();
      setStats(currentStats);
    }
  }, []);

  const handleImport = async () => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      console.log('Starting Malaysian Sign Language import...');
      const gestures = await importMalaysianSignLanguageAsDefault();
      
      setImportedGestures(gestures);
      setIsImported(true);
      
      const currentStats = getMalaysianGestureStats();
      setStats(currentStats);
      
      setSuccess(`Successfully imported ${gestures.length} Malaysian Sign Language gestures!`);
      console.log('Malaysian Sign Language import completed:', gestures.length, 'gestures');
    } catch (err) {
      console.error('Failed to import Malaysian Sign Language gestures:', err);
      setError('Failed to import Malaysian Sign Language gestures. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearImport = () => {
    if (confirm('Are you sure you want to clear all Malaysian Sign Language gestures? This action cannot be undone.')) {
      try {
        // Clear Malaysian gestures from localStorage
        const stored = localStorage.getItem('SignAll-gestures');
        if (stored) {
          const gestures = JSON.parse(stored);
          const filteredGestures = gestures.filter((gesture: any) => 
            !gesture.description?.includes('Malaysian Sign Language')
          );
          localStorage.setItem('SignAll-gestures', JSON.stringify(filteredGestures));
        }
        
        setIsImported(false);
        setImportedGestures([]);
        setStats({ totalGestures: 0, letters: 0, words: 0, numbers: 0 });
        setSuccess('Malaysian Sign Language gestures cleared successfully.');
      } catch (err) {
        console.error('Failed to clear Malaysian gestures:', err);
        setError('Failed to clear Malaysian Sign Language gestures.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-800">
              Malaysian Sign Language Dataset Importer
            </h1>
            <button
              onClick={onBack}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              ← Back to Admin Panel
            </button>
          </div>
          
          <p className="text-gray-600 text-lg">
            Import the Malaysian Sign Language dataset from Kaggle to enhance your gesture detection system with 
            authentic Malaysian Sign Language gestures.
          </p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Gestures</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalGestures}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Letters</p>
                <p className="text-2xl font-bold text-gray-900">{stats.letters}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Words</p>
                <p className="text-2xl font-bold text-gray-900">{stats.words}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-full">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Numbers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.numbers}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Import Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Dataset Import</h2>
          
          {isImported ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-green-800 font-medium">
                    Malaysian Sign Language gestures are already imported!
                  </p>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={handleImport}
                  disabled={isLoading}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Re-importing...' : 'Re-import Dataset'}
                </button>
                
                <button
                  onClick={handleClearImport}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Clear Imported Gestures
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-blue-800">
                    Import the Malaysian Sign Language dataset to add authentic gestures to your system.
                  </p>
                </div>
              </div>
              
              <button
                onClick={handleImport}
                disabled={isLoading}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Importing...' : 'Import Malaysian Sign Language Dataset'}
              </button>
            </div>
          )}
        </div>

        {/* Dataset Information */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Dataset Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Source</h3>
              <p className="text-gray-600">
                Malaysian Sign Language Classification Dataset from Kaggle
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Content</h3>
              <ul className="text-gray-600 space-y-1">
                <li>• Letters A-Z</li>
                <li>• Numbers 0-9</li>
                <li>• Common words and phrases</li>
                <li>• Authentic Malaysian Sign Language gestures</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Format</h3>
              <p className="text-gray-600">
                Images with corresponding labels, converted to hand landmark data
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Integration</h3>
              <p className="text-gray-600">
                Automatically integrated as default gestures for all users
              </p>
            </div>
          </div>
        </div>

        {/* Imported Gestures List */}
        {importedGestures.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Imported Gestures</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {importedGestures.map((gesture, index) => (
                <div key={gesture.id || index} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-800">{gesture.letter}</h3>
                    <span className="text-sm text-gray-500">Level {gesture.level}</span>
                  </div>
                  
                  {gesture.word && (
                    <p className="text-sm text-gray-600 mb-2">Word: {gesture.word}</p>
                  )}
                  
                  <p className="text-sm text-gray-500">{gesture.description}</p>
                  
                  <div className="mt-2 flex items-center text-xs text-gray-400">
                    <span>Hand: {gesture.hand}</span>
                    <span className="mx-2">•</span>
                    <span>Frames: {gesture.landmarks.length}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-green-800">{success}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

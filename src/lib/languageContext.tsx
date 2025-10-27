'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ms';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation object
const translations = {
  en: {
    // Main Menu
    'welcome': 'Welcome',
    'startLearning': 'Start Learning',
    'progressDashboard': 'Progress Dashboard',
    'settings': 'Settings',
    'about': 'About',
    'viewDatabase': 'View Database',
    'logout': 'Logout',
    'backToHome': 'Back to Home',
    'learnBIM': 'Learn Bahasa Isyarat Malaysia(BIM) with AI',
    
    // Level Selection
    'learnTheRopes': 'Learn the ropes of BIM!',
    'beginner': 'Beginner',
    'elementary': 'Elementary',
    'intermediate': 'Intermediate',
    'advanced': 'Advanced',
    'expert': 'Expert',
    'basicGestures': 'Basic gestures and simple signs',
    'commonWords': 'Common words and phrases',
    'complexGestures': 'Complex gestures and sentences',
    'professionalSigns': 'Professional and technical signs',
    'masterLevel': 'Master-level complex communication',
    'startLevel': 'Start Level',
    'mainMenu': 'Main Menu',
    
    // Settings
    'learningPreferences': 'Learning Preferences',
    'dominantHand': 'Dominant Hand',
    'rightHand': 'Right Hand',
    'leftHand': 'Left Hand',
    'bothHands': 'Both Hands',
    'learningSpeed': 'Learning Speed',
    'slow': 'Slow',
    'medium': 'Medium',
    'fast': 'Fast',
    'privacy': 'Privacy',
    'saveProgress': 'Save learning progress',
    'allowAnalytics': 'Allow analytics',
    'app': 'App',
    'theme': 'Theme',
    'dark': 'Dark',
    'light': 'Light',
    'auto': 'Auto',
    'language': 'Language',
    'english': 'English',
    'spanish': 'Spanish',
    'french': 'French',
    
    // Common
    'level': 'Level',
    'admin': 'ADMIN',
    'demo': 'Demo',
    'github': 'GitHub',
    
    // Landing Page
    'getStarted': 'Get Started',
    'learnSignLanguage': 'Learn Sign Language with AI',
    'description': 'Master Bahasa Isyarat Malaysia (BIM) through interactive AI-powered lessons',
    'features': 'Features',
    'aiPowered': 'AI-Powered Learning',
    'aiDescription': 'Advanced gesture recognition technology',
    'interactive': 'Interactive Lessons',
    'interactiveDescription': 'Hands-on practice with real-time feedback',
    'progress': 'Track Progress',
    'progressDescription': 'Monitor your learning journey',
    'startNow': 'Start Learning Now',
    
    // Auth Page
    'signIn': 'Sign In',
    'signUp': 'Sign Up',
    'email': 'Email',
    'password': 'Password',
    'username': 'Username',
    'confirmPassword': 'Confirm Password',
    'alreadyHaveAccount': 'Already have an account?',
    'dontHaveAccount': "Don't have an account?",
    'signInHere': 'Sign in here',
    'signUpHere': 'Sign up here',
    'forgotPassword': 'Forgot Password?',
    'rememberMe': 'Remember me',
    
    // Progress Dashboard
    'progressDashboard': 'Progress Dashboard',
    'overallProgress': 'Overall Progress',
    'completedLessons': 'Completed Lessons',
    'currentStreak': 'Current Streak',
    'totalTime': 'Total Learning Time',
    'achievements': 'Achievements',
    'recentActivity': 'Recent Activity',
    'continueLearning': 'Continue Learning',
    'viewAll': 'View All',
    
    // Settings Page
    'settings': 'Settings',
    'general': 'General',
    'notifications': 'Notifications',
    'privacy': 'Privacy',
    'account': 'Account',
    'preferences': 'Preferences',
    'save': 'Save',
    'cancel': 'Cancel',
    'reset': 'Reset',
    'deleteAccount': 'Delete Account',
    'changePassword': 'Change Password',
    'currentPassword': 'Current Password',
    'newPassword': 'New Password',
    'confirmNewPassword': 'Confirm New Password',
    
    // About Page
    'about': 'About',
    'mission': 'Our Mission',
    'missionDescription': 'SignAll is designed to make gesture recognition and sign language learning accessible to everyone. Using cutting-edge AI technology, we provide a private, secure, and effective way to learn and practice gestures.',
    'technology': 'Technology',
    'technologyDescription': 'Built with MediaPipe and advanced computer vision, our platform runs entirely in your browser. No data leaves your device, ensuring complete privacy while providing real-time gesture recognition and learning feedback.',
    'keyFeatures': 'Key Features',
    'realTimeRecognition': 'Real-time Recognition',
    'realTimeDescription': 'Advanced AI analyzes your gestures instantly',
    'privacyFirst': 'Privacy First',
    'privacyDescription': 'All processing happens locally in your browser',
    'customGestures': 'Custom Gestures',
    'customGesturesDescription': 'Create and train your own gesture library',
    'versionInfo': 'Version Information',
    'versionNumber': 'SignAll v1.0.0',
    'builtWith': 'Built with Next.js, MediaPipe, and TypeScript',
    'team': 'Our Team',
    'contact': 'Contact Us',
    'version': 'Version',
    'lastUpdated': 'Last Updated',
    
    // Game Layout
    'match': 'Match',
    'target': 'Target',
    'tryAgain': 'Try Again',
    'next': 'Next',
    'skip': 'Skip',
    'score': 'Score',
    'time': 'Time',
    'accuracy': 'Accuracy',
    'detectedGesture': 'Detected Gesture',
    'copyGesture': 'Copy the gesture shown on the left',
    'positionHand': 'Position your hand in the webcam view',
    'loading': 'Loading...',
    'loadingGestures': 'Loading Gestures...',
    'pleaseWait': 'Please wait while we load the gesture data',
    
    // Admin Panel
    'adminPanel': 'Admin Panel',
    'userManagement': 'User Management',
    'gestureManagement': 'Gesture Management',
    'systemSettings': 'System Settings',
    'backToMenu': 'Back to Menu',
    'totalUsers': 'Total Users',
    'activeUsers': 'Active Users',
    'gestureCount': 'Gesture Count',
    'manageGestures': 'Manage Gestures',
    'manageUsers': 'Manage Users',
    'systemLogs': 'System Logs',
    
    // Admin Gesture Manager
    'gestureManager': 'Gesture Manager',
    'createNewGesture': 'Create New Gesture',
    'editGesture': 'Edit Gesture',
    'deleteGesture': 'Delete Gesture',
    'testGesture': 'Test Gesture',
    'recordGesture': 'Record Gesture',
    'stopRecording': 'Stop Recording',
    'saveGesture': 'Save Gesture',
    'updateGesture': 'Update Gesture',
    'gestureName': 'Gesture Name',
    'gestureDescription': 'Gesture Description',
    'selectHand': 'Select Hand',
    'selectType': 'Select Type',
    'letter': 'Letter',
    'number': 'Number',
    'word': 'Word',
    'phrase': 'Phrase',
    'leftHand': 'Left Hand',
    'rightHand': 'Right Hand',
    'bothHands': 'Both Hands',
    'recording': 'Recording...',
    'testing': 'Testing...',
    'accuracyScore': 'Accuracy Score',
    'framesCaptured': 'Frames Captured',
    'handsDetected': 'Hands Detected',
    'startRecording': 'Start Recording',
    'stopTesting': 'Stop Testing',
    'startTesting': 'Start Testing',
    'edit': 'Edit',
    'delete': 'Delete',
    'back': 'Back',
    'close': 'Close',
    'confirm': 'Confirm',
    'cancel': 'Cancel',
    'success': 'Success',
    'error': 'Error',
    'warning': 'Warning',
    'info': 'Info'
  },
  ms: {
    // Main Menu
    'welcome': 'Selamat Datang',
    'startLearning': 'Mula Belajar',
    'progressDashboard': 'Dashboard Kemajuan',
    'settings': 'Tetapan',
    'about': 'Tentang',
    'viewDatabase': 'Lihat Pangkalan Data',
    'logout': 'Log Keluar',
    'backToHome': 'Kembali ke Laman Utama',
    'learnBIM': 'Belajar Bahasa Isyarat Malaysia(BIM) dengan AI',
    
    // Level Selection
    'learnTheRopes': 'Pelajari asas BIM!',
    'beginner': 'Pemula',
    'elementary': 'Asas',
    'intermediate': 'Sederhana',
    'advanced': 'Lanjutan',
    'expert': 'Pakar',
    'basicGestures': 'Isyarat asas dan tanda mudah',
    'commonWords': 'Perkataan dan frasa biasa',
    'complexGestures': 'Isyarat kompleks dan ayat',
    'professionalSigns': 'Isyarat profesional dan teknikal',
    'masterLevel': 'Komunikasi kompleks tahap master',
    'startLevel': 'Mula Tahap',
    'mainMenu': 'Menu Utama',
    
    // Settings
    'learningPreferences': 'Keutamaan Pembelajaran',
    'dominantHand': 'Tangan Dominan',
    'rightHand': 'Tangan Kanan',
    'leftHand': 'Tangan Kiri',
    'bothHands': 'Kedua-dua Tangan',
    'learningSpeed': 'Kelajuan Pembelajaran',
    'slow': 'Lambat',
    'medium': 'Sederhana',
    'fast': 'Cepat',
    'privacy': 'Privasi',
    'saveProgress': 'Simpan kemajuan pembelajaran',
    'allowAnalytics': 'Benarkan analitik',
    'app': 'Aplikasi',
    'theme': 'Tema',
    'dark': 'Gelap',
    'light': 'Terang',
    'auto': 'Auto',
    'language': 'Bahasa',
    'english': 'Bahasa Inggeris',
    'spanish': 'Bahasa Sepanyol',
    'french': 'Bahasa Perancis',
    
    // Common
    'level': 'Tahap',
    'admin': 'PENTADBIR',
    'demo': 'Demo',
    'github': 'GitHub',
    
    // Landing Page
    'getStarted': 'Mula Sekarang',
    'learnSignLanguage': 'Belajar Bahasa Isyarat dengan AI',
    'description': 'Menguasai Bahasa Isyarat Malaysia (BIM) melalui pelajaran interaktif berkuasa AI',
    'features': 'Ciri-ciri',
    'aiPowered': 'Pembelajaran Berkuasa AI',
    'aiDescription': 'Teknologi pengiktirafan isyarat canggih',
    'interactive': 'Pelajaran Interaktif',
    'interactiveDescription': 'Latihan praktikal dengan maklum balas masa nyata',
    'progress': 'Jejak Kemajuan',
    'progressDescription': 'Pantau perjalanan pembelajaran anda',
    'startNow': 'Mula Belajar Sekarang',
    
    // Auth Page
    'signIn': 'Log Masuk',
    'signUp': 'Daftar',
    'email': 'E-mel',
    'password': 'Kata Laluan',
    'username': 'Nama Pengguna',
    'confirmPassword': 'Sahkan Kata Laluan',
    'alreadyHaveAccount': 'Sudah ada akaun?',
    'dontHaveAccount': 'Tiada akaun?',
    'signInHere': 'Log masuk di sini',
    'signUpHere': 'Daftar di sini',
    'forgotPassword': 'Lupa Kata Laluan?',
    'rememberMe': 'Ingat saya',
    
    // Progress Dashboard
    'progressDashboard': 'Dashboard Kemajuan',
    'overallProgress': 'Kemajuan Keseluruhan',
    'completedLessons': 'Pelajaran Selesai',
    'currentStreak': 'Siri Semasa',
    'totalTime': 'Jumlah Masa Belajar',
    'achievements': 'Pencapaian',
    'recentActivity': 'Aktiviti Terkini',
    'continueLearning': 'Teruskan Belajar',
    'viewAll': 'Lihat Semua',
    
    // Settings Page
    'settings': 'Tetapan',
    'general': 'Umum',
    'notifications': 'Notifikasi',
    'privacy': 'Privasi',
    'account': 'Akaun',
    'preferences': 'Keutamaan',
    'save': 'Simpan',
    'cancel': 'Batal',
    'reset': 'Set Semula',
    'deleteAccount': 'Padam Akaun',
    'changePassword': 'Tukar Kata Laluan',
    'currentPassword': 'Kata Laluan Semasa',
    'newPassword': 'Kata Laluan Baru',
    'confirmNewPassword': 'Sahkan Kata Laluan Baru',
    
    // About Page
    'about': 'Tentang',
    'mission': 'Misi Kami',
    'missionDescription': 'SignAll direka untuk menjadikan pengiktirafan isyarat dan pembelajaran bahasa isyarat boleh diakses oleh semua. Menggunakan teknologi AI canggih, kami menyediakan cara yang peribadi, selamat, dan berkesan untuk belajar dan berlatih isyarat.',
    'technology': 'Teknologi',
    'technologyDescription': 'Dibina dengan MediaPipe dan penglihatan komputer canggih, platform kami berjalan sepenuhnya dalam pelayar anda. Tiada data meninggalkan peranti anda, memastikan privasi lengkap sambil menyediakan pengiktirafan isyarat masa nyata dan maklum balas pembelajaran.',
    'keyFeatures': 'Ciri-ciri Utama',
    'realTimeRecognition': 'Pengiktirafan Masa Nyata',
    'realTimeDescription': 'AI canggih menganalisis isyarat anda dengan serta-merta',
    'privacyFirst': 'Privasi Diutamakan',
    'privacyDescription': 'Semua pemprosesan berlaku secara tempatan dalam pelayar anda',
    'customGestures': 'Isyarat Tersuai',
    'customGesturesDescription': 'Cipta dan latih perpustakaan isyarat anda sendiri',
    'versionInfo': 'Maklumat Versi',
    'versionNumber': 'SignAll v1.0.0',
    'builtWith': 'Dibina dengan Next.js, MediaPipe, dan TypeScript',
    'team': 'Pasukan Kami',
    'contact': 'Hubungi Kami',
    'version': 'Versi',
    'lastUpdated': 'Kemaskini Terakhir',
    
    // Game Layout
    'match': 'Padan',
    'target': 'Sasaran',
    'tryAgain': 'Cuba Lagi',
    'next': 'Seterusnya',
    'skip': 'Langkau',
    'score': 'Mata',
    'time': 'Masa',
    'accuracy': 'Ketepatan',
    'detectedGesture': 'Isyarat Dikesan',
    'copyGesture': 'Salin isyarat yang ditunjukkan di sebelah kiri',
    'positionHand': 'Letakkan tangan anda dalam pandangan webcam',
    'loading': 'Memuatkan...',
    'loadingGestures': 'Memuatkan Isyarat...',
    'pleaseWait': 'Sila tunggu sementara kami memuatkan data isyarat',
    
    // Admin Panel
    'adminPanel': 'Panel Pentadbir',
    'userManagement': 'Pengurusan Pengguna',
    'gestureManagement': 'Pengurusan Isyarat',
    'systemSettings': 'Tetapan Sistem',
    'backToMenu': 'Kembali ke Menu',
    'totalUsers': 'Jumlah Pengguna',
    'activeUsers': 'Pengguna Aktif',
    'gestureCount': 'Bilangan Isyarat',
    'manageGestures': 'Urus Isyarat',
    'manageUsers': 'Urus Pengguna',
    'systemLogs': 'Log Sistem',
    
    // Admin Gesture Manager
    'gestureManager': 'Pengurus Isyarat',
    'createNewGesture': 'Cipta Isyarat Baru',
    'editGesture': 'Edit Isyarat',
    'deleteGesture': 'Padam Isyarat',
    'testGesture': 'Uji Isyarat',
    'recordGesture': 'Rakam Isyarat',
    'stopRecording': 'Hentikan Rakaman',
    'saveGesture': 'Simpan Isyarat',
    'updateGesture': 'Kemaskini Isyarat',
    'gestureName': 'Nama Isyarat',
    'gestureDescription': 'Penerangan Isyarat',
    'selectHand': 'Pilih Tangan',
    'selectType': 'Pilih Jenis',
    'letter': 'Huruf',
    'number': 'Nombor',
    'word': 'Perkataan',
    'phrase': 'Frasa',
    'leftHand': 'Tangan Kiri',
    'rightHand': 'Tangan Kanan',
    'bothHands': 'Kedua-dua Tangan',
    'recording': 'Merakam...',
    'testing': 'Menguji...',
    'accuracyScore': 'Skor Ketepatan',
    'framesCaptured': 'Bingkai Dirakam',
    'handsDetected': 'Tangan Dikesan',
    'startRecording': 'Mula Rakaman',
    'stopTesting': 'Hentikan Ujian',
    'startTesting': 'Mula Ujian',
    'edit': 'Edit',
    'delete': 'Padam',
    'back': 'Kembali',
    'close': 'Tutup',
    'confirm': 'Sahkan',
    'cancel': 'Batal',
    'success': 'Berjaya',
    'error': 'Ralat',
    'warning': 'Amaran',
    'info': 'Maklumat'
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('SignAll-language') as Language;
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'ms')) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Save language to localStorage when it changes
  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('SignAll-language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations[typeof language]] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

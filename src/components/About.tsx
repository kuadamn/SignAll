'use client';

import { useLanguage } from '@/lib/languageContext';

type User = {
  id: string;
  email: string;
  username: string;
};

type AboutProps = {
  user: User;
  onBack: () => void;
};

export default function About({ user, onBack }: AboutProps) {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-gradient)' }}>
      {/* Header */}
      <div className="w-full bg-black/30 backdrop-blur-md border-b border-white/20 px-6 py-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>{t('backToMenu')}</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-white">{t('welcome')}, {user.username}</span>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-sm font-semibold text-white">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            <span className="text-purple-500">Sign</span>
            <span className="text-white">All</span>
          </h1>
          <p className="text-xl text-gray-300">{t('learnSignLanguage')}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Mission */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <h2 className="text-2xl font-semibold text-white mb-4">{t('mission')}</h2>
            <p className="text-gray-300 leading-relaxed">
              {t('missionDescription')}
            </p>
          </div>

          {/* Technology */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <h2 className="text-2xl font-semibold text-white mb-4">{t('technology')}</h2>
            <p className="text-gray-300 leading-relaxed">
              {t('technologyDescription')}
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="mb-12">
          <h2 className="text-3xl font-semibold text-white mb-6 text-center">{t('keyFeatures')}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('realTimeRecognition')}</h3>
              <p className="text-gray-400 text-sm">{t('realTimeDescription')}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('privacyFirst')}</h3>
              <p className="text-gray-400 text-sm">{t('privacyDescription')}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v2m0 0a2 2 0 104 0m-4 0a2 2 0 104 0m0 0v2m0-6V4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t('customGestures')}</h3>
              <p className="text-gray-400 text-sm">{t('customGesturesDescription')}</p>
            </div>
          </div>
        </div>

        {/* Version Info */}
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center">
          <h3 className="text-lg font-semibold text-white mb-2">{t('versionInfo')}</h3>
          <p className="text-gray-400">{t('versionNumber')}</p>
          <p className="text-gray-400 text-sm mt-2">{t('builtWith')}</p>
        </div>
      </div>
    </div>
  );
}

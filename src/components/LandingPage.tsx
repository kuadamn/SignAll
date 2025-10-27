'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/languageContext';

type User = {
  id: string;
  email: string;
  username: string;
};

type LandingPageProps = {
  onGetStarted: () => void;
  onContinueLearning?: () => void;
  onLogout?: () => void;
  user?: User | null; 
};

export default function LandingPage({ onGetStarted, onContinueLearning, onLogout, user }: LandingPageProps) {
  const { t } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-gradient)' }}>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 pt-20 pb-16">
          <div className="text-center slide-in">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              {user ? `${t('welcome')}, ${user.username}!` : t('learnSignLanguage')}
              <span className="block text-gradient">
                {user ? t('continueLearning') : t('aiPowered')}
              </span>
            </h1>
            <p className="mt-6 text-xl md:text-2xl text-purple-800 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed fade-in" style={{ color: 'var(--text-secondary)' }}>
              {user 
                ? t('description')
                : t('description')
              }
            </p>
            
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 fade-in">
              <button
                className="btn-primary px-8 py-4 text-lg font-semibold hover-lift hover-glow"
                onClick={user ? onContinueLearning : onGetStarted}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                {user ? t('continueLearning') : t('startNow')}
              </button>
              <button className="px-8 py-4 border border-[#6813DE]/50 rounded-xl text-lg font-medium hover:bg-[#6813DE]/10 transition-all duration-300 hover:border-[#6813DE] glass">
                Watch Demo
              </button>
            </div>

            {/* Logout button for logged-in users */}
            {user && onLogout && (
              <div className="mt-6 fade-in">
                <button
                  onClick={onLogout}
                  className="px-6 py-2 text-sm text-gray-300 hover:text-white transition-colors border border-gray-500/50 rounded-lg hover:border-red-500/50 hover:bg-red-500/10"
                >
                  Logout
                </button>
              </div>
            )}

            <div className="mt-8 flex items-center justify-center gap-8 text-sm text-gray-400 fade-in" style={{ color: 'var(--text-secondary)' }}>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#6813DE] rounded-full glow"></div>
                <span style={{ color: 'var(--text-secondary)' }}>100% Private</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#D4B4FF] rounded-full glow"></div>
                <span style={{ color: 'var(--text-secondary)' }}>No Installation</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#6813DE] rounded-full glow"></div>
                <span style={{ color: 'var(--text-secondary)' }}>Real-time Learning</span>
              </div>
            </div>
          </div>
        </div>

        {/* Background Elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6813DE]/20 rounded-full blur-3xl float"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#D4B4FF]/20 rounded-full blur-3xl float" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#6813DE]/10 rounded-full blur-2xl pulse"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16 slide-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gradient">
              Powerful Features
            </h2>
            <p className="text-xl text-purple-800 dark:text-gray-300 max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
              Everything you need to learn and master gesture recognition
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-futuristic p-8 hover-lift group">
              <div className="w-12 h-12 purple-gradient rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Real-time Recognition</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Advanced computer vision analyzes your hand movements in real-time with instant feedback and accuracy scoring.
              </p>
            </div>

            <div className="card-futuristic p-8 hover-lift group">
              <div className="w-12 h-12 purple-gradient-reverse rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v2m0 0a2 2 0 104 0m-4 0a2 2 0 104 0m0 0v2m0-6V4" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Custom Gestures</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Create and train your own gesture library. Perfect for learning sign language or developing unique communication patterns.
              </p>
            </div>

            <div className="card-futuristic p-8 hover-lift group">
              <div className="w-12 h-12 purple-gradient rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Privacy First</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                All processing happens locally in your browser. Your video never leaves your device, ensuring complete privacy and security.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16 slide-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gradient">
              How It Works
            </h2>
            <p className="text-xl text-purple-800 dark:text-gray-300 max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
              Get started in just three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center fade-in">
              <div className="w-16 h-16 purple-gradient rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-white glow">
                1
              </div>
              <h3 className="text-xl font-semibold mb-4 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Enable Your Camera</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Grant camera permission to start gesture recognition. Your video stays private and secure.
              </p>
            </div>

            <div className="text-center fade-in" style={{animationDelay: '0.2s'}}>
              <div className="w-16 h-16 purple-gradient-reverse rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-white glow">
                2
              </div>
              <h3 className="text-xl font-semibold mb-4 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Choose Your Hand</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Select your dominant hand for optimal gesture recognition and learning experience.
              </p>
            </div>

            <div className="text-center fade-in" style={{animationDelay: '0.4s'}}>
              <div className="w-16 h-16 purple-gradient rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-white glow">
                3
              </div>
              <h3 className="text-xl font-semibold mb-4 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Start Learning</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Begin practicing gestures with real-time feedback and create your custom gesture library.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Malaysian Sign Language Facts Section */}
      <section className="py-20 glass">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center mb-16 slide-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gradient">
              Did You Know?
            </h2>
            <p className="text-xl text-purple-800 dark:text-gray-300 max-w-3xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
              Discover the fascinating world of Bahasa Isyarat Malaysia (BIM) and why learning it matters
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="card-futuristic p-6 hover-lift group">
              <div className="w-12 h-12 purple-gradient rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Official Recognition</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                BIM was officially recognized as a language in Malaysia in 2008, making it an important part of the country's linguistic diversity.
              </p>
            </div>

            <div className="card-futuristic p-6 hover-lift group">
              <div className="w-12 h-12 purple-gradient-reverse rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Unique Grammar</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                BIM has its own grammar structure that differs from spoken Malay, with spatial relationships and facial expressions playing crucial roles.
              </p>
            </div>

            <div className="card-futuristic p-6 hover-lift group">
              <div className="w-12 h-12 purple-gradient rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-1.656-.895-3-2-3s-2 1.344-2 3v2m0 0H7m0 0v-2c0-1.656.895-3 2-3s2 1.344 2 3v2m0 0v-2a3 3 0 015.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-1.656.895-3 2-3s2 1.344 2 3v2" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Growing Community</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Over 30,000 deaf and hard-of-hearing individuals in Malaysia use BIM as their primary means of communication.
              </p>
            </div>

            <div className="card-futuristic p-6 hover-lift group">
              <div className="w-12 h-12 purple-gradient-reverse rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Cultural Integration</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                BIM incorporates Malaysian cultural elements and expressions, making it a unique reflection of the country's identity.
              </p>
            </div>

            <div className="card-futuristic p-6 hover-lift group">
              <div className="w-12 h-12 purple-gradient rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Educational Impact</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Learning BIM helps break down communication barriers and promotes inclusivity in Malaysian society.
              </p>
            </div>

            <div className="card-futuristic p-6 hover-lift group">
              <div className="w-12 h-12 purple-gradient-reverse rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 glow">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-black dark:text-white" style={{ color: 'var(--text-primary)' }}>Technology Bridge</h3>
              <p className="text-purple-800 dark:text-gray-300 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                AI-powered gesture recognition technology like SignAll makes learning BIM more accessible and interactive than ever before.
              </p>
            </div>
          </div>

          <div className="text-center mt-12 fade-in">
            <button
              className="btn-primary px-10 py-5 text-xl font-semibold hover-lift hover-glow"
              onClick={user ? onContinueLearning : onGetStarted}
            >
              {user ? 'Continue Learning BIM' : 'Start Learning BIM Today'}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-[#6813DE]/20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="h-8 w-8 rounded-lg purple-gradient shadow-sm glow" />
              <span className="text-lg font-semibold text-gradient">SignAll</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-purple-800 dark:text-gray-400">
              <a href="#" className="hover:text-[#D4B4FF] transition-colors">Privacy</a>
              <a href="#" className="hover:text-[#D4B4FF] transition-colors">Terms</a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-[#D4B4FF] transition-colors">GitHub</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-[#6813DE]/20 text-center text-sm text-purple-800 dark:text-gray-500">
            <p>&copy; 2025 SignAll. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

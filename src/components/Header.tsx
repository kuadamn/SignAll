'use client';

type User = {
  id: string;
  email: string;
  username: string;
};

type HeaderProps = {
  onBackToLanding?: () => void;
  user?: User | null;
  onLogout?: () => void;
};

export default function Header({ onBackToLanding, user, onLogout }: HeaderProps) {
  return (
    <header className="w-full bg-black/20 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg purple-gradient shadow-lg glow border border-white/20" />
          <span className="text-lg font-semibold tracking-tight text-white drop-shadow-lg">SignAll</span>
        </div>
        
        <div className="flex items-center gap-4">
          {onBackToLanding && (
            <button
              onClick={onBackToLanding}
              className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-black/40 hover:bg-black/60 transition-all duration-300 border border-white/30 rounded-lg hover:border-white/50 backdrop-blur-sm shadow-lg hover:shadow-xl"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Home
            </button>
          )}
          
          {user && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-2 bg-black/40 rounded-lg border border-white/30 backdrop-blur-sm shadow-lg">
                <div className="w-6 h-6 purple-gradient rounded-full flex items-center justify-center glow border border-white/20">
                  <span className="text-xs font-semibold text-white">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-sm text-white font-medium">{user.username}</span>
              </div>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="px-3 py-2 text-sm text-white bg-red-600/80 hover:bg-red-600 transition-all duration-300 border border-red-500/50 rounded-lg hover:border-red-400 shadow-lg hover:shadow-xl backdrop-blur-sm"
                >
                  Logout
                </button>
              )}
            </div>
          )}
          
          <nav className="hidden sm:flex items-center gap-4 text-sm">
            <a href="#demo" className="text-white hover:text-[#D4B4FF] transition-colors font-medium drop-shadow-sm">Demo</a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-white hover:text-[#D4B4FF] transition-colors font-medium drop-shadow-sm">GitHub</a>
          </nav>
        </div>
      </div>
    </header>
  );
}



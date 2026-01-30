
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { getConnectionStatus } from '../store';

interface LayoutProps {
  children: React.ReactNode;
  user?: UserProfile | null;
  isDark: boolean;
  toggleTheme: () => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, isDark, toggleTheme, onLogout }) => {
  const [status, setStatus] = useState(getConnectionStatus());

  useEffect(() => {
    // Check status periodically or could be improved with an event listener in store
    const interval = setInterval(() => {
      setStatus(getConnectionStatus());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-100 dark:shadow-none">
                  P
                </div>
                <div className="flex flex-col">
                  <h1 className="text-lg font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 leading-none">
                    RAD5 Pulse
                  </h1>
                  <div className="mt-1 flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${status === 'cloud' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
                    <span className={`text-[8px] font-black uppercase tracking-widest ${status === 'cloud' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                      {status === 'cloud' ? 'Cloud Sync' : 'Local Mode'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                aria-label="Toggle Theme"
              >
                {isDark ? '☀️' : '🌙'}
              </button>

              {user && (
                <div className="flex items-center gap-4 border-l border-slate-200 dark:border-slate-700 pl-4">
                  <div className="hidden sm:block text-right">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-none">{user.name}</div>
                    <div className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-tighter">{user.role}</div>
                  </div>
                  <img src={user.avatar} className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700" alt="Avatar" />
                  <button 
                    onClick={onLogout}
                    className="text-xs text-slate-400 hover:text-red-500 font-bold transition-colors"
                  >
                    EXIT
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 py-6 transition-colors">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 dark:text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} RAD5 Academy Pulse. Keeping virtual learning human.
        </div>
      </footer>
    </div>
  );
};

export default Layout;
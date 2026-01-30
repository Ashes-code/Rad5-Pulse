
import React, { useState } from 'react';
import { UserRole } from '../types';

interface LandingPageProps {
  onJoin: (name: string, role: UserRole) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onJoin }) => {
  const [name, setName] = useState('');

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="text-center max-w-2xl mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-widest mb-6">
          Human-Centered Virtual Learning
        </div>
        <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4 sm:text-6xl tracking-tight leading-tight">
          Participation <span className="text-indigo-600 dark:text-indigo-400 underline decoration-indigo-200 dark:decoration-indigo-800">Visualized.</span>
        </h2>
        <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          RAD5 Pulse makes your presence felt in every session. No complex login required—just jump in and connect.
        </p>
      </div>

      <div className="w-full max-w-xl bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800">
        <div className="mb-8">
          <label className="block text-sm font-black uppercase tracking-widest text-slate-400 mb-2 ml-4">Your Name</label>
          <input 
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="How should we call you?"
            className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 outline-none transition-all font-bold"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <button
            onClick={() => onJoin(name, UserRole.STUDENT)}
            className="group p-8 bg-indigo-50 dark:bg-indigo-900/20 border-2 border-transparent hover:border-indigo-500 rounded-[2rem] text-left transition-all"
          >
            <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🎓</div>
            <div className="font-black text-slate-900 dark:text-white">Join as Student</div>
            <div className="text-xs text-slate-500 mt-1">Engage and signal</div>
          </button>

          <button
            onClick={() => onJoin(name, UserRole.TUTOR)}
            className="group p-8 bg-purple-50 dark:bg-purple-900/20 border-2 border-transparent hover:border-purple-500 rounded-[2rem] text-left transition-all"
          >
            <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">💡</div>
            <div className="font-black text-slate-900 dark:text-white">Join as Tutor</div>
            <div className="text-xs text-slate-500 mt-1">Mentor and monitor</div>
          </button>
        </div>
      </div>

      <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-12 text-center max-w-4xl opacity-60">
        <div className="group">
          <div className="text-indigo-600 dark:text-indigo-400 font-bold text-lg mb-1">Human-Centered</div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Focuses on how learners feel, not just what they know.</p>
        </div>
        <div className="group">
          <div className="text-purple-600 dark:text-purple-400 font-bold text-lg mb-1">Real-Time Pulse</div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Live signals that update without interrupting session flow.</p>
        </div>
        <div className="group">
          <div className="text-pink-600 dark:text-pink-400 font-bold text-lg mb-1">AI Insights</div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Automatic summaries that help tutors follow up meaningfully.</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

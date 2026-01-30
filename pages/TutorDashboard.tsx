
import React, { useState, useEffect, useMemo } from 'react';
import { Session, ParticipationSignal, CheckIn, Reflection, SessionInsight, UserProfile } from '../types';
import { syncSignals, syncCheckIns, syncReflections } from '../store';
import { SIGNAL_METADATA } from '../constants';
import { generateSessionInsights } from '../services/geminiService';

interface TutorDashboardProps {
  session: Session;
  user: UserProfile;
}

const TutorDashboard: React.FC<TutorDashboardProps> = ({ session, user }) => {
  const [signals, setSignals] = useState<ParticipationSignal[]>([]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [insights, setInsights] = useState<SessionInsight | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const unsubS = syncSignals(session.id, setSignals);
    const unsubC = syncCheckIns(session.id, setCheckIns);
    const unsubR = syncReflections(session.id, setReflections);
    return () => { unsubS(); unsubC(); unsubR(); };
  }, [session.id]);

  const signalCounts = useMemo(() => {
    return signals.reduce((acc, s) => {
      acc[s.type] = (acc[s.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [signals]);

  const avgConfidence = useMemo(() => {
    if (checkIns.length === 0) return 0;
    return (checkIns.reduce((sum, c) => sum + c.confidence, 0) / checkIns.length).toFixed(1);
  }, [checkIns]);

  const handleGenerateInsights = async () => {
    setIsGenerating(true);
    const result = await generateSessionInsights(reflections);
    setInsights(result);
    setIsGenerating(false);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Session Hero / Readiness Dashboard */}
      <div className="glass rounded-[2.5rem] p-10 border border-white/20 dark:border-slate-800 shadow-2xl flex flex-col lg:flex-row justify-between items-center gap-10">
        <div className="text-center lg:text-left">
          <div className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-full uppercase tracking-widest inline-block mb-3">
            Tutor Control Room • {session.cohort}
          </div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2">{session.title}</h2>
          <p className="text-slate-500 font-medium">Monitoring human engagement in real-time.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-4xl font-black text-slate-900 dark:text-white mb-1">{checkIns.length}</div>
            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Active Peers</div>
          </div>
          <div className="text-center">
            <div className={`text-4xl font-black mb-1 ${Number(avgConfidence) < 3 ? 'text-orange-500' : 'text-emerald-500'}`}>
              {avgConfidence}
            </div>
            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Readiness</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-black text-indigo-600 dark:text-indigo-400 mb-1">{signals.length}</div>
            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Total Pulses</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-black text-purple-600 dark:text-purple-400 mb-1">{reflections.length}</div>
            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Growth Loop</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Human Signals */}
        <div className="lg:col-span-1 space-y-8">
          <div className="glass rounded-[2.5rem] p-8 border border-white/20 dark:border-slate-800 h-full flex flex-col shadow-xl">
            <h3 className="text-xl font-black mb-6 flex items-center justify-between">
              Intentions Wall
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-400 px-3 py-1 rounded-full uppercase tracking-widest">Arrivals</span>
            </h3>
            <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar max-h-[600px]">
              {checkIns.length === 0 ? (
                <div className="text-slate-300 dark:text-slate-700 text-sm text-center py-20 italic">No one has checked in yet.</div>
              ) : (
                checkIns.map((c) => (
                  <div key={c.id} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] text-white font-bold">L</div>
                        <span className="text-xs font-black dark:text-slate-300">Learner {c.userId.slice(-4)}</span>
                      </div>
                      <div className={`text-[10px] font-black px-2 py-1 rounded-lg ${c.confidence < 3 ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        CONF: {c.confidence}
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed italic border-l-2 border-indigo-200 dark:border-indigo-900 pl-3">
                      "{c.intention}"
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Interaction & Continuity */}
        <div className="lg:col-span-2 space-y-8">
          {/* Live Engagement Map */}
          <div className="glass rounded-[2.5rem] p-10 border border-white/20 dark:border-slate-800 shadow-xl relative overflow-hidden">
            <div className="flex justify-between items-start mb-10">
              <div>
                <h3 className="text-2xl font-black mb-1">Session Live Ticker</h3>
                <p className="text-slate-400 text-sm font-medium">Watch for confusion peaks in real-time.</p>
              </div>
              <div className="flex gap-2">
                 {Object.entries(SIGNAL_METADATA).map(([type, meta]) => (
                   <div key={type} className="flex flex-col items-center">
                      <span className="text-xl">{meta.emoji}</span>
                      <span className="text-[10px] font-black text-slate-400">{signalCounts[type] || 0}</span>
                   </div>
                 ))}
              </div>
            </div>

            <div className="space-y-3 h-[250px] overflow-hidden flex flex-col-reverse bg-slate-50/50 dark:bg-slate-950/40 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800">
              {signals.slice(-10).map((s, idx) => (
                <div key={s.id} className="flex items-center gap-4 animate-in slide-in-from-bottom-4 duration-500" style={{ opacity: 1 - idx * 0.1 }}>
                  <div className="text-2xl drop-shadow-sm">{SIGNAL_METADATA[s.type].emoji}</div>
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    A learner is <span className={`underline decoration-2 ${SIGNAL_METADATA[s.type].color.split(' ')[1]}`}>{SIGNAL_METADATA[s.type].label}</span>
                  </div>
                  <div className="text-[10px] font-black text-slate-300 dark:text-slate-700 ml-auto uppercase tracking-widest">
                    {new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </div>
                </div>
              ))}
              {signals.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-700">
                   <span className="text-4xl mb-4 grayscale opacity-20">📡</span>
                   <p className="text-sm font-medium">Listening for student pulses...</p>
                </div>
              )}
            </div>
          </div>

          {/* Gemini AI Continuum Block */}
          <div className="bg-indigo-600 dark:bg-indigo-900/40 p-10 rounded-[2.5rem] text-white shadow-2xl relative group overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
               <span className="text-9xl">🧠</span>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8 relative z-10">
              <div>
                <h3 className="text-2xl font-black">AI Cohort Triage</h3>
                <p className="text-indigo-100/70 text-sm font-medium">Analyzing {reflections.length} reflections for session continuity.</p>
              </div>
              <button
                onClick={handleGenerateInsights}
                disabled={reflections.length < 1 || isGenerating}
                className="bg-white dark:bg-white/10 text-indigo-600 dark:text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 disabled:opacity-50 transition-all flex items-center gap-3 shadow-xl"
              >
                {isGenerating ? (
                   <span className="w-4 h-4 border-2 border-indigo-600 dark:border-white border-t-transparent rounded-full animate-spin"></span>
                ) : '🪄 Build Session Continuity'}
              </button>
            </div>

            {insights ? (
              <div className="space-y-8 animate-in fade-in duration-1000 relative z-10">
                <div className="glass p-8 rounded-3xl border border-white/20">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-3">AI Session Summary</h4>
                   <p className="text-indigo-50 leading-relaxed text-sm font-medium">{insights.summary}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="bg-white/5 dark:bg-slate-950/20 p-8 rounded-3xl border border-white/10">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-orange-300 mb-4">Immediate Friction Points</h4>
                      <ul className="space-y-4">
                        {insights.commonConfusion.map((item, i) => (
                          <li key={i} className="text-sm flex items-start gap-3 text-indigo-50/90 leading-snug">
                            <span className="text-orange-400 mt-1">⚠️</span> {item}
                          </li>
                        ))}
                      </ul>
                   </div>
                   <div className="bg-white/5 dark:bg-slate-950/20 p-8 rounded-3xl border border-white/10">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-300 mb-4">Continuity Strategy</h4>
                      <ul className="space-y-4">
                        {insights.followUps.map((item, i) => (
                          <li key={i} className="text-sm flex items-start gap-3 text-indigo-50/90 leading-snug">
                            <span className="text-emerald-400 mt-1">🚀</span> {item}
                          </li>
                        ))}
                      </ul>
                   </div>
                </div>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-white/20 dark:border-indigo-500/30 rounded-3xl text-indigo-200 italic transition-all">
                <span className="text-4xl mb-4 opacity-30">✨</span>
                <p className="text-sm font-medium">
                  {reflections.length === 0 
                    ? "Wait for students to reflect to generate continuity insights." 
                    : "Ready to humanize the data."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorDashboard;

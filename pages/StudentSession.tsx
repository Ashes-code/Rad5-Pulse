import React, { useState, useEffect, useMemo } from 'react';
import { Session, CheckIn, ParticipationSignal, Reflection, SignalType, UserProfile, QuizQuestion } from '../types';
import { SIGNAL_METADATA } from '../constants';
import { addCheckIn, addSignal, addReflection, syncCheckIns, syncReflections, syncSignals } from '../store';

interface StudentSessionProps {
  session: Session;
  user: UserProfile;
  onHome: () => void;
}

const MOCK_QUIZ: QuizQuestion[] = [
  {
    question: "What is the primary difference between Props and State in React?",
    options: [
      "Props are internal, State is external",
      "Props are immutable/passed down, State is managed within the component",
      "They are the same thing",
      "State can only be used in Class components"
    ],
    correctIndex: 1,
    explanation: "Props are like function arguments, passed from parent to child and are read-only. State is managed locally by the component itself."
  },
  {
    question: "Which Hook is used to handle side effects in a functional component?",
    options: ["useState", "useContext", "useEffect", "useMemo"],
    correctIndex: 2,
    explanation: "useEffect is the tool for fetching data, manually changing the DOM, or setting up subscriptions."
  },
  {
    question: "In Node.js, what does 'NPM' stand for?",
    options: ["Node Program Manager", "New Package Module", "Node Package Manager", "Network Protocol Method"],
    correctIndex: 2,
    explanation: "NPM is the world's largest software registry and the default package manager for Node.js."
  }
];

const StudentSession: React.FC<StudentSessionProps> = ({ session, user, onHome }) => {
  const [step, setStep] = useState<'CHECK_IN' | 'LIVE' | 'REFLECTION' | 'QUIZ' | 'FINISHED'>('CHECK_IN');
  const [confidence, setConfidence] = useState(3);
  const [intention, setIntention] = useState('');
  const [clicked, setClicked] = useState('');
  const [unclear, setUnclear] = useState('');
  const [recentSignal, setRecentSignal] = useState<SignalType | null>(null);
  const [allSignals, setAllSignals] = useState<ParticipationSignal[]>([]);
  
  // Quiz State
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const unsubCheck = syncCheckIns(session.id, (list) => {
      if (list.some(c => c.userId === user.uid) && step === 'CHECK_IN') setStep('LIVE');
    });
    const unsubSignals = syncSignals(session.id, setAllSignals);
    return () => { unsubCheck(); unsubSignals(); };
  }, [session.id, user.uid, step]);

  const peerSignals = useMemo(() => {
    return allSignals.filter(s => s.userId !== user.uid).slice(-5).reverse();
  }, [allSignals, user.uid]);

  const handleCheckIn = async () => {
    const checkIn: CheckIn = {
      userId: user.uid,
      sessionId: session.id,
      confidence,
      intention,
      timestamp: new Date().toISOString(),
    };
    try {
      await addCheckIn(checkIn);
    } catch (e) {
      console.warn("Check-in sync failed, proceeding anyway.");
    }
    setStep('LIVE');
  };

  const sendSignal = async (type: SignalType) => {
    const signal: ParticipationSignal = {
      userId: user.uid,
      sessionId: session.id,
      type,
      timestamp: new Date().toISOString(),
    };
    await addSignal(signal);
    setRecentSignal(type);
    setTimeout(() => setRecentSignal(null), 2000);
  };

  const handleSubmitReflection = async () => {
    const ref: Reflection = {
      userId: user.uid,
      sessionId: session.id,
      clicked,
      unclear,
      timestamp: new Date().toISOString(),
    };
    try {
      await addReflection(ref);
    } catch (e) {
      console.warn("Reflection sync failed, proceeding to quiz.");
    } finally {
      // Ensure we move to quiz even if firestore rejects us
      setStep('QUIZ');
    }
  };

  const handleQuizAnswer = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === MOCK_QUIZ[currentQuizIdx].correctIndex) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuizIdx < MOCK_QUIZ.length - 1) {
      setCurrentQuizIdx(i => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setStep('FINISHED');
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-20">
      {/* Dynamic Session Header */}
      <div className="glass rounded-[2rem] p-8 border border-white/20 dark:border-slate-800 mb-8 shadow-2xl transition-all">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold rounded-full uppercase tracking-widest">
                Cohort: {session.cohort}
              </span>
              {session.status === 'LIVE' && (
                <span className="flex items-center gap-1.5 px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[10px] font-bold rounded-full uppercase tracking-widest animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Live
                </span>
              )}
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white leading-tight">{session.title}</h2>
          </div>
          <div className="text-right">
             <div className="text-sm font-medium text-slate-400">Class Presence</div>
             <div className="flex -space-x-2 mt-2 justify-end">
                {[...Array(Math.min(5, allSignals.length))].map((_, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-indigo-500 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold text-white">
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
             </div>
          </div>
        </div>

        {step === 'LIVE' && peerSignals.length > 0 && (
          <div className="flex gap-3 overflow-hidden py-2 border-t border-slate-100 dark:border-slate-800">
            {peerSignals.map((ps, i) => (
              <div key={i} className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-500 dark:text-slate-400 animate-in slide-in-from-right-4">
                <span>{SIGNAL_METADATA[ps.type].emoji}</span>
                <span>A peer feels {SIGNAL_METADATA[ps.type].label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {step === 'CHECK_IN' && (
        <div className="glass rounded-[2rem] p-10 border border-white/20 dark:border-slate-800 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
          <header className="mb-10 text-center">
            <h3 className="text-2xl font-bold mb-2">Before we start...</h3>
            <p className="text-slate-500">How's your learning engine running today?</p>
          </header>
          
          <div className="space-y-10">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-6 text-center">Your Confidence Level</label>
              <div className="flex justify-between items-center gap-3">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    onClick={() => setConfidence(val)}
                    className={`flex-1 aspect-square rounded-3xl font-black text-xl transition-all duration-300 ${
                      confidence === val 
                        ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-400 -translate-y-2' 
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">What's your primary goal?</label>
              <textarea
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder="Ex: Understand state management..."
                className="w-full rounded-3xl border-2 border-slate-100 dark:border-slate-800 focus:border-indigo-500 bg-slate-50 dark:bg-slate-800/50 p-6 text-slate-700 dark:text-slate-200 outline-none transition-all"
                rows={3}
              />
            </div>

            <button
              onClick={handleCheckIn}
              disabled={!intention}
              className="w-full py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-900 rounded-3xl font-bold hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all shadow-2xl"
            >
              Start Session
            </button>
          </div>
        </div>
      )}

      {step === 'LIVE' && (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <a
              href={session.meetLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-[2rem] text-center font-black shadow-2xl hover:scale-[1.02] transition-all"
            >
              <span className="text-4xl mb-3">🎥</span>
              <span className="text-xl">Open Class Call</span>
            </a>
            
            <div className="glass p-8 rounded-[2rem] border border-white/20 dark:border-slate-800 flex flex-col items-center justify-center text-center">
              <span className="text-3xl mb-3">🔥</span>
              <span className="text-lg font-bold">Momentum</span>
              <p className="text-xs text-slate-500 mt-1">{allSignals.length} total pulses.</p>
            </div>
          </div>

          <div className="glass rounded-[2.5rem] p-10 border border-white/20 dark:border-slate-800 shadow-xl">
            <h3 className="text-xl font-black mb-1">Live Pulse</h3>
            <p className="text-slate-500 mb-8 text-sm italic">Signal your status to the tutor.</p>
            
            <div className="grid grid-cols-2 gap-6">
              {(Object.keys(SIGNAL_METADATA) as SignalType[]).map((type) => {
                const meta = SIGNAL_METADATA[type];
                const isActive = recentSignal === type;
                return (
                  <button
                    key={type}
                    onClick={() => sendSignal(type)}
                    className={`p-8 rounded-[2rem] border-2 transition-all duration-300 flex flex-col items-center gap-3 group relative overflow-hidden ${
                      isActive 
                        ? 'bg-white dark:bg-slate-800 scale-105 border-indigo-500 z-10' 
                        : 'bg-slate-50 dark:bg-slate-800/30 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className={`text-5xl transition-transform ${isActive ? 'scale-125 rotate-12' : 'group-hover:scale-110'}`}>
                      {meta.emoji}
                    </span>
                    <span className={`text-xs font-black uppercase tracking-widest ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => setStep('REFLECTION')}
            className="w-full py-6 text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 font-bold transition-all flex items-center justify-center gap-2 group"
          >
            Wrap Up & Reflect
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
      )}

      {step === 'REFLECTION' && (
        <div className="glass rounded-[2rem] p-10 border border-white/20 dark:border-slate-800 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
          <header className="mb-10 text-center">
             <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🏆</div>
             <h3 className="text-2xl font-black mb-2">Session Reflections</h3>
             <p className="text-slate-500">Log your progress before the knowledge check.</p>
          </header>

          <div className="space-y-8">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-4">The "Aha!" Moment</label>
              <textarea
                value={clicked}
                onChange={(e) => setClicked(e.target.value)}
                placeholder="What clicked for you?"
                className="w-full rounded-[2rem] border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-6 outline-none focus:border-emerald-500 transition-all"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-4">The "Still Stuck" Moment</label>
              <textarea
                value={unclear}
                onChange={(e) => setUnclear(e.target.value)}
                placeholder="What was confusing?"
                className="w-full rounded-[2rem] border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-6 outline-none focus:border-orange-500 transition-all"
                rows={3}
              />
            </div>

            <button
              onClick={handleSubmitReflection}
              className="w-full py-5 bg-indigo-600 text-white rounded-3xl font-black hover:bg-indigo-700 transition-all shadow-xl"
            >
              Complete Session & Start Quiz
            </button>
          </div>
        </div>
      )}

      {step === 'QUIZ' && (
        <div 
          key={currentQuizIdx}
          className="glass rounded-[2rem] p-10 border border-white/20 dark:border-slate-800 shadow-2xl animate-in fade-in slide-in-from-right-8 duration-500"
        >
          <header className="mb-8 flex justify-between items-center">
             <div>
                <h3 className="text-2xl font-black">Knowledge Check</h3>
                <p className="text-slate-500 text-sm">Question {currentQuizIdx + 1} of {MOCK_QUIZ.length}</p>
             </div>
             <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-2xl font-bold text-indigo-600 dark:text-indigo-400">
                Score: {score}
             </div>
          </header>

          <div className="space-y-6">
            <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-800">
               <h4 className="text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                  {MOCK_QUIZ[currentQuizIdx].question}
               </h4>
            </div>

            <div className="grid gap-4">
              {MOCK_QUIZ[currentQuizIdx].options.map((opt, i) => {
                const isCorrect = i === MOCK_QUIZ[currentQuizIdx].correctIndex;
                const isSelected = selectedOption === i;
                
                let btnStyle = "bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 hover:border-indigo-400";
                if (isAnswered) {
                  if (isCorrect) btnStyle = "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400";
                  else if (isSelected) btnStyle = "bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700 dark:text-red-400";
                  else btnStyle = "bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 opacity-50";
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleQuizAnswer(i)}
                    disabled={isAnswered}
                    className={`w-full p-5 rounded-2xl text-left font-bold transition-all flex items-center justify-between group ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && isCorrect && <span>✅</span>}
                    {isAnswered && isSelected && !isCorrect && <span>❌</span>}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800 animate-in slide-in-from-top-4">
                <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                  <span className="font-black uppercase tracking-tighter mr-2">Deep Dive:</span>
                  {MOCK_QUIZ[currentQuizIdx].explanation}
                </p>
                <button
                  onClick={nextQuestion}
                  className="mt-6 w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  {currentQuizIdx < MOCK_QUIZ.length - 1 ? 'Next Question' : 'Finish Quiz'}
                  <span>→</span>
                </button>
              </div>
            )}
          </div>
          
          <div className="mt-8 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
             <div 
               className="h-full bg-indigo-500 transition-all duration-500" 
               style={{ width: `${((currentQuizIdx + (isAnswered ? 1 : 0)) / MOCK_QUIZ.length) * 100}%` }}
             ></div>
          </div>
        </div>
      )}

      {step === 'FINISHED' && (
        <div className="glass rounded-[2rem] p-12 text-center border border-white/20 dark:border-slate-800 shadow-2xl animate-in zoom-in-95 duration-700">
           <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
              <span className="text-5xl">🏆</span>
           </div>
           <h3 className="text-4xl font-black mb-4">You're Awesome!</h3>
           <p className="text-slate-500 mb-8 text-lg">
             You scored <span className="font-black text-indigo-600 dark:text-indigo-400">{score}/{MOCK_QUIZ.length}</span>. 
             Every session is a pulse toward mastery.
           </p>
           
           <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 mb-8">
              <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mb-2">Tutor Note</p>
              <p className="italic text-slate-700 dark:text-slate-300">"Great job Alex! Your reflections on state management show you're really paying attention to the data flow. See you in the next session!"</p>
           </div>

           <button
             onClick={onHome}
             className="px-10 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold hover:scale-105 transition-all shadow-xl"
           >
             Return Home
           </button>
        </div>
      )}
    </div>
  );
};

export default StudentSession;
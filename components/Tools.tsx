import React, { useState, useEffect } from 'react';
import { BookOpen, Wind, Brain, Timer, Zap, Scale, CheckCircle, XCircle, Shuffle, ArrowRight, ArrowLeft, Microscope, Layers, Lightbulb } from 'lucide-react';
import { generateReflectionPrompt, getCBTReframe } from '../services/geminiService';
import { trackEvent } from '../services/analyticsService';

export const Tools: React.FC = () => {
  const [journalPrompt, setJournalPrompt] = useState<string | null>(null);
  
  // Urge Surfing State
  const [surfTimer, setSurfTimer] = useState<number | null>(null);
  const [isSurfing, setIsSurfing] = useState(false);

  // Activity Roulette State
  const [activity, setActivity] = useState<string | null>(null);

  // Reality Check State
  const [showReality, setShowReality] = useState(false);

  // Guide State
  const [showGuide, setShowGuide] = useState(false);

  // Breathing Tool State
  const [breathingStage, setBreathingStage] = useState<'inhale' | 'hold' | 'exhale' | 'idle'>('idle');

  // CBT Tool State
  const [thoughtInput, setThoughtInput] = useState('');
  const [cbtResult, setCbtResult] = useState<string | null>(null);
  const [isReframing, setIsReframing] = useState(false);

  const getPrompt = async () => {
    trackEvent('Tool Used', { tool: 'Journal Prompt' });
    setJournalPrompt("Thinking...");
    const prompt = await generateReflectionPrompt();
    setJournalPrompt(prompt);
  };

  const handleCBTReframe = async () => {
    if (!thoughtInput.trim()) return;
    trackEvent('Tool Used', { tool: 'CBT Reframe' });
    setIsReframing(true);
    setCbtResult(null);
    const result = await getCBTReframe(thoughtInput);
    setCbtResult(result);
    setIsReframing(false);
  };

  const toggleSurfTimer = () => {
    if (isSurfing) {
        setIsSurfing(false);
        setSurfTimer(null);
        trackEvent('Tool Used', { tool: 'Urge Surfing', action: 'Stopped' });
    } else {
        setIsSurfing(true);
        setSurfTimer(1200); // 20 minutes in seconds
        trackEvent('Tool Used', { tool: 'Urge Surfing', action: 'Started' });
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSurfing && surfTimer !== null && surfTimer > 0) {
        interval = setInterval(() => {
            setSurfTimer(prev => (prev !== null ? prev - 1 : 0));
        }, 1000);
    } else if (surfTimer === 0) {
        setIsSurfing(false);
        trackEvent('Tool Completed', { tool: 'Urge Surfing' });
    }
    return () => clearInterval(interval);
  }, [isSurfing, surfTimer]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getNewActivity = () => {
    trackEvent('Tool Used', { tool: 'Activity Roulette' });
    const activities = [
        "Take a cold shower immediately.",
        "Do 20 pushups right now.",
        "Go for a 10-minute walk without your phone.",
        "Call a friend or family member.",
        "Clean your room/workspace for 5 minutes.",
        "Drink a large glass of water.",
        "Read 5 pages of a physical book.",
        "Do a 1-minute plank."
    ];
    const random = activities[Math.floor(Math.random() * activities.length)];
    setActivity(random);
  };

  // Simple box breathing animation logic
  const toggleBreathing = () => {
      if (breathingStage !== 'idle') {
          setBreathingStage('idle');
          trackEvent('Tool Used', { tool: 'Breathing', action: 'Stopped' });
      } else {
          setBreathingStage('inhale');
          trackEvent('Tool Used', { tool: 'Breathing', action: 'Started' });
      }
  };

  useEffect(() => {
      if (breathingStage === 'idle') return;
      
      const cycle = setInterval(() => {
          setBreathingStage(prev => {
              if (prev === 'inhale') return 'hold';
              if (prev === 'hold') return 'exhale';
              if (prev === 'exhale') return 'inhale'; // Simplified for 3 stages for UI clarity, though box is 4
              return 'inhale';
          });
      }, 4000);
      return () => clearInterval(cycle);
  }, [breathingStage]);

  // If Guide is open, render the guide view overlay
  if (showGuide) {
      return (
          <div className="absolute inset-0 bg-slate-950 z-50 overflow-y-auto animate-in fade-in slide-in-from-right duration-300">
              <div className="p-5 pb-24 max-w-2xl mx-auto">
                  <button 
                      onClick={() => setShowGuide(false)}
                      className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
                  >
                      <ArrowLeft size={20} />
                      <span className="font-semibold">Back to Tools</span>
                  </button>

                  <div className="mb-8">
                      <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 mb-4">
                          <Brain size={32} />
                      </div>
                      <h1 className="text-3xl font-bold text-white mb-2">Why We Fail</h1>
                      <p className="text-lg text-slate-400 leading-relaxed">
                          Understanding the neuroscience of addiction and the philosophy of control is your strongest weapon.
                      </p>
                  </div>

                  <div className="space-y-8">
                      {/* Section 1 */}
                      <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                          <div className="flex items-center gap-3 mb-4">
                              <Microscope className="text-blue-400" size={24} />
                              <h2 className="text-xl font-bold text-white">The Dopamine Trap</h2>
                          </div>
                          <p className="text-slate-300 leading-relaxed mb-4">
                              Your brain isn't broken; it's optimized for a different environment. In nature, dopamine drives us to seek food and reproduction. 
                              Modern supernormal stimuli (like unlimited novelty on a screen) hijack this system, flooding the brain with cheap dopamine.
                          </p>
                          <div className="bg-blue-900/20 p-4 rounded-xl border-l-4 border-blue-500">
                              <p className="text-sm text-blue-200">
                                  <strong>The Result:</strong> Your brain downregulates receptors to protect itself, leading to numbness and a "dopamine deficit state"—where you feel unmotivated and anxious unless you consume more.
                              </p>
                          </div>
                      </div>

                      {/* Section 2 */}
                      <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                          <div className="flex items-center gap-3 mb-4">
                              <Layers className="text-orange-400" size={24} />
                              <h2 className="text-xl font-bold text-white">The Habit Loop</h2>
                          </div>
                          <p className="text-slate-300 leading-relaxed mb-4">
                              Every urge follows a pattern: <span className="text-white font-semibold">Cue (Trigger)</span> → <span className="text-white font-semibold">Action (Routine)</span> → <span className="text-white font-semibold">Reward</span>.
                          </p>
                          <p className="text-slate-300 leading-relaxed mb-4">
                              You cannot eliminate the Cue (stress, boredom), but you can change the Action. Instead of scrolling or acting out, insert a "Pattern Interrupt"—like 10 pushups or deep breathing.
                          </p>
                          <div className="bg-orange-900/20 p-4 rounded-xl border-l-4 border-orange-500">
                              <p className="text-sm text-orange-200">
                                  <strong>Strategy:</strong> Identify your Cue. When it hits, immediately execute a pre-planned healthy Action. The Reward changes from "numbing out" to "self-respect".
                              </p>
                          </div>
                      </div>

                      {/* Section 3 */}
                      <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                          <div className="flex items-center gap-3 mb-4">
                              <Scale className="text-purple-400" size={24} />
                              <h2 className="text-xl font-bold text-white">The Stoic Gap</h2>
                          </div>
                          <p className="text-slate-300 leading-relaxed mb-4">
                              Epictetus taught that we are not disturbed by things, but by our view of them. An urge is just a sensation. It is not a command.
                          </p>
                          <p className="text-slate-300 leading-relaxed">
                              Viktor Frankl, a Holocaust survivor and psychiatrist, famously said: <em>"Between stimulus and response there is a space. In that space is our power to choose our response. In our response lies our growth and our freedom."</em>
                          </p>
                      </div>

                      {/* Section 4 */}
                      <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                          <div className="flex items-center gap-3 mb-4">
                              <Lightbulb className="text-yellow-400" size={24} />
                              <h2 className="text-xl font-bold text-white">Neuroplasticity</h2>
                          </div>
                          <p className="text-slate-300 leading-relaxed mb-4">
                              "Neurons that fire together, wire together."
                          </p>
                          <p className="text-slate-300 leading-relaxed">
                              Every time you resist an urge, you are physically rewiring your brain. You are weakening the neural pathway of addiction and strengthening the pathway of self-control. It feels hard because you are forging a new trail through a dense forest. Keep walking it, and it becomes a highway.
                          </p>
                      </div>

                      <div className="pt-6">
                           <button 
                              onClick={() => setShowGuide(false)}
                              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/20 transition-all active:scale-95"
                          >
                              I Understand. Let's Get to Work.
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="p-5 pb-24 space-y-6 h-full overflow-y-auto bg-slate-900">
      <h2 className="text-2xl font-bold text-white pt-4">Recovery Tools</h2>

      {/* Thought Challenger (CBT) */}
      <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
            <Shuffle size={24} />
          </div>
          <h3 className="text-lg font-semibold text-white">Thought Challenger</h3>
        </div>
        <p className="text-slate-400 text-sm mb-4">
          CBT Tool: Catch negative spirals. Input a negative thought to identify the distortion and reframe it.
        </p>

        {!cbtResult ? (
          <div className="space-y-3">
            <textarea 
              value={thoughtInput}
              onChange={(e) => setThoughtInput(e.target.value)}
              placeholder="e.g., 'I messed up once, I'm a total failure.'"
              className="w-full h-24 bg-slate-900/50 border border-slate-700 rounded-xl p-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none"
            />
            <button 
              onClick={handleCBTReframe}
              disabled={isReframing || !thoughtInput.trim()}
              className="w-full py-2 bg-slate-700 rounded-lg text-slate-200 hover:bg-slate-600 transition disabled:opacity-50"
            >
              {isReframing ? "Analyzing Pattern..." : "Challenge Thought"}
            </button>
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
             <div className="bg-red-950/20 p-3 rounded-lg border-l-2 border-red-500/50">
                <p className="text-[10px] text-red-400 uppercase font-bold mb-1">Negative Thought</p>
                <p className="text-slate-400 text-sm line-through decoration-red-500/30">{thoughtInput}</p>
             </div>
             
             <div className="flex justify-center text-slate-600">
                <ArrowRight size={20} className="rotate-90" />
             </div>

             <div className="bg-indigo-950/20 p-4 rounded-lg border border-indigo-500/30">
                <div className="prose prose-invert prose-sm">
                   {/* We render the text directly, expecting the markdown-like format from Gemini */}
                   <div className="whitespace-pre-wrap text-sm text-indigo-100">{cbtResult}</div>
                </div>
             </div>

             <button 
              onClick={() => { setCbtResult(null); setThoughtInput(''); }}
              className="w-full py-2 bg-slate-700/50 rounded-lg text-slate-400 hover:text-white transition text-xs"
            >
              Analyze Another Thought
            </button>
          </div>
        )}
      </div>

      {/* Urge Surfing Timer */}
      <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
            <Timer size={24} />
          </div>
          <h3 className="text-lg font-semibold text-white">Urge Surfing</h3>
        </div>
        <p className="text-slate-400 text-sm mb-4">
          Urges are like waves. They peak and then subside. Ride the wave for 20 minutes without acting.
        </p>
        
        {isSurfing && surfTimer !== null ? (
            <div className="mb-4 text-center py-4 bg-slate-900/50 rounded-xl border border-cyan-900/50">
                <span className="text-4xl font-mono font-bold text-cyan-400">{formatTime(surfTimer)}</span>
                <p className="text-xs text-cyan-200/50 mt-2 animate-pulse">Breathe. Observe. Let it pass.</p>
            </div>
        ) : null}

        <button 
            onClick={toggleSurfTimer}
            className={`w-full py-2 rounded-lg transition font-medium ${isSurfing ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}`}
        >
          {isSurfing ? "Stop Timer" : "Start 20m Timer"}
        </button>
      </div>

       {/* Activity Roulette */}
       <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-orange-500/20 rounded-lg text-orange-400">
            <Zap size={24} />
          </div>
          <h3 className="text-lg font-semibold text-white">Pattern Interrupter</h3>
        </div>
        <p className="text-slate-400 text-sm mb-4">
          Break the dopamine loop immediately with a healthy replacement activity.
        </p>
        
        {activity && (
             <div className="mb-4 bg-orange-500/10 p-4 rounded-xl border border-orange-500/20 animate-in fade-in slide-in-from-top-2">
                <p className="text-orange-200 font-bold text-center text-lg">{activity}</p>
             </div>
        )}

        <button 
            onClick={getNewActivity}
            className="w-full py-2 bg-slate-700 rounded-lg text-slate-200 hover:bg-slate-600 transition"
        >
          {activity ? "Get Another Activity" : "Get Replacement Activity"}
        </button>
      </div>

      {/* Reality Check / Consequences */}
      <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-red-500/20 rounded-lg text-red-400">
            <Scale size={24} />
          </div>
          <h3 className="text-lg font-semibold text-white">Reality Check</h3>
        </div>
        
        {!showReality ? (
            <>
                <p className="text-slate-400 text-sm mb-4">
                    Tempted? Remind yourself of the cost of relapse versus the reward of discipline.
                </p>
                <button 
                    onClick={() => { setShowReality(true); trackEvent('Tool Used', { tool: 'Reality Check' }); }}
                    className="w-full py-2 bg-slate-700 rounded-lg text-slate-200 hover:bg-slate-600 transition"
                >
                View Consequences
                </button>
            </>
        ) : (
            <div className="space-y-4 animate-in fade-in">
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-red-950/30 p-3 rounded-xl border border-red-900/30">
                        <div className="flex items-center gap-2 mb-2 text-red-400">
                            <XCircle size={16} />
                            <span className="text-xs font-bold uppercase">Relapse Cost</span>
                        </div>
                        <ul className="text-xs text-slate-300 space-y-2 list-disc pl-3">
                            <li>Brain fog & fatigue</li>
                            <li>Social anxiety</li>
                            <li>Loss of confidence</li>
                            <li>Shame spiral</li>
                        </ul>
                    </div>
                    <div className="bg-emerald-950/30 p-3 rounded-xl border border-emerald-900/30">
                        <div className="flex items-center gap-2 mb-2 text-emerald-400">
                            <CheckCircle size={16} />
                            <span className="text-xs font-bold uppercase">Discipline Gain</span>
                        </div>
                        <ul className="text-xs text-slate-300 space-y-2 list-disc pl-3">
                            <li>Mental clarity</li>
                            <li>Self-respect</li>
                            <li>More energy</li>
                            <li>Magnetic presence</li>
                        </ul>
                    </div>
                </div>
                <button 
                    onClick={() => setShowReality(false)}
                    className="w-full py-2 bg-slate-700/50 rounded-lg text-slate-400 hover:text-white transition text-xs"
                >
                Close
                </button>
            </div>
        )}
      </div>

      {/* Box Breathing Tool Card */}
      <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
            <Wind size={24} />
          </div>
          <h3 className="text-lg font-semibold text-white">Box Breathing</h3>
        </div>
        <p className="text-slate-400 text-sm mb-4">
          Regulate your nervous system. Inhale 4s, Hold 4s, Exhale 4s.
        </p>

        {breathingStage !== 'idle' && (
             <div className="mb-6 flex justify-center">
                 <div className="relative w-32 h-32 flex items-center justify-center">
                    <div className={`absolute inset-0 rounded-full border-4 border-blue-500/30 transition-all duration-[4000ms] ease-in-out
                        ${breathingStage === 'inhale' ? 'scale-100 opacity-100' : breathingStage === 'hold' ? 'scale-100 opacity-80' : 'scale-75 opacity-50'}
                    `}></div>
                    <div className={`absolute w-full h-full bg-blue-500/20 rounded-full blur-xl transition-all duration-[4000ms] ease-in-out
                         ${breathingStage === 'inhale' ? 'scale-110 opacity-60' : breathingStage === 'hold' ? 'scale-100 opacity-40' : 'scale-50 opacity-20'}
                    `}></div>
                    <span className="relative z-10 text-lg font-bold text-white uppercase tracking-widest">{breathingStage}</span>
                 </div>
             </div>
        )}

        <button 
          onClick={toggleBreathing}
          className="w-full py-2 bg-slate-700 rounded-lg text-slate-200 hover:bg-slate-600 transition"
        >
          {breathingStage === 'idle' ? "Start Session" : "Stop Session"}
        </button>
      </div>

      {/* Journaling Card */}
      <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
            <BookOpen size={24} />
          </div>
          <h3 className="text-lg font-semibold text-white">Reflect</h3>
        </div>
        
        {journalPrompt ? (
          <div className="mb-4 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
            <p className="text-slate-200 text-sm italic">"{journalPrompt}"</p>
          </div>
        ) : (
             <p className="text-slate-400 text-sm mb-4">
            Get an AI-generated prompt to help you unpack your thoughts.
          </p>
        )}

        <button 
          onClick={getPrompt}
          className="w-full py-2 bg-slate-700 rounded-lg text-slate-200 hover:bg-slate-600 transition"
        >
          {journalPrompt ? "Get Another Prompt" : "Generate Prompt"}
        </button>
      </div>

       {/* Knowledge Base */}
       <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
            <Brain size={24} />
          </div>
          <h3 className="text-lg font-semibold text-white">Why We Fail</h3>
        </div>
        <p className="text-slate-400 text-sm mb-4">
          Learn the science behind dopamine, addiction pathways, and habit formation.
        </p>
        <button 
          onClick={() => { setShowGuide(true); trackEvent('Tool Used', { tool: 'Knowledge Base' }); }}
          className="w-full py-2 bg-slate-700 rounded-lg text-slate-200 hover:bg-slate-600 transition"
        >
          Read Guide
        </button>
      </div>
    </div>
  );
};
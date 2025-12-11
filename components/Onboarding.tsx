import React, { useState, useEffect } from 'react';
import { ArrowRight, Shield, Zap, Target, Check, Activity } from 'lucide-react';
import { Button } from './Button';
import { trackEvent } from '../services/analyticsService';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<string>('quit');

  const totalSteps = 4;

  useEffect(() => {
    trackEvent('Onboarding Started');
  }, []);

  const handleNext = () => {
    trackEvent('Onboarding Step Completed', { step: step + 1 });
    if (step < totalSteps - 1) {
      setStep(prev => prev + 1);
    } else {
      trackEvent('Goal Selected', { goal });
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-between p-6 z-[100]">
      {/* Progress Bar */}
      <div className="w-full flex gap-2 mt-8 max-w-md">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div 
            key={i} 
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= step ? 'bg-blue-500' : 'bg-slate-800'}`} 
          />
        ))}
      </div>

      <div key={step} className="flex-1 flex flex-col items-center justify-center w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
        {step === 0 && (
          <>
            <div className="w-24 h-24 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-500 mb-8 animate-pulse">
              <Shield size={48} />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4 text-center">Welcome to Ascend</h1>
            <p className="text-slate-400 text-center leading-relaxed text-lg">
              You've taken the first step towards true self-mastery. Ascend is your stoic companion to break the cycle of lust and build an unbreakable mind.
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center text-red-500 mb-8">
              <Zap size={48} />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4 text-center">The Panic Button</h1>
            <p className="text-slate-400 text-center leading-relaxed text-lg">
              When urges strike, hit the <strong>Panic Button</strong> on your dashboard. 
              <br/><br/>
              We'll provide immediate AI-powered grounding techniques and breathing exercises to help you ride the wave.
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-500 mb-8">
              <Activity size={48} />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4 text-center">Scientific Tools</h1>
            <p className="text-slate-400 text-center leading-relaxed text-lg">
              Rewire your brain with tools like <strong>CBT Reframing</strong> and <strong>Urge Surfing</strong>. 
              <br/><br/>
              Log your mood and victories daily to visualize your progress and identify triggers.
            </p>
          </>
        )}

        {step === 3 && (
            <>
              <div className="w-24 h-24 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-500 mb-6">
                <Target size={48} />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2 text-center">Set Your Intention</h1>
              <p className="text-slate-400 text-center mb-8 text-sm">What is your primary goal?</p>
              
              <div className="w-full space-y-3">
                {[
                    { id: 'quit', label: 'Quit Pornography Forever' },
                    { id: 'discipline', label: 'Build Iron Discipline' },
                    { id: 'clarity', label: 'Regain Mental Clarity' }
                ].map((opt) => (
                    <button
                        key={opt.id}
                        onClick={() => setGoal(opt.id)}
                        className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all ${
                            goal === opt.id 
                            ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-900/20' 
                            : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                        }`}
                    >
                        <span className="font-semibold">{opt.label}</span>
                        {goal === opt.id && <Check size={20} className="text-blue-400" />}
                    </button>
                ))}
              </div>
            </>
        )}
      </div>

      <div className="w-full max-w-md mb-8">
        <Button onClick={handleNext} fullWidth className="group relative overflow-hidden">
            <span className="relative z-10 flex items-center justify-center gap-2">
                {step === totalSteps - 1 ? "Begin Journey" : "Continue"}
                {step < totalSteps - 1 && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </span>
        </Button>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { X, Wind } from 'lucide-react';
import { getSOSGrounding } from '../services/geminiService';
import { Button } from './Button';

interface PanicOverlayProps {
  onClose: () => void;
}

export const PanicOverlay: React.FC<PanicOverlayProps> = ({ onClose }) => {
  const [advice, setAdvice] = useState<string>("Loading guidance...");
  const [stage, setStage] = useState<'inhale' | 'hold' | 'exhale'>('inhale');

  useEffect(() => {
    // Fetch AI advice on mount
    getSOSGrounding().then(setAdvice);

    // Breathing cycle
    const cycle = setInterval(() => {
      setStage(prev => {
        if (prev === 'inhale') return 'hold';
        if (prev === 'hold') return 'exhale';
        return 'inhale';
      });
    }, 4000); // 4 second intervals

    return () => clearInterval(cycle);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-xl p-6 text-center animate-in fade-in duration-300">
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"
      >
        <X size={24} />
      </button>

      <div className="mb-12">
        <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">SOS MODE</h2>
        <p className="text-xl text-blue-200 font-medium leading-relaxed max-w-md mx-auto">
          "{advice}"
        </p>
      </div>

      {/* Breathing Animation Circle */}
      <div className="relative flex items-center justify-center w-64 h-64 mb-12">
        <div 
          className={`absolute w-full h-full rounded-full border-4 border-blue-500/30 transition-all duration-[4000ms] ease-in-out
            ${stage === 'inhale' ? 'scale-100 opacity-100' : stage === 'hold' ? 'scale-100 opacity-80' : 'scale-50 opacity-50'}
          `}
        />
        <div 
          className={`absolute w-48 h-48 bg-blue-600 rounded-full blur-2xl transition-all duration-[4000ms] ease-in-out
            ${stage === 'inhale' ? 'scale-110 opacity-60' : stage === 'hold' ? 'scale-100 opacity-40' : 'scale-75 opacity-20'}
          `}
        />
        <div className="relative z-10 text-2xl font-bold text-white uppercase tracking-widest">
          {stage}
        </div>
      </div>

      <Button onClick={onClose} variant="secondary" className="w-full max-w-xs">
        I feel calm now
      </Button>
    </div>
  );
};
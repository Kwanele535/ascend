import React, { useState } from 'react';
import { X, Smile } from 'lucide-react';
import { Button } from './Button';

interface MoodLoggerModalProps {
  onClose: () => void;
  onLog: (score: number, notes: string) => void;
}

export const MoodLoggerModal: React.FC<MoodLoggerModalProps> = ({ onClose, onLog }) => {
  const [score, setScore] = useState(5);
  const [notes, setNotes] = useState('');

  const handleSubmit = () => {
    onLog(score, notes);
    onClose();
  };

  const getMoodLabel = (val: number) => {
    if (val <= 2) return "Terrible";
    if (val <= 4) return "Bad";
    if (val <= 6) return "Neutral";
    if (val <= 8) return "Good";
    return "Excellent";
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-sm p-6 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 relative shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X size={24} />
        </button>

        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-500 mb-3">
            <Smile size={24} />
          </div>
          <h2 className="text-xl font-bold text-white">Daily Check-in</h2>
          <p className="text-slate-400 text-sm text-center mt-1">
            How are you feeling right now?
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-slate-300">Mood Score</label>
              <span className="text-sm font-bold text-blue-400">{score}/10</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={score}
              onChange={(e) => setScore(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-center mt-2">
              <span className="text-sm font-semibold text-white bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                {getMoodLabel(score)}
              </span>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-2 block">Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any thoughts or triggers?"
              className="w-full h-24 bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          <Button onClick={handleSubmit} fullWidth>
            Save Check-in
          </Button>
        </div>
      </div>
    </div>
  );
};
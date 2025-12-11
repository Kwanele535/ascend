import React, { useEffect, useState } from 'react';
import { Trophy, Flame, ShieldAlert, Activity, PlusCircle, Target, Plus, Calendar, Timer, Play, Pause, RotateCcw, Coffee, Laptop, Check, CheckSquare, Square, Brain, Dumbbell, Sparkles, ArrowDownAZ, Layers } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { UserState, HabitCategory, Habit } from '../types';
import { Button } from './Button';
import { generateReflectionPrompt } from '../services/geminiService';
import { trackEvent } from '../services/analyticsService';

interface DashboardProps {
  userState: UserState;
  onPanic: () => void;
  onLogUrge: () => void;
  onLogMood: () => void;
  onAddHabit: (name: string, category: HabitCategory) => void;
  onToggleHabit: (id: string) => void;
}

const ChartTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 p-2 rounded border border-slate-700">
          <p className="text-slate-200 text-xs">Mood: {payload[0].value.toFixed(1)}/10</p>
        </div>
      );
    }
    return null;
  };

export const Dashboard: React.FC<DashboardProps> = ({ userState, onPanic, onLogUrge, onLogMood, onAddHabit, onToggleHabit }) => {
  const [reflection, setReflection] = useState<string>("");
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitCategory, setNewHabitCategory] = useState<HabitCategory>('Mind');
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [habitSortMode, setHabitSortMode] = useState<'CATEGORY' | 'ALPHA'>('CATEGORY');
  
  // Timer State
  const [timerMode, setTimerMode] = useState<'FOCUS' | 'SHORT' | 'LONG'>('FOCUS');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    const fetchReflection = async () => {
      const prompt = await generateReflectionPrompt();
      setReflection(prompt);
    };
    fetchReflection();
  }, []);

  // Timer Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      trackEvent('Focus Timer Completed', { mode: timerMode });
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]); // Haptic feedback
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft, timerMode]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const toggleTimer = () => {
    const newStatus = !isTimerRunning;
    setIsTimerRunning(newStatus);
    trackEvent(newStatus ? 'Focus Timer Started' : 'Focus Timer Paused', { mode: timerMode, timeLeft });
  };
  
  const handleModeChange = (mode: 'FOCUS' | 'SHORT' | 'LONG') => {
    setTimerMode(mode);
    setIsTimerRunning(false);
    trackEvent('Focus Timer Mode Changed', { mode });
    if (mode === 'FOCUS') setTimeLeft(25 * 60);
    if (mode === 'SHORT') setTimeLeft(5 * 60);
    if (mode === 'LONG') setTimeLeft(15 * 60);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    trackEvent('Focus Timer Reset', { mode: timerMode });
    if (timerMode === 'FOCUS') setTimeLeft(25 * 60);
    if (timerMode === 'SHORT') setTimeLeft(5 * 60);
    if (timerMode === 'LONG') setTimeLeft(15 * 60);
  };

  const submitHabit = () => {
    if (newHabitName.trim()) {
      onAddHabit(newHabitName, newHabitCategory);
      setNewHabitName("");
      setNewHabitCategory('Mind'); // Reset default
      setIsAddingHabit(false);
    }
  };


  // Calculate today's resisted urges
  const todayDateStr = new Date().toDateString();
  const urgesToday = userState.urgeLogs.filter(log => new Date(log.timestamp).toDateString() === todayDateStr).length;

  // Calculate weekly stats
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const weeklyUrgesCount = userState.urgeLogs.filter(log => new Date(log.timestamp) >= oneWeekAgo).length;
  
  const weeklyMoodLogs = userState.moodLogs.filter(log => new Date(log.timestamp) >= oneWeekAgo);
  const weeklyMoodAverage = weeklyMoodLogs.length > 0 
    ? (weeklyMoodLogs.reduce((acc, log) => acc + log.score, 0) / weeklyMoodLogs.length).toFixed(1)
    : 'N/A';

  // Process mood logs for chart
  // 1. Group logs by date
  const moodByDate = userState.moodLogs.reduce((acc, log) => {
    const dateStr = new Date(log.timestamp).toDateString();
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(log.score);
    return acc;
  }, {} as Record<string, number[]>);

  // 2. Generate chart data (Mock history + Actual logs)
  // We use the last 7 days for the view
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dStr = d.toDateString();
    
    // Check if we have actual logs for this day
    if (moodByDate[dStr]) {
      const sum = moodByDate[dStr].reduce((a, b) => a + b, 0);
      const avg = sum / moodByDate[dStr].length;
      return { date: `Day ${i+1}`, mood: avg };
    }

    // Check if we have history for this day (fallback/mock)
    const historyItem = userState.history.find(h => new Date(h.date).toDateString() === dStr);
    if (historyItem) return { date: `Day ${i+1}`, mood: historyItem.mood };

    // Default random for demo if no data
    return { date: `Day ${i+1}`, mood: 5 + Math.random() * 2 };
  });

  // Calculate current mood (latest log)
  const lastMoodLog = userState.moodLogs[userState.moodLogs.length - 1];
  const currentMood = lastMoodLog ? lastMoodLog.score : null;

  // Habit Calculations
  const todayISO = new Date().toLocaleDateString('en-CA');
  const totalHabits = userState.habits.length;
  const completedHabits = userState.habits.filter(h => h.completedDates.includes(todayISO)).length;
  const habitProgress = totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0;

  // Group habits by category
  const categories: HabitCategory[] = ['Mind', 'Body', 'Spirit'];
  
  // Helper for category colors/icons
  const getCategoryTheme = (cat: HabitCategory) => {
      switch(cat) {
          case 'Mind': return { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: <Brain size={14} /> };
          case 'Body': return { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', icon: <Dumbbell size={14} /> };
          case 'Spirit': return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: <Sparkles size={14} /> };
      }
  };

  const renderHabitItem = (habit: Habit, showCategoryIcon = false) => {
    const isCompleted = habit.completedDates.includes(todayISO);
    const theme = getCategoryTheme(habit.category);

    return (
        <div 
            key={habit.id}
            onClick={() => onToggleHabit(habit.id)}
            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group mb-2 ${
                isCompleted 
                ? 'bg-emerald-900/10 border-emerald-500/20' 
                : 'bg-slate-900/30 border-slate-700/50 hover:border-slate-600'
            }`}
        >
            <div className="flex items-center gap-3">
                <div className={`w-1 h-8 rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-slate-700'}`}></div>
                
                {showCategoryIcon && (
                    <div className={`${theme.color} opacity-70`}>
                        {theme.icon}
                    </div>
                )}

                <span className={`text-sm font-medium transition-colors ${isCompleted ? 'text-emerald-200 line-through decoration-emerald-500/50' : 'text-slate-300'}`}>
                    {habit.name}
                </span>
            </div>
            <div className={`p-1 rounded-full border transition-all ${
                isCompleted 
                ? 'bg-emerald-500 border-emerald-500 text-white' 
                : 'border-slate-600 text-transparent group-hover:border-slate-400'
            }`}>
                <Check size={14} strokeWidth={3} />
            </div>
        </div>
    );
  };

  return (
    <div className="p-5 pb-24 space-y-6 overflow-y-auto h-full bg-gradient-to-b from-slate-900 to-slate-950">
      
      {/* Header */}
      <div className="flex justify-between items-center pt-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Ascend</h1>
          <p className="text-slate-400 text-sm">Master your mind.</p>
        </div>
      </div>

      {/* Streak Calendar Card */}
      <div className="bg-slate-800/40 p-5 rounded-2xl border border-orange-500/20 relative overflow-hidden">
        <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none">
            <Flame size={150} />
        </div>
        <div className="relative z-10">
             <div className="flex items-center gap-2 mb-4">
                <Flame className="text-orange-500 fill-orange-500" size={24} />
                <h2 className="text-lg font-bold text-white">Current Streak</h2>
            </div>
             <div className="flex items-end gap-2 mb-6">
                <span className="text-5xl font-bold text-white tracking-tighter">{userState.streakDays}</span>
                <span className="text-slate-400 mb-1.5 font-medium">days on fire</span>
            </div>

            {/* Calendar Row */}
             <div className="flex justify-between gap-1">
                {Array.from({ length: 7 }).map((_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() - (6 - i));
                    const daysAgo = 6 - i;
                    // Logic: Assuming contiguous streak ending today
                    const isActive = daysAgo < userState.streakDays;
                    const isToday = daysAgo === 0;

                    return (
                        <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                             <div className={`
                                w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300
                                ${isActive 
                                    ? 'bg-orange-500 text-white border-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.4)] scale-100' 
                                    : 'bg-slate-800/50 text-slate-600 border-slate-700/50'}
                                ${isToday ? 'ring-2 ring-orange-500/30 ring-offset-2 ring-offset-slate-900' : ''}
                             `}>
                                {date.getDate()}
                             </div>
                             <span className={`text-[10px] font-medium uppercase transition-colors ${isActive ? 'text-orange-400/80' : 'text-slate-600'}`}>
                                {date.toLocaleDateString('en-US', { weekday: 'narrow' })}
                             </span>
                        </div>
                    )
                })}
             </div>
        </div>
      </div>

      {/* Weekly Summary Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/30 p-3 px-4 rounded-xl border border-slate-700/30 flex flex-row items-center justify-between">
           <div>
             <p className="text-xs text-slate-400 font-bold uppercase tracking-wide mb-1">Weekly Wins</p>
             <p className="text-xl font-bold text-white">{weeklyUrgesCount}</p>
           </div>
           <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
             <Trophy size={18} />
           </div>
        </div>
        <div className="bg-slate-800/30 p-3 px-4 rounded-xl border border-slate-700/30 flex flex-row items-center justify-between">
           <div>
             <p className="text-xs text-slate-400 font-bold uppercase tracking-wide mb-1">Avg Mood</p>
             <p className="text-xl font-bold text-white">{weeklyMoodAverage}</p>
           </div>
           <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
             <Activity size={18} />
           </div>
        </div>
      </div>

       {/* Daily Habits Section */}
       <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50">
        <div className="flex justify-between items-start mb-4">
            <div>
                <div className="flex items-center gap-2 mb-1 text-emerald-400">
                    <CheckSquare size={20} />
                    <h3 className="text-sm font-semibold uppercase tracking-wider">Daily Habits</h3>
                </div>
                <p className="text-xs text-slate-400">Consistency builds character.</p>
            </div>
            <div className="flex flex-col items-end">
                <span className="text-2xl font-bold text-white">{completedHabits}/{totalHabits}</span>
                <button 
                   onClick={() => setHabitSortMode(prev => prev === 'CATEGORY' ? 'ALPHA' : 'CATEGORY')}
                   className="text-[10px] text-slate-500 hover:text-white uppercase font-bold tracking-wider mt-2 flex items-center gap-1 bg-slate-900/50 px-2 py-1 rounded transition-colors"
                >
                   {habitSortMode === 'CATEGORY' ? <Layers size={10} /> : <ArrowDownAZ size={10} />}
                   {habitSortMode === 'CATEGORY' ? 'Groups' : 'A-Z'}
                </button>
            </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full bg-slate-700/50 rounded-full overflow-hidden mb-6">
            <div 
                className="h-full bg-emerald-500 transition-all duration-500 ease-out" 
                style={{ width: `${habitProgress}%` }}
            />
        </div>

        {/* Categorized or Sorted Habit Lists */}
        {habitSortMode === 'CATEGORY' ? (
            <div className="space-y-6">
                {categories.map(category => {
                    const categoryHabits = userState.habits.filter(h => h.category === category);
                    if (categoryHabits.length === 0) return null;
                    const theme = getCategoryTheme(category);

                    return (
                        <div key={category} className="animate-in fade-in slide-in-from-bottom-2">
                            <div className={`flex items-center gap-2 mb-3 text-xs font-bold uppercase tracking-wider ${theme.color}`}>
                                {theme.icon}
                                <span>{category}</span>
                            </div>
                            <div className="space-y-1">
                                {categoryHabits.map((habit) => renderHabitItem(habit, false))}
                            </div>
                        </div>
                    )
                })}
            </div>
        ) : (
            <div className="space-y-1 animate-in fade-in slide-in-from-bottom-2">
                 {[...userState.habits]
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((habit) => renderHabitItem(habit, true))
                 }
            </div>
        )}

        {userState.habits.length === 0 && (
            <p className="text-center text-slate-500 text-sm py-4 italic">No habits set yet. Start small.</p>
        )}

        {/* Add Habit Button / Form */}
        <div className="mt-6 pt-4 border-t border-slate-800">
            {!isAddingHabit ? (
                <button 
                    onClick={() => setIsAddingHabit(true)}
                    className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-white transition-colors uppercase tracking-wide mx-auto"
                >
                    <Plus size={14} />
                    Add New Habit
                </button>
            ) : (
                <div className="space-y-3 bg-slate-900/50 p-3 rounded-xl border border-slate-700 animate-in fade-in slide-in-from-left-2">
                    <input 
                        type="text" 
                        value={newHabitName}
                        onChange={(e) => setNewHabitName(e.target.value)}
                        placeholder="e.g. Meditate for 10m"
                        className="w-full bg-slate-950/50 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                        onKeyDown={(e) => e.key === 'Enter' && submitHabit()}
                        autoFocus
                    />
                    
                    {/* Category Selection */}
                    <div className="flex gap-2">
                        {categories.map(cat => {
                             const theme = getCategoryTheme(cat);
                             const isSelected = newHabitCategory === cat;
                             return (
                                <button
                                    key={cat}
                                    onClick={() => setNewHabitCategory(cat)}
                                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all border ${
                                        isSelected 
                                        ? `${theme.bg} ${theme.color} ${theme.border} border-opacity-100 shadow-sm` 
                                        : 'bg-slate-800 text-slate-500 border-transparent hover:bg-slate-700'
                                    }`}
                                >
                                    {theme.icon}
                                    {cat}
                                </button>
                             )
                        })}
                    </div>

                    <div className="flex gap-2 justify-end pt-1">
                         <button 
                            onClick={() => setIsAddingHabit(false)}
                            className="text-xs text-slate-500 hover:text-white px-3 py-1.5 transition"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={submitHabit}
                            disabled={!newHabitName.trim()}
                            className="bg-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-lg hover:bg-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Save Habit
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2 text-blue-400">
            <Activity size={20} />
            <span className="text-xs font-semibold uppercase tracking-wider">Mood</span>
          </div>
          <p className="text-3xl font-bold text-white">{currentMood !== null ? currentMood : '-'}<span className="text-lg text-slate-500 font-normal">/10</span></p>
          <p className="text-xs text-slate-400 mt-1">{currentMood ? 'Latest check-in' : 'No logs yet'}</p>
        </div>
        
        {/* Urges Resisted Card */}
        <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50 relative overflow-hidden">
           <div className="flex items-center gap-2 mb-2 text-emerald-400">
            <Target size={20} />
            <span className="text-xs font-semibold uppercase tracking-wider">Victories</span>
          </div>
          <div className="flex items-baseline gap-1">
            <p className="text-3xl font-bold text-white">{urgesToday}</p>
            <span className="text-xs text-slate-400">today</span>
          </div>
          <button 
            onClick={onLogUrge}
            className="mt-3 flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <PlusCircle size={14} />
            LOG RESISTANCE
          </button>
        </div>
      </div>

       {/* Focus Timer */}
       <div className="bg-slate-800/40 p-5 rounded-2xl border border-indigo-500/20 shadow-sm shadow-indigo-900/10">
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-indigo-400">
                <Timer size={20} />
                <span className="text-sm font-semibold uppercase tracking-wider">Focus Timer</span>
            </div>
            <div className="flex bg-slate-900/50 rounded-lg p-1 gap-1">
                <button 
                    onClick={() => handleModeChange('FOCUS')}
                    className={`p-2 rounded-md transition-all ${timerMode === 'FOCUS' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    title="Focus (25m)"
                >
                    <Laptop size={16} />
                </button>
                <button 
                    onClick={() => handleModeChange('SHORT')}
                    className={`p-2 rounded-md transition-all ${timerMode === 'SHORT' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    title="Short Break (5m)"
                >
                    <Coffee size={16} />
                </button>
                 <button 
                    onClick={() => handleModeChange('LONG')}
                    className={`p-2 rounded-md transition-all ${timerMode === 'LONG' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    title="Long Break (15m)"
                >
                    <Coffee size={20} />
                </button>
            </div>
        </div>

        <div className="flex flex-col items-center justify-center">
            <div className={`text-6xl font-mono font-bold tracking-wider mb-6 tabular-nums ${timeLeft === 0 ? 'text-emerald-400 animate-pulse' : 'text-white'}`}>
                {timeLeft === 0 ? "DONE" : formatTime(timeLeft)}
            </div>
            
            <div className="flex items-center gap-4 w-full max-w-xs">
                <Button 
                    variant={isTimerRunning ? "secondary" : "primary"}
                    fullWidth
                    onClick={toggleTimer}
                    className="flex items-center justify-center gap-2"
                >
                    {isTimerRunning ? <><Pause size={20} /> Pause</> : <><Play size={20} /> Start</>}
                </Button>
                <button 
                    onClick={resetTimer}
                    className="p-3.5 bg-slate-800 text-slate-400 rounded-xl hover:bg-slate-700 hover:text-white transition-colors border border-slate-700"
                >
                    <RotateCcw size={20} />
                </button>
            </div>
            <p className="text-xs text-slate-500 mt-4 font-medium uppercase tracking-wide">
                {timerMode === 'FOCUS' ? 'Stay locked in' : 'Recover your mind'}
            </p>
        </div>
      </div>

      {/* Panic Button */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-orange-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <Button 
          variant="danger" 
          fullWidth 
          onClick={onPanic}
          className="relative h-16 text-lg tracking-wide uppercase shadow-2xl"
        >
          <ShieldAlert size={24} />
          Panic Button
        </Button>
      </div>

      {/* Chart */}
      <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-700/50">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-semibold text-slate-300">Mood History</h3>
          <button 
            onClick={onLogMood}
            className="p-1.5 bg-slate-700 rounded-full text-slate-300 hover:text-white hover:bg-slate-600 transition"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" hide />
              <YAxis hide domain={[0, 10]} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#475569' }} />
              <Area 
                type="monotone" 
                dataKey="mood" 
                stroke="#3b82f6" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorMood)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Wisdom */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-5 rounded-2xl border border-slate-700">
        <h3 className="text-blue-400 text-xs font-bold uppercase mb-2">Daily Stoic Reflection</h3>
        <div className="min-h-[60px] flex items-center justify-center">
            {reflection ? (
                <p className="text-slate-200 italic font-serif leading-relaxed text-center">
                "{reflection}"
                </p>
            ) : (
                <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce delay-200"></span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
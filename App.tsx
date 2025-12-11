import React, { useState, useEffect } from 'react';
import { Home, MessageSquare, Briefcase, User, Download } from 'lucide-react';
import { AppView, UserState, UrgeLog, MoodLog, Habit, HabitCategory } from './types';
import { Dashboard } from './components/Dashboard';
import { ChatInterface } from './components/ChatInterface';
import { Tools } from './components/Tools';
import { PanicOverlay } from './components/PanicOverlay';
import { UrgeLoggerModal } from './components/UrgeLoggerModal';
import { MoodLoggerModal } from './components/MoodLoggerModal';
import { Onboarding } from './components/Onboarding';
import { trackEvent } from './services/analyticsService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [isPanicMode, setIsPanicMode] = useState(false);
  const [showUrgeLogger, setShowUrgeLogger] = useState(false);
  const [showMoodLogger, setShowMoodLogger] = useState(false);
  
  // Check if user has completed onboarding
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ascend_has_onboarded') === 'true';
    } catch {
      return false;
    }
  });

  // Simulated User State - in a real app, this would come from local storage or backend
  const [userState, setUserState] = useState<UserState>({
    streakDays: 12,
    totalCheckins: 45,
    lastCheckinDate: new Date().toISOString(),
    history: [],
    urgeLogs: [],
    moodLogs: [],
    habits: [
      { id: '1', name: 'Morning Meditation', category: 'Spirit', completedDates: [] },
      { id: '2', name: 'Read Stoic Daily', category: 'Mind', completedDates: [] },
      { id: '3', name: 'Cold Shower', category: 'Body', completedDates: [] },
    ]
  });

  const handleOnboardingComplete = () => {
    try {
      localStorage.setItem('ascend_has_onboarded', 'true');
    } catch (e) {
      console.error("Could not save onboarding status");
    }
    setHasOnboarded(true);
    trackEvent('Onboarding Completed');
  };

  const handleTabChange = (view: AppView) => {
    setCurrentView(view);
    trackEvent('Navigation Changed', { view });
  };

  const handlePanic = () => {
    setIsPanicMode(true);
    trackEvent('Panic Mode Activated');
  };

  const handleLogUrge = (intensity: number, notes: string) => {
    const newLog: UrgeLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      intensity,
      notes
    };

    setUserState(prev => ({
      ...prev,
      urgeLogs: [...prev.urgeLogs, newLog]
    }));
    trackEvent('Urge Logged', { intensity });
  };

  const handleLogMood = (score: number, notes: string) => {
    const newLog: MoodLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      score,
      notes
    };

    setUserState(prev => ({
      ...prev,
      moodLogs: [...prev.moodLogs, newLog]
    }));
    trackEvent('Mood Logged', { score });
  };

  const handleAddHabit = (name: string, category: HabitCategory) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      name,
      category,
      completedDates: []
    };
    setUserState(prev => ({ ...prev, habits: [...prev.habits, newHabit] }));
    trackEvent('Habit Added', { name, category });
  };

  const handleToggleHabit = (id: string) => {
    // Get local date YYYY-MM-DD
    const today = new Date().toLocaleDateString('en-CA');
    
    let isCompleting = false;

    setUserState(prev => ({
      ...prev,
      habits: prev.habits.map(h => {
        if (h.id === id) {
          const isCompleted = h.completedDates.includes(today);
          isCompleting = !isCompleted;
          return {
            ...h,
            completedDates: isCompleted
              ? h.completedDates.filter(d => d !== today)
              : [...h.completedDates, today]
          };
        }
        return h;
      })
    }));

    trackEvent('Habit Toggled', { habitId: id, completed: isCompleting });
  };

  const handleExportData = () => {
    trackEvent('Data Exported');
    // Combine logs into a unified format for CSV
    const moodRows = userState.moodLogs.map(log => ({
      date: new Date(log.timestamp).toISOString(),
      type: 'MOOD',
      value: log.score,
      notes: log.notes || ''
    }));

    const urgeRows = userState.urgeLogs.map(log => ({
      date: new Date(log.timestamp).toISOString(),
      type: 'URGE_RESISTED',
      value: log.intensity,
      notes: log.notes || ''
    }));

    const allRows = [...moodRows, ...urgeRows].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    // Create CSV content
    const headers = ['Date', 'Type', 'Value', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...allRows.map(row => 
        `"${row.date}","${row.type}","${row.value}","${(row.notes).replace(/"/g, '""')}"`
      )
    ].join('\n');

    // Trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) { 
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `ascend_data_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // If user hasn't onboarded, show onboarding flow
  if (!hasOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="h-screen w-full bg-slate-950 text-slate-100 flex flex-col overflow-hidden relative">
      
      {/* Panic Overlay (Modal) */}
      {isPanicMode && (
        <PanicOverlay onClose={() => setIsPanicMode(false)} />
      )}

      {/* Urge Logger Modal */}
      {showUrgeLogger && (
        <UrgeLoggerModal 
          onClose={() => setShowUrgeLogger(false)} 
          onLog={handleLogUrge}
        />
      )}

      {/* Mood Logger Modal */}
      {showMoodLogger && (
        <MoodLoggerModal 
          onClose={() => setShowMoodLogger(false)} 
          onLog={handleLogMood}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {currentView === AppView.DASHBOARD && (
          <Dashboard 
            userState={userState} 
            onPanic={handlePanic} 
            onLogUrge={() => setShowUrgeLogger(true)}
            onLogMood={() => setShowMoodLogger(true)}
            onAddHabit={handleAddHabit}
            onToggleHabit={handleToggleHabit}
          />
        )}
        {currentView === AppView.CHAT && <ChatInterface />}
        {currentView === AppView.TOOLS && <Tools />}
        {currentView === AppView.PROFILE && (
            <div className="p-6 flex flex-col items-center justify-center h-full text-center">
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4 text-3xl">🧘‍♂️</div>
                <h2 className="text-2xl font-bold">Profile</h2>
                <p className="text-slate-400 mt-2">v1.0.0 • Ascend</p>
                <div className="mt-8 w-full max-w-sm space-y-3">
                    <div className="bg-slate-800 p-4 rounded-lg flex justify-between items-center">
                        <span>Notifications</span>
                        <div className="w-10 h-5 bg-blue-600 rounded-full relative"><div className="w-5 h-5 bg-white rounded-full absolute right-0"></div></div>
                    </div>
                     <div className="bg-slate-800 p-4 rounded-lg flex justify-between items-center">
                        <span>Strict Mode</span>
                        <div className="w-10 h-5 bg-slate-600 rounded-full relative"><div className="w-5 h-5 bg-white rounded-full absolute left-0"></div></div>
                    </div>
                    
                    <button 
                      onClick={handleExportData}
                      className="w-full bg-slate-800 p-4 rounded-lg flex justify-between items-center hover:bg-slate-700 transition-colors group"
                    >
                        <span className="text-slate-200 group-hover:text-white transition-colors">Export Data (CSV)</span>
                        <Download size={20} className="text-slate-400 group-hover:text-white transition-colors" />
                    </button>
                </div>
            </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full bg-slate-900/90 backdrop-blur-lg border-t border-slate-800 pb-safe">
        <div className="flex justify-around items-center h-16 px-2">
          <NavButton 
            active={currentView === AppView.DASHBOARD} 
            onClick={() => handleTabChange(AppView.DASHBOARD)}
            icon={<Home size={24} />}
            label="Home"
          />
          <NavButton 
            active={currentView === AppView.TOOLS} 
            onClick={() => handleTabChange(AppView.TOOLS)}
            icon={<Briefcase size={24} />}
            label="Tools"
          />
          <NavButton 
            active={currentView === AppView.CHAT} 
            onClick={() => handleTabChange(AppView.CHAT)}
            icon={<MessageSquare size={24} />}
            label="Mentor"
          />
          <NavButton 
            active={currentView === AppView.PROFILE} 
            onClick={() => handleTabChange(AppView.PROFILE)}
            icon={<User size={24} />}
            label="Profile"
          />
        </div>
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ 
  active, 
  onClick, 
  icon, 
  label 
}) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200 ${
      active ? 'text-blue-500' : 'text-slate-500 hover:text-slate-300'
    }`}
  >
    {icon}
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

export default App;
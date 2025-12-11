export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  TOOLS = 'TOOLS',
  PROFILE = 'PROFILE'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface DailyStats {
  date: string;
  urgesResisted: number;
  mood: number; // 1-10
}

export interface UrgeLog {
  id: string;
  timestamp: Date;
  intensity: number; // 1-10
  notes?: string;
}

export interface MoodLog {
  id: string;
  timestamp: Date;
  score: number; // 1-10
  notes?: string;
}

export type HabitCategory = 'Mind' | 'Body' | 'Spirit';

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  completedDates: string[]; // ISO Date strings (YYYY-MM-DD)
}

export interface UserState {
  streakDays: number;
  totalCheckins: number;
  lastCheckinDate: string | null;
  history: DailyStats[];
  urgeLogs: UrgeLog[];
  moodLogs: MoodLog[];
  habits: Habit[];
}
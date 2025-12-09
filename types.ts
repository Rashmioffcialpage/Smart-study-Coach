
export type AppMode = 'dashboard' | 'study' | 'stem' | 'creative' | 'live' | 'settings' | 'progress' | 'notepad' | 'tictactoe' | 'games';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface User {
  id: string;
  name: string;
  email: string;
  isPro: boolean;
  avatarUrl?: string;
  joinedDate: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswerIndex: number; // 0-3
  explanation: string;
}

export interface QuizData {
  questions: QuizQuestion[];
}

export interface MindMapNode {
  name: string;
  children?: MindMapNode[];
}

export interface MindMapData {
  root: MindMapNode;
}

export interface ProcessedResult {
  summary: string[];
  quiz: QuizData;
  mindMap: MindMapData;
  audioUrl?: string; // TTS Output
}

// --- STEM Types ---

export interface StemStep {
  stepNumber: number;
  explanation: string;
  reasoning: string;
  commonMistake?: string;
  tip?: string;
}

export interface CodeSimulation {
  language: string;
  code: string;
  output: string;
}

export interface StemFeedback {
  isCorrect: boolean;
  feedbackText: string;
  correctAnswer?: string;
  hint?: string;
}

export interface StemResult {
  type: 'solution' | 'feedback';
  // Solution Mode Fields
  steps?: StemStep[];
  finalAnswer?: string;
  codeSimulation?: CodeSimulation;
  diagramUrl?: string; // Generated image URL
  // Feedback Mode Fields
  feedback?: StemFeedback;
}

// --- Creative Lab Types ---
export interface GeneratedImage {
  url: string;
  prompt: string;
}

export interface GeneratedVideo {
  url: string;
  prompt: string;
}

// --- Progress Tracking Types ---
export interface ActivityLog {
  id: string;
  type: 'study' | 'stem' | 'creative';
  title: string;
  timestamp: string;
  details?: string;
}

export interface UserProgress {
  userId: string;
  totalMinutesStudied: number;
  dailyMinutes: number;
  streakDays: number;
  lastStudyDate: string;
  history: ActivityLog[];
  topicsCovered: number;
  notes?: string; // Persisted user notes
}

export interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  channel: string;
}

export interface SearchResult {
  title: string;
  url: string;
  source: string;
}

export interface SearchResponse {
  answer: string;
  sources: SearchResult[];
}

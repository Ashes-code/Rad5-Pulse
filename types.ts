
export enum UserRole {
  STUDENT = 'STUDENT',
  TUTOR = 'TUTOR'
}

export enum SessionStatus {
  UPCOMING = 'UPCOMING',
  LIVE = 'LIVE',
  COMPLETED = 'COMPLETED'
}

export type SignalType = 'GOT_IT' | 'CONFUSED' | 'IMPORTANT' | 'QUESTION';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  createdAt: string;
}

export interface Session {
  id: string;
  title: string;
  tutorId: string;
  startTime: string;
  meetLink: string;
  status: SessionStatus;
  cohort: string;
}

export interface CheckIn {
  id?: string;
  userId: string;
  sessionId: string;
  confidence: number;
  intention: string;
  timestamp: string;
}

export interface ParticipationSignal {
  id?: string;
  userId: string;
  sessionId: string;
  type: SignalType;
  timestamp: string;
}

export interface Reflection {
  id?: string;
  userId: string;
  sessionId: string;
  clicked: string;
  unclear: string;
  timestamp: string;
}

export interface SessionInsight {
  summary: string;
  commonConfusion: string[];
  followUps: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  timestamp: string;
}

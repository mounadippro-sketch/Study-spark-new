
export enum AppPhase {
  WELCOME = 'WELCOME',
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  LESSON = 'LESSON',
  ASSESSMENT = 'ASSESSMENT',
  RESULTS = 'RESULTS',
}

export enum GradeLevel {
  PRE_K = 'Pre-K',
  K = 'Kindergarten',
  GRADE_1 = '1st Grade',
  GRADE_2 = '2nd Grade',
  GRADE_3 = '3rd Grade',
  GRADE_4 = '4th Grade',
  GRADE_5 = '5th Grade',
  GRADE_6 = '6th Grade',
  GRADE_7 = '7th Grade',
  GRADE_8 = '8th Grade',
}

export interface UserProfile {
  name: string;
  grade: GradeLevel;
  gender: 'boy' | 'girl';
  interests: string[];
  learningStyle: 'visual' | 'auditory' | 'hands-on';
  avatar: string;
}

export interface LessonTopic {
  id: string;
  title: string;
  description: string;
  status: 'locked' | 'unlocked' | 'completed';
  icon: string;
  day: number;
  score?: number; // Last quiz score
}

export type SceneType = 'intro' | 'video' | 'concept' | 'interactive' | 'quiz';

export interface LessonScene {
  type: SceneType;
  title: string;
  content: string;
  visualDescription: string;
  interactionData?: {
    options?: string[];
    correctIndex?: number;
    feedback?: string;
  };
}

export interface LessonContent {
  topicTitle: string;
  scenes: LessonScene[];
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  questions: QuizQuestion[];
  userAnswers: number[]; // Array of selected indices
  botInteractions: number; // How many times they asked the AI
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

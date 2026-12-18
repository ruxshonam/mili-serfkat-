export type SubjectCategory = 'exact' | 'humanities' | 'natural';

export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
  avatarUrl: string;
  republic: string;
  city: string;
  district: string;
  village: string;
  region: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  slug: string;
  name: string;
  category: SubjectCategory;
  shortDesc: string;
  topics: string[];
  accentHex: string;
  imageUrl: string;
  supportsEssay?: boolean;
  supportsSpeaking?: boolean;
  createdAt: string;
}

export type OptionIndex = 0 | 1 | 2 | 3;

export interface Question {
  id: string;
  subjectId: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: OptionIndex;
  explanation?: string;
  createdAt: string;
}

export interface CustomExam {
  id: string;
  title: string;
  subjectId: string;
  questionCount: number;
  durationSeconds: number;
  mode: 'practice' | 'certificate';
  isActive: boolean;
  createdAt: string;
}

export interface ActiveExamSession {
  id: string;
  userId: string;
  studentName: string;
  avatarUrl: string;
  region: string;
  subjectId: string;
  subjectName: string;
  mode: 'practice' | 'certificate';
  stage: 'entering' | 'seated';
  deskNumber: number;
  answeredCount: number;
  totalQuestions: number;
  startedAt: string;
  updatedAt: string;
}

export interface ExamAnswerRecord {
  questionId: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: OptionIndex;
  selectedIndex: OptionIndex | null;
  explanation?: string;
}

export type CertificateGrade = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | null;

export interface ExamAttempt {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  subjectId: string;
  subjectName: string;
  examTitle: string;
  mode: 'practice' | 'certificate';
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  percentage: number;
  scorePoints: number;
  grade: CertificateGrade;
  timeSpentSeconds: number;
  durationLimitSeconds: number;
  answers: ExamAnswerRecord[];
  createdAt: string;
}

export interface Certificate {
  id: string;
  serialNumber: string;
  attemptId: string;
  userId: string;
  studentName: string;
  subjectId: string;
  subjectName: string;
  percentage: number;
  scorePoints: number;
  grade: Exclude<CertificateGrade, null>;
  issuedAt: string;
  revoked: boolean;
}

export type AppView =
  | { type: 'home' }
  | { type: 'subjects' }
  | { type: 'subject-detail'; slug: string }
  | { type: 'exam'; subjectId: string; mode: 'practice' | 'certificate'; examTitle?: string; durationSeconds?: number; questionCount?: number }
  | { type: 'essay'; subjectId: 'ona-tili' | 'adabiyot' }
  | { type: 'speaking' }
  | { type: 'results'; attemptId: string }
  | { type: 'certificates' }
  | { type: 'profile' }
  | { type: 'leaderboard' }
  | { type: 'monitoring' }
  | { type: 'admin' };

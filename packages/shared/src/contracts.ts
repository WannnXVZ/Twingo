import { EducationLevel, ExerciseType, ProficiencyLevel, ProgressStatus, UserRole } from './enums.js';

// Standard API Success Envelope
export interface ApiResponse<T = any> {
  success: true;
  statusCode: number;
  message?: string;
  data: T;
  meta?: {
    requestId: string;
    timestamp: string;
    page?: number;
    limit?: number;
    total?: number;
  };
}

// Standard API Error Envelope
export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  error: string;
  message: string | string[];
  meta: {
    requestId: string;
    timestamp: string;
  };
}

// User Profile & Auth
export interface UserDto {
  id: string;
  email: string;
  emailVerified: boolean;
  profile: {
    displayName: string;
    username?: string | null;
    avatarUrl?: string | null;
    educationLevel: EducationLevel;
    activeLanguageCode: string;
  };
  role: UserRole;
  totalXp: number;
}

export interface AuthTokensDto {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthResponseDto {
  user: UserDto;
  tokens: AuthTokensDto;
  guestMigration?: {
    claimed: boolean;
    migratedXp: number;
    migratedLessonsCount: number;
  };
}

// Exercise Content Schemas (Payloads)
export interface MultipleChoicePayload {
  question: string;
  options: Array<{ id: string; text: string }>;
  correctOptionId?: string; // Hidden on client request if strict, or validated on server
}

export interface WordMatchingPayload {
  pairs: Array<{ id: string; left: string; right: string }>;
}

export interface SentenceBuildingPayload {
  prompt: string; // Meaning in Indonesian
  words: Array<{ id: string; text: string }>; // Scrambled words
  correctSentence?: string;
}

export interface ListeningPayload {
  audioUrl: string;
  slowAudioUrl?: string | null;
  transcript?: string;
  options: Array<{ id: string; text: string }>;
  correctOptionId?: string;
}

export type ExercisePayload =
  | MultipleChoicePayload
  | WordMatchingPayload
  | SentenceBuildingPayload
  | ListeningPayload;

// Lesson Attempt Submission
export interface ExerciseAnswerSubmission {
  exerciseId: string;
  userAnswer: string | string[] | Record<string, string>;
  isCorrect: boolean;
  timeSpentSeconds?: number;
}

export interface SubmitLessonAttemptDto {
  clientAttemptId: string; // Idempotency key
  startedAtClient: string;
  completedAtClient: string;
  answers: ExerciseAnswerSubmission[];
}

export interface SubmitLessonResultDto {
  attemptId: string;
  isFirstCompletion: boolean;
  earnedXp: number;
  totalXp: number;
  scorePercentage: number;
  passed: boolean;
  nextLessonUnlocked?: {
    id: string;
    title: string;
  } | null;
}

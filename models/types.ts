// Updated types with trainingType and highlights from Gemini
export type AIAnalysisStatus = 'pending' | 'analyzing' | 'completed' | 'failed';

export interface Location {
  latitude: number;
  longitude: number;
  name?: string;
}

export interface AIMetrics {
  totalShots: number;
  shotsMade: number;
  shootingPercentage: number;
  confidenceScore: number;
  trainingType?: string;
  highlights?: string;
  highlightsCut?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
  globalStats?: {
    totalSessions: number;
    allTimeShotsMade: number;
    allTimeShootingPct: number;
  };
}

export interface Session {
  id: string;
  userId: string;
  startedAt: string;
  endedAt?: string;
  durationMs?: number;
  location?: Location;
  rawVideoUrl?: string;
  thumbnailUrl?: string;
  analysisStatus: AIAnalysisStatus;
  analysisError?: string;
  metrics?: AIMetrics;
  sharedToInstagram: boolean;
  createdAt: string;
}

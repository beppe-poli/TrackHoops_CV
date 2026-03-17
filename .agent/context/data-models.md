# 📊 TrackHoops 2.0 - Data Models & Storage Strategy

Questo documento definisce le interfacce TypeScript e la struttura del database Firestore per l'MVP.
Ogni entità è pensata per supportare flussi asincroni con l'AI Vision e il salvataggio dei video.

---

## 1. Firebase Collections Structure

Data la natura NoSQL di Firestore, gestiremo le collection al livello di "Root":
- `users/`
- `sessions/`

---

## 2. Shared Types

```typescript
export type AIAnalysisStatus = 'pending' | 'analyzing' | 'completed' | 'failed';

export interface Location {
  latitude: number;
  longitude: number;
  name?: string; // Es. "Campetto Parco Sempione"
}

// Struttura base del risultato della Computer Vision
export interface AIMetrics {
  totalShots: number;
  shotsMade: number;
  shootingPercentage: number; // Calcolata
  highlightsCut?: string; // (Future) url_a_spezzone_video
  confidenceScore: number; // 0-1, quanto il modello è sicuro dell'output
}
```

---

## 3. Core Entities

### User Profile (`users/{userId}`)
Profilo essenziale dell'utente per l'autenticazione.

```typescript
export interface User {
  id: string;                 // FK al Firebase Auth UID
  username: string;           // Username univoco (per futura leaderboard)
  email: string;
  avatarUrl?: string;         // Foto profilo base
  createdAt: string;          // ISO Date
  globalStats?: {
     totalSessions: number;
     allTimeShotsMade: number;
     allTimeShootingPct: number;
  };
}
```

### Training Session (`sessions/{sessionId}`)
Il cuore dell'applicazione: la singola sessione. Deve poter esistere anche "vuota" in attesa che l'analisi video finisca.

```typescript
export interface Session {
  id: string;                 // Generato da Firestore
  userId: string;             // FK a User
  startedAt: string;          // Timestamp ISO - Quando ho premuto "REC"
  endedAt?: string;           // Timestamp ISO - Quando ho premuto "STOP"
  durationMs?: number;        // Diff in ms tra endedAt e startedAt
  location?: Location;        // Dove mi sono allenato

  // Media
  rawVideoUrl?: string;       // URL in Cloud Storage del video originale
  thumbnailUrl?: string;      // Frame estratto dal video

  // Analisi AI Multimodale Asincrona
  analysisStatus: AIAnalysisStatus;
  analysisError?: string;     // Se lo status = 'failed'
  
  // Dati Popolati dall'AI post-analisi
  metrics?: AIMetrics;        // I dati veri da mostrare nella Story
  
  // Flags Sociali
  sharedToInstagram: boolean; 
  createdAt: string; 
}
```

---

## 4. State Management (Proposta: Zustand o Context)

L'app frontend non ha grande complessità di strato. Servono essenzialmente tre store hook:
- `useAuthStore`: Tiene l'utente loggato.
- `useSessionRecorder`: Gestisce gli stati `isRecording`, il timer, l'accesso a `Camera`.
- `useSessionData`: Sincronizza (tramite query snapshot real-time) la sessione quando l'`analysisStatus` cambia da `pending` a `completed`, aggiornando la UI con l'output di Gemini!

// Session service — creates and manages training sessions
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  getDocs,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase/config';
import { Session, AIAnalysisStatus } from '../models/types';

// ─── Create a new session when recording starts ───────────────────────────────

export async function createSession(userId: string): Promise<string> {
  const sessionData: Omit<Session, 'id'> = {
    userId,
    startedAt: new Date().toISOString(),
    analysisStatus: 'pending',
    sharedToInstagram: false,
    createdAt: new Date().toISOString(),
  };
  const docRef = await addDoc(collection(db, 'sessions'), sessionData);
  return docRef.id;
}

// ─── Mark session as ended and update duration ────────────────────────────────

export async function endSession(sessionId: string, startedAt: string): Promise<void> {
  const endedAt = new Date().toISOString();
  const durationMs = new Date(endedAt).getTime() - new Date(startedAt).getTime();
  await updateDoc(doc(db, 'sessions', sessionId), { endedAt, durationMs });
}

// ─── Upload video to Firebase Storage with progress callback ──────────────────

export async function uploadSessionVideo(
  sessionId: string,
  userId: string,
  localUri: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const storageRef = ref(storage, `videos/${userId}/${sessionId}.mp4`);
  const uploadTask = uploadBytesResumable(storageRef, blob, { contentType: 'video/mp4' });

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(Math.round(progress));
      },
      reject,
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        await updateDoc(doc(db, 'sessions', sessionId), {
          rawVideoUrl: url,
          analysisStatus: 'analyzing' as AIAnalysisStatus,
        });
        resolve(url);
      }
    );
  });
}

// ─── Get user sessions (one-time fetch) ──────────────────────────────────────

export async function getUserSessions(userId: string): Promise<Session[]> {
  const q = query(
    collection(db, 'sessions'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Session));
}

// ─── Real-time listener for a single session (for AI status updates) ──────────

export function listenToSession(sessionId: string, callback: (session: Session) => void): Unsubscribe {
  return onSnapshot(doc(db, 'sessions', sessionId), (snap) => {
    if (snap.exists()) {
      callback({ id: snap.id, ...snap.data() } as Session);
    }
  });
}

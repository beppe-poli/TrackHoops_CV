// Auth service — email/password + Google Sign-In
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase/config';
import { User } from '../models/types';

// ─── Email / Password ─────────────────────────────────────────────────────────

export async function signUp(email: string, password: string, username: string): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const user: User = {
    id: credential.user.uid,
    username,
    email,
    createdAt: new Date().toISOString(),
    globalStats: { totalSessions: 0, allTimeShotsMade: 0, allTimeShootingPct: 0 },
  };
  await setDoc(doc(db, 'users', user.id), user);
  return user;
}

export async function signIn(email: string, password: string): Promise<FirebaseUser> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

// ─── Google Sign-In ───────────────────────────────────────────────────────────

export async function signInWithGoogle(idToken: string): Promise<User> {
  const googleCredential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, googleCredential);
  const fbUser = result.user;

  // Check if profile already exists (returning Google user)
  const existing = await getUserProfile(fbUser.uid);
  if (existing) return existing;

  // First time Google login — create profile
  const user: User = {
    id: fbUser.uid,
    username: fbUser.displayName || fbUser.email?.split('@')[0] || 'Baller',
    email: fbUser.email || '',
    avatarUrl: fbUser.photoURL || undefined,
    createdAt: new Date().toISOString(),
    globalStats: { totalSessions: 0, allTimeShotsMade: 0, allTimeShootingPct: 0 },
  };
  await setDoc(doc(db, 'users', user.id), user);
  return user;
}

// ─── Shared ───────────────────────────────────────────────────────────────────

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as User) : null;
}

export function onAuthChanged(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

// Zustand Auth Store for TrackHoops 2.0
import { create } from 'zustand';
import { User as FirebaseUser } from 'firebase/auth';
import { User } from '../models/types';
import {
  onAuthChanged,
  getUserProfile,
  signIn,
  signUp,
  signOut,
  signInWithGoogle,
} from '../services/authService';

interface AuthState {
  firebaseUser: FirebaseUser | null;
  profile: User | null;
  isLoading: boolean;
  error: string | null;

  initialize: () => () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  firebaseUser: null,
  profile: null,
  isLoading: true,
  error: null,

  initialize: () => {
    const unsubscribe = onAuthChanged(async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await getUserProfile(fbUser.uid);
          set({ firebaseUser: fbUser, profile, isLoading: false, error: null });
        } catch {
          set({ firebaseUser: fbUser, profile: null, isLoading: false });
        }
      } else {
        set({ firebaseUser: null, profile: null, isLoading: false });
      }
    });
    return unsubscribe;
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      await signIn(email, password);
      // Auth listener will update state
    } catch (err: any) {
      set({ isLoading: false, error: mapFirebaseError(err.code) });
    }
  },

  register: async (email, password, username) => {
    set({ isLoading: true, error: null });
    try {
      const profile = await signUp(email, password, username);
      set({ profile, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: mapFirebaseError(err.code) });
    }
  },

  loginWithGoogle: async (idToken) => {
    set({ isLoading: true, error: null });
    try {
      const profile = await signInWithGoogle(idToken);
      set({ profile, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: mapFirebaseError(err.code) });
    }
  },

  logout: async () => {
    try {
      await signOut();
      set({ firebaseUser: null, profile: null });
    } catch (err: any) {
      set({ error: err.message || 'Logout failed' });
    }
  },

  clearError: () => set({ error: null }),
}));

// Translate Firebase error codes to human-readable Italian messages
function mapFirebaseError(code: string): string {
  const errors: Record<string, string> = {
    'auth/email-already-in-use': 'Email già in uso. Prova ad accedere.',
    'auth/invalid-email': 'Email non valida.',
    'auth/weak-password': 'Password troppo corta — almeno 6 caratteri.',
    'auth/user-not-found': 'Nessun account trovato con questa email.',
    'auth/wrong-password': 'Password errata. Riprova.',
    'auth/too-many-requests': 'Troppi tentativi. Aspetta qualche minuto.',
    'auth/network-request-failed': 'Errore di rete. Controlla la connessione.',
  };
  return errors[code] || 'Qualcosa è andato storto. Riprova.';
}

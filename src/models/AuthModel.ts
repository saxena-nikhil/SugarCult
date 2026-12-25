import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from './config';
import { ADMIN_BOOTSTRAP_EMAIL } from './constants';
import type { AuthState } from './types';

type AuthListener = (state: AuthState) => void;

class AuthModelImpl {
  private state: AuthState = {
    ready: false,
    uid: null,
    email: null,
    displayName: null,
    emailVerified: false,
    isAdmin: false,
  };
  private listeners = new Set<AuthListener>();
  private initialized = false;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    onAuthStateChanged(auth, async (user: User | null) => {
      if (!user) {
        this.state = {
          ready: true,
          uid: null,
          email: null,
          displayName: null,
          emailVerified: false,
          isAdmin: false,
        };
        this.emit();
        return;
      }

      const emailVerified = Boolean(user.emailVerified);
      let isAdmin =
        emailVerified &&
        (user.email || '').toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();

      if (!isAdmin && emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', user.uid));
          isAdmin = adminSnap.exists();
        } catch {
          isAdmin = false;
        }
      }

      this.state = {
        ready: true,
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        emailVerified,
        isAdmin,
      };
      this.emit();
    });
  }

  getState(): AuthState {
    return { ...this.state };
  }

  subscribe(listener: AuthListener): () => void {
    this.listeners.add(listener);
    if (this.state.ready) {
      listener(this.getState());
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  async waitForReady(): Promise<AuthState> {
    if (this.state.ready) return this.getState();
    return new Promise((resolve) => {
      const unsub = this.subscribe((state) => {
        if (state.ready) {
          unsub();
          resolve(state);
        }
      });
    });
  }

  async signInWithGoogle(): Promise<User> {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }

  async logout(): Promise<void> {
    await signOut(auth);
  }

  private emit(): void {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }
}

export const AuthModel = new AuthModelImpl();

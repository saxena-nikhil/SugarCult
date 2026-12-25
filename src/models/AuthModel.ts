import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from './config';
import { ADMIN_BOOTSTRAP_EMAILS } from './constants';
import type { AuthState } from './types';

type AuthListener = (state: AuthState) => void;

export function formatAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet. In Firebase Console → Authentication → Sign-in method, enable Email/Password.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Authentication → Settings → Authorized domains.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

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
      await this.syncUser(user);
    });
  }

  private async syncUser(user: User | null): Promise<void> {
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

    let emailVerified = Boolean(user.emailVerified);
    if (emailVerified) {
      try {
        const tokenResult = await user.getIdTokenResult();
        if (tokenResult.claims.email_verified !== true) {
          await user.getIdToken(true);
        }
      } catch {
        // Proceed with current session state
      }
    }

    let isAdmin =
      emailVerified &&
      ADMIN_BOOTSTRAP_EMAILS.includes((user.email || '').toLowerCase());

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

  async signInWithEmail(email: string, password: string): Promise<User> {
    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    return result.user;
  }

  async registerWithEmail(email: string, password: string, displayName?: string): Promise<User> {
    const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const cleanName = (displayName || '').trim();
    if (cleanName) {
      await updateProfile(result.user, { displayName: cleanName });
    }
    try {
      await sendEmailVerification(result.user);
    } catch {
      // Allow UI to offer resend
    }
    await this.syncUser(result.user);
    return result.user;
  }

  async sendVerificationEmail(): Promise<void> {
    if (!auth.currentUser) throw new Error('Sign in first to verify your email.');
    await sendEmailVerification(auth.currentUser);
  }

  async resetPassword(email: string): Promise<void> {
    const clean = email.trim();
    if (!clean || !clean.includes('@')) {
      throw new Error('Enter your email address first to receive a reset link.');
    }
    await sendPasswordResetEmail(auth, clean);
  }

  async refreshUser(): Promise<AuthState> {
    if (!auth.currentUser) return this.getState();
    await reload(auth.currentUser);
    // Force refreshed ID token so Firestore rules immediately see updated email_verified
    await auth.currentUser.getIdToken(true);
    await this.syncUser(auth.currentUser);
    return this.getState();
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

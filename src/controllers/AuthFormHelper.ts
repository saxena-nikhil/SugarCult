import { AuthModel, formatAuthError } from '../models/AuthModel';
import type { AuthMode } from '../views/components/AuthFormView';

export interface AuthFormState {
  mode: AuthMode;
  error: string | null;
  notice: string | null;
  prefillEmail: string;
}

export function createAuthFormState(): AuthFormState {
  return { mode: 'signin', error: null, notice: null, prefillEmail: '' };
}

export function bindAuthFormHandlers(
  container: HTMLElement,
  prefix: string,
  state: AuthFormState,
  onStateChange: () => void,
  onSuccessToast: (msg: string) => void
): void {
  container.querySelectorAll<HTMLButtonElement>(`[data-${prefix}-mode]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      const emailInput = document.getElementById(`${prefix}-auth-email`) as HTMLInputElement | null;
      if (emailInput) state.prefillEmail = emailInput.value;
      state.mode = (btn.getAttribute(`data-${prefix}-mode`) as AuthMode) || 'signin';
      state.error = null;
      state.notice = null;
      onStateChange();
    });
  });

  document.getElementById(`${prefix}-google-btn`)?.addEventListener('click', async () => {
    state.error = null;
    state.notice = null;
    try {
      await AuthModel.signInWithGoogle();
      onSuccessToast('Signed in with Google');
    } catch (err) {
      state.error = formatAuthError(err);
      onStateChange();
    }
  });

  document.getElementById(`${prefix}-forgot-btn`)?.addEventListener('click', async () => {
    const emailInput = document.getElementById(`${prefix}-auth-email`) as HTMLInputElement | null;
    const email = emailInput?.value.trim() || '';
    state.prefillEmail = email;
    state.error = null;
    state.notice = null;
    try {
      await AuthModel.resetPassword(email);
      state.notice = `If an account exists for ${email} and Email/Password is enabled in Firebase Console, a reset link will arrive shortly (check spam). If this is your first time, switch to "Create account".`;
    } catch (err) {
      state.error = formatAuthError(err);
    }
    onStateChange();
  });

  const form = document.getElementById(`${prefix}-email-form`) as HTMLFormElement | null;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
    const displayName = String(fd.get('displayName') || '').trim();
    state.prefillEmail = email;
    state.error = null;
    state.notice = null;

    const submitBtn = document.getElementById(`${prefix}-email-submit`) as HTMLButtonElement | null;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = state.mode === 'signup' ? 'Creating account…' : 'Signing in…';
    }

    try {
      if (state.mode === 'signup') {
        await AuthModel.registerWithEmail(email, password, displayName);
        state.notice = 'Account created! Check your email inbox and click the verification link.';
        onSuccessToast('Account created — verify your email');
      } else {
        await AuthModel.signInWithEmail(email, password);
        onSuccessToast('Signed in successfully');
      }
    } catch (err) {
      state.error = formatAuthError(err);
      onStateChange();
    }
  });
}

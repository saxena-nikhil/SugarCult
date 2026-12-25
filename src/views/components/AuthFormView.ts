import { escapeHtml } from '../../models/constants';
import { Icons } from './Icons';

export type AuthMode = 'signin' | 'signup';

export interface AuthFormOptions {
  prefix: string;
  mode: AuthMode;
  submitLabel?: string;
  emailPlaceholder?: string;
  showNameField?: boolean;
  allowSignup?: boolean;
  showGoogle?: boolean;
  error?: string | null;
  notice?: string | null;
  prefillEmail?: string;
}

export function renderAuthForm(opts: AuthFormOptions): string {
  const {
    prefix,
    mode,
    emailPlaceholder = 'you@sugarcult.in',
    showNameField = true,
    allowSignup = true,
    showGoogle = true,
    error,
    notice,
    prefillEmail = '',
  } = opts;
  const isSignup = allowSignup && mode === 'signup';
  const submitText = opts.submitLabel || (isSignup ? 'Create Account' : 'Sign in with Email');

  return `
    <div class="space-y-4 text-left">
      ${
        allowSignup
          ? `
        <div class="inline-flex w-full p-1 bg-[var(--color-surface-muted)] rounded-xl">
          <button
            type="button"
            data-${prefix}-mode="signin"
            class="flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              !isSignup
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }"
          >Sign in</button>
          <button
            type="button"
            data-${prefix}-mode="signup"
            class="flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              isSignup
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }"
          >Create account</button>
        </div>
      `
          : ''
      }

      <form id="${prefix}-email-form" class="space-y-3">
        ${
          isSignup && showNameField
            ? `<div>
                <label for="${prefix}-auth-name" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Full name</label>
                <input id="${prefix}-auth-name" name="displayName" type="text" maxlength="100" placeholder="Nikhil Saxena" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>`
            : ''
        }
        <div>
          <label for="${prefix}-auth-email" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Email address</label>
          <input id="${prefix}-auth-email" name="email" type="email" required autocomplete="email" value="${escapeHtml(prefillEmail)}" placeholder="${escapeHtml(emailPlaceholder)}" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
        </div>
        <div>
          <div class="flex items-center justify-between mb-1">
            <label for="${prefix}-auth-password" class="block text-xs font-medium text-[var(--color-ink-muted)]">Password</label>
            ${
              !isSignup
                ? `<button type="button" id="${prefix}-forgot-btn" class="text-xs font-medium text-[var(--color-accent)] hover:underline cursor-pointer">Forgot password?</button>`
                : ''
            }
          </div>
          <input id="${prefix}-auth-password" name="password" type="password" required minlength="6" autocomplete="${isSignup ? 'new-password' : 'current-password'}" placeholder="${isSignup ? 'At least 6 characters' : 'Enter your password'}" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
        </div>

        ${
          error
            ? `<div class="rounded-xl bg-[#fef3f2] border border-[#fecdca] text-[var(--color-danger)] px-3.5 py-2.5 text-xs leading-relaxed">${escapeHtml(error)}</div>`
            : ''
        }
        ${
          notice
            ? `<div class="rounded-xl bg-[#eaf4ee] border border-[#b7dfc8] text-[var(--color-pistachio)] px-3.5 py-2.5 text-xs leading-relaxed">${escapeHtml(notice)}</div>`
            : ''
        }

        <button type="submit" id="${prefix}-email-submit" class="w-full py-2.5 px-4 rounded-xl bg-[var(--color-ink)] text-white text-sm font-semibold hover:bg-[var(--color-accent)] transition-colors cursor-pointer">
          ${escapeHtml(submitText)}
        </button>
      </form>

      ${
        showGoogle
          ? `
        <div class="relative flex items-center py-1">
          <div class="flex-grow border-t border-[var(--color-line)]"></div>
          <span class="shrink mx-3 text-xs text-[var(--color-ink-muted)]">or</span>
          <div class="flex-grow border-t border-[var(--color-line)]"></div>
        </div>

        <button type="button" id="${prefix}-google-btn" class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[var(--color-line)] text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] transition-colors cursor-pointer">
          ${Icons.google} Continue with Google
        </button>
      `
          : ''
      }
    </div>
  `;
}

import { AuthModel } from '../models/AuthModel';
import { CONTACT_INBOX_EMAIL } from '../models/constants';
import { MessageModel } from '../models/MessageModel';
import type { NavKey } from '../views/components/LayoutView';
import { StaticPagesView } from '../views/pages/StaticPagesView';
import { mountShell, showToast } from './AppController';

export function initStaticPage(page: 'about' | 'contact' | 'faq' | 'delivery' | 'privacy'): void {
  const navMap: Record<typeof page, NavKey> = {
    about: 'about',
    contact: 'contact',
    faq: 'faq',
    delivery: 'delivery',
    privacy: 'privacy',
  };
  const main = mountShell(navMap[page]);

  if (page === 'about') {
    main.innerHTML = StaticPagesView.renderAbout();
    return;
  }
  if (page === 'faq') {
    main.innerHTML = StaticPagesView.renderFaq();
    return;
  }
  if (page === 'delivery') {
    main.innerHTML = StaticPagesView.renderDeliveryReturns();
    return;
  }
  if (page === 'privacy') {
    main.innerHTML = StaticPagesView.renderPrivacy();
    return;
  }

  // Contact page allows direct submissions (prefills name/email if signed in)
  main.innerHTML = StaticPagesView.renderContact(AuthModel.getState());

  const form = document.getElementById('contact-form') as HTMLFormElement | null;
  const fb = document.getElementById('contact-feedback');
  const errBox = document.getElementById('contact-error');
  const submitBtn = form?.querySelector<HTMLButtonElement>('button[type="submit"]') || null;
  let fadeTimer: number | null = null;
  let hideTimer: number | null = null;

  const clearFeedbackTimers = () => {
    if (fadeTimer !== null) {
      window.clearTimeout(fadeTimer);
      fadeTimer = null;
    }
    if (hideTimer !== null) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }
  };

  AuthModel.subscribe((authState) => {
    const nameInput = document.getElementById('ct-name') as HTMLInputElement | null;
    const emailInput = document.getElementById('ct-email') as HTMLInputElement | null;
    if (nameInput && !nameInput.value && authState.displayName) {
      nameInput.value = authState.displayName;
    }
    if (emailInput && !emailInput.value && authState.email) {
      emailInput.value = authState.email;
    }
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (errBox) {
      errBox.className = 'hidden text-sm rounded-xl px-4 py-3';
      errBox.textContent = '';
    }
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }
    const name = String(fd.get('name') || '');
    const email = String(fd.get('email') || '');
    const topic = String(fd.get('topic') || 'General feedback');
    const message = String(fd.get('message') || '');

    const renderErrorWithMailto = (text: string, isNotice = false) => {
      if (!errBox) return;
      errBox.className = isNotice
        ? 'text-sm rounded-xl px-4 py-3 bg-[#fff8e6] border border-[#f5d58a] text-[#7a5200] space-y-2'
        : 'text-sm rounded-xl px-4 py-3 bg-[#fef3f2] border border-[#fecdca] text-[var(--color-danger)] space-y-2';
      errBox.textContent = '';

      const p = document.createElement('p');
      p.textContent = text;
      errBox.appendChild(p);

      const subject = encodeURIComponent(`SugarCult Contact: ${topic} — ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`);
      const link = document.createElement('a');
      link.href = `mailto:${CONTACT_INBOX_EMAIL}?subject=${subject}&body=${body}`;
      link.textContent = `Send directly via email app to ${CONTACT_INBOX_EMAIL}`;
      link.className = 'inline-block font-semibold underline';
      errBox.appendChild(link);
    };

    try {
      const result = await MessageModel.send({ name, email, topic, message });
      if (result.emailSent) {
        form.reset();
        if (fb) {
          clearFeedbackTimers();
          const baseClasses =
            'rounded-2xl bg-[#eaf4ee] border border-[#b7dfc8] text-[var(--color-pistachio)] p-5 text-sm leading-relaxed transition-opacity duration-700 ease-out';
          fb.textContent =
            'Thank you so much for reaching out to us. We’ve received your email and will review your message carefully. One of our team members will get back to you as soon as possible';
          fb.className = `${baseClasses} opacity-100`;

          fadeTimer = window.setTimeout(() => {
            fb.className = `${baseClasses} opacity-0`;
            hideTimer = window.setTimeout(() => {
              fb.className = `hidden ${baseClasses} opacity-0`;
              fb.textContent = '';
            }, 700);
          }, 10000);
        }
        showToast('Inquiry submitted', 'success');
      } else if (result.needsActivation) {
        renderErrorWithMailto(
          `Your message was saved in Admin → Messages, but email forwarding to ${CONTACT_INBOX_EMAIL} needs one-time activation. Please open the FormSubmit confirmation email (check Spam/Junk) and click "Activate Form".`,
          true
        );
      } else {
        renderErrorWithMailto(
          `Your message was saved in Admin → Messages, but email delivery to ${CONTACT_INBOX_EMAIL} was not confirmed${result.emailError ? ` (${result.emailError})` : ''}.`,
          true
        );
      }
    } catch (err) {
      renderErrorWithMailto(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    }
  });
}

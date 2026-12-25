import { AuthModel } from '../models/AuthModel';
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

  // Contact page subscribes to auth state
  const renderContact = () => {
    const authState = AuthModel.getState();
    main.innerHTML = StaticPagesView.renderContact(authState);

    document.getElementById('contact-signin-btn')?.addEventListener('click', async () => {
      try {
        await AuthModel.signInWithGoogle();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Sign-in cancelled', 'error');
      }
    });

    const form = document.getElementById('contact-form') as HTMLFormElement | null;
    const fb = document.getElementById('contact-feedback');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!authState.uid) return;
      const fd = new FormData(form);
      try {
        await MessageModel.send({
          name: String(fd.get('name') || ''),
          email: String(fd.get('email') || ''),
          topic: String(fd.get('topic') || 'General feedback'),
          message: String(fd.get('message') || ''),
        });
        form.reset();
        if (fb) {
          fb.className = 'text-sm rounded-xl px-4 py-3 bg-[#eaf4ee] text-[var(--color-pistachio)]';
          fb.textContent = 'Message sent! Our team will reply within one business day.';
        }
        showToast('Inquiry submitted', 'success');
      } catch (err) {
        if (fb) {
          fb.className = 'text-sm rounded-xl px-4 py-3 bg-[#fef3f2] text-[var(--color-danger)]';
          fb.textContent = err instanceof Error ? err.message : 'Failed to send message.';
        }
      }
    });
  };

  AuthModel.subscribe(renderContact);
  renderContact();
}

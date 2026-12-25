import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './config';
import { CONTACT_INBOX_EMAIL, FIELD_LIMITS } from './constants';
import type { ContactMessage } from './types';

export interface SendMessageResult {
  savedToInbox: boolean;
  emailSent: boolean;
  needsActivation?: boolean;
  emailError?: string;
}

class MessageModelImpl {
  async send(input: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }): Promise<SendMessageResult> {
    const user = auth.currentUser;
    const senderUid = user?.uid || 'guest';
    const name = input.name.trim().slice(0, FIELD_LIMITS.customerNameMax);
    const email = input.email.trim().slice(0, FIELD_LIMITS.emailMax);
    const topic = input.topic.trim().slice(0, FIELD_LIMITS.topicMax);
    const message = input.message.trim().slice(0, FIELD_LIMITS.messageMax);

    if (name.length < 2) throw new Error('Please enter your name.');
    if (email.length < 5 || !email.includes('@')) throw new Error('Please enter a valid email.');
    if (message.length < FIELD_LIMITS.messageMin) {
      throw new Error('Please write at least 10 characters.');
    }

    const id = `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

    const saveTask = setDoc(doc(db, 'messages', id), {
      senderUid,
      name,
      email,
      topic,
      message,
      createdAt: serverTimestamp(),
    });

    const emailTask = fetch(`https://formsubmit.co/ajax/${CONTACT_INBOX_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name,
        email,
        topic,
        message,
        _subject: `SugarCult Contact: ${topic} — ${name}`,
        _template: 'table',
        _captcha: 'false',
      }),
    }).then(async (res) => {
      const data = (await res.json().catch(() => null)) as {
        success?: boolean | string;
        message?: string;
      } | null;
      const serverMessage = typeof data?.message === 'string' ? data.message.trim() : '';
      const confirmed =
        res.ok && (data?.success === true || data?.success === 'true');
      if (!confirmed) {
        throw new Error(serverMessage || `Email service returned HTTP ${res.status}.`);
      }
    });

    const [saveResult, emailResult] = await Promise.allSettled([saveTask, emailTask]);

    if (saveResult.status === 'rejected') {
      try {
        handleFirestoreError(saveResult.reason, OperationType.CREATE, `messages/${id}`);
      } catch (err) {
        console.warn('Could not archive contact message in Firestore:', err);
      }
    }

    let emailError: string | undefined;
    let needsActivation = false;
    if (emailResult.status === 'rejected') {
      emailError =
        emailResult.reason instanceof Error
          ? emailResult.reason.message
          : 'Could not reach the email delivery service.';
      needsActivation = /activat/i.test(emailError);
      console.warn('FormSubmit email delivery failed:', emailError);
    }

    const savedToInbox = saveResult.status === 'fulfilled';
    const emailSent = emailResult.status === 'fulfilled';

    if (!savedToInbox && !emailSent) {
      throw new Error(
        emailError || 'Could not send your message right now. Please try again in a moment.'
      );
    }

    return { savedToInbox, emailSent, needsActivation, emailError };
  }

  async listAllAdmin(): Promise<ContactMessage[]> {
    try {
      const q = query(collection(db, 'messages'), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          senderUid: String(data.senderUid || ''),
          name: String(data.name || ''),
          email: String(data.email || ''),
          topic: String(data.topic || ''),
          message: String(data.message || ''),
          createdAt: data.createdAt,
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    }
  }

  async remove(id: string): Promise<void> {
    if (!id || !FIELD_LIMITS.idPattern.test(id)) return;
    try {
      await deleteDoc(doc(db, 'messages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
    }
  }
}

export const MessageModel = new MessageModelImpl();

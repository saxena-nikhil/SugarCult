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
import { FIELD_LIMITS } from './constants';
import type { ContactMessage } from './types';

class MessageModelImpl {
  async send(input: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }): Promise<void> {
    const user = auth.currentUser;
    if (!user || !user.uid) {
      throw new Error('Please sign in with Google to submit a message.');
    }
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
    try {
      await setDoc(doc(db, 'messages', id), {
        senderUid: user.uid,
        name,
        email,
        topic,
        message,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `messages/${id}`);
    }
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

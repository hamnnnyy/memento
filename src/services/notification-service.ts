import {
  collection,
  getDocs,
  doc,
  updateDoc,
  writeBatch,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DiscoveryNotification } from '@/types';

function docToNotif(id: string, data: Record<string, any>): DiscoveryNotification {
  const createdAt = data.createdAt instanceof Timestamp
    ? data.createdAt.toMillis()
    : Date.now();
  return {
    id,
    type: 'discovery',
    mementoId: data.mementoId,
    mementoPreview: data.mementoPreview ?? '',
    discovererNickname: data.discovererNickname ?? '익명',
    daysAfterWrite: data.daysAfterWrite ?? 0,
    read: data.read ?? false,
    createdAt,
  };
}

export const notificationService = {
  async fetchNotifications(uid: string): Promise<DiscoveryNotification[]> {
    const q = query(
      collection(db, 'users', uid, 'notifications'),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => docToNotif(d.id, d.data() as Record<string, any>));
  },

  async markAsRead(uid: string, notifId: string): Promise<void> {
    await updateDoc(doc(db, 'users', uid, 'notifications', notifId), { read: true });
  },

  async markAllAsRead(uid: string, notifIds: string[]): Promise<void> {
    const batch = writeBatch(db);
    for (const id of notifIds) {
      batch.update(doc(db, 'users', uid, 'notifications', id), { read: true });
    }
    await batch.commit();
  },
};

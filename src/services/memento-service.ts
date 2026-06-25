import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  setDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  increment,
  Timestamp,
  DocumentData,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { useAuthStore } from '@/store/auth-store';
import { Memento, LatLng, Reply } from '@/types';

const DEG_PER_KM = 1 / 111;

export function distanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function toMillis(ts: Timestamp | undefined | null): number | undefined {
  return ts ? ts.toMillis() : undefined;
}

function docToMemento(
  id: string,
  data: DocumentData,
  uid: string,
  discoveries: Set<string>,
  reactions: Map<string, string>
): Memento {
  let status: Memento['status'] = 'locked';
  if (data.authorId === uid) status = 'mine';
  else if (discoveries.has(id)) status = 'discovered';

  return {
    id,
    authorId: data.authorId,
    authorNickname: data.authorNickname,
    content: data.content,
    photoUri: data.photoUri ?? undefined,
    location: { latitude: data.lat, longitude: data.lng },
    radiusMeters: data.radiusMeters,
    createdAt: toMillis(data.createdAt) ?? Date.now(),
    unlocksAt: toMillis(data.unlocksAt),
    status,
    reactionCount: data.reactionCount ?? 0,
    myReaction: reactions.get(id),
    replyCount: data.replyCount ?? 0,
    discoveredCount: data.discoveredCount ?? 0,
    firstDiscoveredAt: toMillis(data.firstDiscoveredAt),
  };
}

async function uploadPhoto(localUri: string, mementoId: string): Promise<string> {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const photoRef = ref(storage, `mementos/${mementoId}/photo.jpg`);
  await uploadBytes(photoRef, blob, { contentType: 'image/jpeg' });
  return getDownloadURL(photoRef);
}

export const mementoService = {
  async fetchNearby(center: LatLng, radiusKm: number): Promise<Memento[]> {
    const uid = useAuthStore.getState().user.id;
    if (!uid) return [];

    const deg = radiusKm * DEG_PER_KM;
    const minLat = center.latitude - deg;
    const maxLat = center.latitude + deg;

    const q = query(
      collection(db, 'mementos'),
      where('lat', '>=', minLat),
      where('lat', '<=', maxLat),
      orderBy('lat', 'desc')
    );

    const [mementoSnap, discSnap, reactSnap] = await Promise.all([
      getDocs(q),
      getDocs(collection(db, 'users', uid, 'discoveries')),
      getDocs(collection(db, 'users', uid, 'reactions')),
    ]);

    const discoveries = new Set(discSnap.docs.map((d) => d.id));
    const reactions = new Map(
      reactSnap.docs.map((d) => [d.id, (d.data() as { emoji: string }).emoji])
    );

    const lngDeg = deg * 2;
    return mementoSnap.docs
      .filter((d) => Math.abs(d.data().lng - center.longitude) <= lngDeg)
      .map((d) => docToMemento(d.id, d.data(), uid, discoveries, reactions))
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  async create(
    content: string,
    location: LatLng,
    userLocation: LatLng,
    nickname: string,
    radiusMeters: number,
    photoLocalUri?: string
  ): Promise<{ success: boolean; memento?: Memento; error?: string }> {
    const dist = distanceMeters(userLocation, location);
    if (dist > radiusMeters + 10) {
      return { success: false, error: '현장에서만 기억을 남길 수 있어요.' };
    }

    const uid = useAuthStore.getState().user.id;
    if (!uid) return { success: false, error: '로그인이 필요해요.' };

    try {
      // Create doc first to get the ID for Storage path
      const docRef = await addDoc(collection(db, 'mementos'), {
        authorId: uid,
        authorNickname: nickname,
        content,
        photoUri: null,
        lat: location.latitude,
        lng: location.longitude,
        radiusMeters,
        createdAt: serverTimestamp(),
        reactionCount: 0,
        replyCount: 0,
        discoveredCount: 0,
      });

      let photoUri: string | undefined;
      if (photoLocalUri) {
        try {
          photoUri = await uploadPhoto(photoLocalUri, docRef.id);
          await updateDoc(docRef, { photoUri });
        } catch {
          // Photo upload failure is non-fatal
        }
      }

      const memento: Memento = {
        id: docRef.id,
        authorId: uid,
        authorNickname: nickname,
        content,
        photoUri,
        location,
        radiusMeters,
        createdAt: Date.now(),
        status: 'mine',
        reactionCount: 0,
        replyCount: 0,
        discoveredCount: 0,
      };
      return { success: true, memento };
    } catch (err: any) {
      return { success: false, error: err.message ?? '저장에 실패했어요.' };
    }
  },

  async discover(id: string, userLocation: LatLng): Promise<boolean> {
    const { user } = useAuthStore.getState();
    const uid = user.id;
    if (!uid) return false;

    const discRef = doc(db, 'users', uid, 'discoveries', id);
    const discSnap = await getDoc(discRef);
    if (discSnap.exists()) return true;

    const mementoRef = doc(db, 'mementos', id);
    const mementoSnap = await getDoc(mementoRef);
    if (!mementoSnap.exists()) return false;

    const data = mementoSnap.data();
    const dist = distanceMeters(userLocation, { latitude: data.lat, longitude: data.lng });
    if (dist > data.radiusMeters) return false;

    const updates: Record<string, any> = { discoveredCount: increment(1) };
    if (!data.firstDiscoveredAt) updates.firstDiscoveredAt = serverTimestamp();

    await Promise.all([
      setDoc(discRef, { discoveredAt: serverTimestamp() }),
      updateDoc(mementoRef, updates),
    ]);

    // Write discovery notification to the author (if different user)
    if (data.authorId && data.authorId !== uid) {
      const createdAtMs = data.createdAt ? (data.createdAt as Timestamp).toMillis() : Date.now();
      const daysAfterWrite = Math.floor((Date.now() - createdAtMs) / 86400000);
      const preview = (data.content as string).slice(0, 60);

      addDoc(collection(db, 'users', data.authorId, 'notifications'), {
        type: 'discovery',
        mementoId: id,
        mementoPreview: preview,
        discovererNickname: user.nickname,
        daysAfterWrite,
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});
    }

    return true;
  },

  async react(id: string, emoji: string): Promise<void> {
    const uid = useAuthStore.getState().user.id;
    if (!uid) return;
    await Promise.all([
      setDoc(doc(db, 'users', uid, 'reactions', id), { emoji }),
      updateDoc(doc(db, 'mementos', id), { reactionCount: increment(1) }),
    ]);
  },

  async reply(id: string, content: string, nickname: string, location: LatLng): Promise<Reply | null> {
    const uid = useAuthStore.getState().user.id;
    if (!uid) return null;

    try {
      const replyRef = await addDoc(collection(db, 'mementos', id, 'replies'), {
        authorId: uid,
        authorNickname: nickname,
        content,
        location: { latitude: location.latitude, longitude: location.longitude },
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'mementos', id), { replyCount: increment(1) });

      return {
        id: replyRef.id,
        authorId: uid,
        authorNickname: nickname,
        content,
        createdAt: Date.now(),
        location,
      };
    } catch {
      return null;
    }
  },

  getDistance: distanceMeters,
};

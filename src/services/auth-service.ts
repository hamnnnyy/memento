import { signInAnonymously, onAuthStateChanged, User as FirebaseUser } from '@firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

export type UserProfile = {
  nickname: string;
};

export function ensureAnonymousAuth(): Promise<FirebaseUser> {
  return new Promise((resolve, reject) => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      unsub();
      if (user) {
        resolve(user);
      } else {
        try {
          const result = await signInAnonymously(auth);
          resolve(result.user);
        } catch (err) {
          reject(err);
        }
      }
    });
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function saveUserProfile(uid: string, nickname: string): Promise<void> {
  await setDoc(doc(db, 'users', uid), { nickname }, { merge: true });
}

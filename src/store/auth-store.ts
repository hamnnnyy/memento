import { create } from 'zustand';
import { User } from '@/types';
import { ensureAnonymousAuth, getUserProfile, saveUserProfile } from '@/services/auth-service';
import { generateNickname } from '@/lib/nickname';

type AuthStore = {
  user: User;
  loading: boolean;
  init: () => Promise<void>;
  setNickname: (nickname: string) => Promise<void>;
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: {
    id: '',
    nickname: '',
    isAnonymous: true,
    writtenCount: 0,
    discoveredCount: 0,
  },
  loading: true,

  init: async () => {
    try {
      const firebaseUser = await ensureAnonymousAuth();
      let nickname = generateNickname();
      try {
        const profile = await getUserProfile(firebaseUser.uid);
        if (profile?.nickname) {
          nickname = profile.nickname;
        } else {
          await saveUserProfile(firebaseUser.uid, nickname);
        }
      } catch (e) {
        console.warn('[AuthStore] Firestore profile load failed (offline?):', e);
      }
      set({
        user: {
          id: firebaseUser.uid,
          nickname,
          isAnonymous: true,
          writtenCount: 0,
          discoveredCount: 0,
        },
        loading: false,
      });
    } catch (e) {
      console.error('[AuthStore] auth failed:', e);
      set({ loading: false });
    }
  },

  setNickname: async (nickname) => {
    set((s) => ({ user: { ...s.user, nickname } }));
    const { user } = get();
    if (user.id) {
      await saveUserProfile(user.id, nickname);
    }
  },
}));

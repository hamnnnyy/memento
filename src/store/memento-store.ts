import { create } from 'zustand';
import { Memento, LatLng, Reply } from '@/types';
import { mementoService } from '@/services/memento-service';

type MementoStore = {
  mementos: Memento[];
  selectedId: string | null;
  loading: boolean;

  fetchNearby: (center: LatLng) => Promise<void>;
  selectMemento: (id: string | null) => void;
  addMemento: (memento: Memento) => void;
  discoverMemento: (id: string, userLocation: LatLng) => Promise<boolean>;
  reactToMemento: (id: string, emoji: string) => Promise<void>;
  addReply: (id: string, reply: Reply) => void;
};

export const useMementoStore = create<MementoStore>((set, get) => ({
  mementos: [],
  selectedId: null,
  loading: false,

  fetchNearby: async (center) => {
    set({ loading: true });
    const mementos = await mementoService.fetchNearby(center, 20);
    set({ mementos, loading: false });
  },

  selectMemento: (id) => set({ selectedId: id }),

  addMemento: (memento) =>
    set((s) => ({ mementos: [memento, ...s.mementos] })),

  discoverMemento: async (id, userLocation) => {
    const success = await mementoService.discover(id, userLocation);
    if (success) {
      set((s) => ({
        mementos: s.mementos.map((m) =>
          m.id === id
            ? { ...m, status: 'discovered', discoveredCount: m.discoveredCount + 1 }
            : m
        ),
      }));
    }
    return success;
  },

  reactToMemento: async (id, emoji) => {
    await mementoService.react(id, emoji);
    set((s) => ({
      mementos: s.mementos.map((m) =>
        m.id === id
          ? { ...m, myReaction: emoji, reactionCount: m.reactionCount + 1 }
          : m
      ),
    }));
  },

  addReply: (id, reply) =>
    set((s) => ({
      mementos: s.mementos.map((m) =>
        m.id === id
          ? {
              ...m,
              replies: [...(m.replies ?? []), reply],
              replyCount: m.replyCount + 1,
            }
          : m
      ),
    })),
}));

export const useSelectedMemento = () =>
  useMementoStore((s) => s.mementos.find((m) => m.id === s.selectedId) ?? null);

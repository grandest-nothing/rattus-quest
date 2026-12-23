import { create } from 'zustand';

interface QuestState {
  currentAct: number;
  scrollProgress: number;
  isAudioMuted: boolean;
  mousePos: { x: number; y: number };
  setCurrentAct: (act: number) => void;
  setScrollProgress: (progress: number) => void;
  toggleAudio: () => void;
  setMousePos: (pos: { x: number; y: number }) => void;
}

export const useQuestStore = create<QuestState>((set) => ({
  currentAct: 1,
  scrollProgress: 0,
  isAudioMuted: true,
  mousePos: { x: 0, y: 0 },
  setCurrentAct: (currentAct) => set({ currentAct }),
  setScrollProgress: (scrollProgress) => set({ scrollProgress }),
  toggleAudio: () => set((state) => ({ isAudioMuted: !state.isAudioMuted })),
  setMousePos: (mousePos) => set({ mousePos }),
}));

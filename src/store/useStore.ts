import { create } from 'zustand';

interface AppState {
  activeProjectId: number | null;
  setActiveProjectId: (id: number | null) => void;
  isLoaded: boolean;
  setIsLoaded: (loaded: boolean) => void;
  introState: 'loading' | 'dispersing' | 'hero';
  setIntroState: (state: 'loading' | 'dispersing' | 'hero') => void;
  scrollProgress: number;
  setScrollProgress: (progress: number) => void;
}

export const useStore = create<AppState>((set) => ({
  activeProjectId: null,
  setActiveProjectId: (id) => set({ activeProjectId: id }),
  isLoaded: false,
  setIsLoaded: (loaded) => set({ isLoaded: loaded }),
  introState: 'loading',
  setIntroState: (state) => set({ introState: state }),
  scrollProgress: 0,
  setScrollProgress: (progress) => set({ scrollProgress: progress }),
}));

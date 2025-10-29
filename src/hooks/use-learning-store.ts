import { create } from 'zustand';
import type { LearningModule } from '@/lib/momentum-data';
interface LearningStoreState {
  isOpen: boolean;
  currentModule: LearningModule | null;
  openModule: (module: LearningModule) => void;
  closeModule: () => void;
}
export const useLearningStore = create<LearningStoreState>((set) => ({
  isOpen: false,
  currentModule: null,
  openModule: (module) => set({ isOpen: true, currentModule: module }),
  closeModule: () => set({ isOpen: false, currentModule: null }),
}));
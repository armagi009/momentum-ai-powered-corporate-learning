import { create } from 'zustand';
import { produce } from 'immer';
import { toast } from 'sonner';
import type { LearningModule, Nudge, Project, RoiData } from '@/lib/momentum-data';
type Role = 'employee' | 'manager' | 'studio' | 'executive';
interface MomentumState {
  role: Role;
  learningFeed: LearningModule[];
  projects: Project[];
  nudges: Nudge[];
  roiData: RoiData | null;
  isLoading: boolean;
  error: string | null;
  setRole: (role: Role) => void;
  setInitialData: (data: {
    learningFeed: LearningModule[];
    projects: Project[];
    nudges: Nudge[];
    roiData: RoiData;
  }) => void;
  fetchInitialData: () => Promise<void>;
  updateModuleProgress: (moduleId: string, progress: number) => Promise<void>;
  dismissNudge: (nudgeId: string) => Promise<void>;
}
export const useMomentumStore = create<MomentumState>((set, get) => ({
  role: 'employee',
  learningFeed: [],
  projects: [],
  nudges: [],
  roiData: null,
  isLoading: true,
  error: null,
  setRole: (role) => set({ role }),
  setInitialData: (data) => set({
    learningFeed: data.learningFeed,
    projects: data.projects,
    nudges: data.nudges,
    roiData: data.roiData,
    isLoading: false,
    error: null,
  }),
  fetchInitialData: async () => {
    set({ isLoading: true, error: null });
    try {
      const [feedRes, projectsRes, nudgesRes, roiRes] = await Promise.all([
        fetch('/api/learning/feed'),
        fetch('/api/manager/projects'),
        fetch('/api/manager/nudges'),
        fetch('/api/executive/roi'),
      ]);
      if (!feedRes.ok || !projectsRes.ok || !nudgesRes.ok || !roiRes.ok) {
        throw new Error('Failed to fetch initial dashboard data.');
      }
      const [feedData, projectsData, nudgesData, roiData] = await Promise.all([
        feedRes.json(),
        projectsRes.json(),
        nudgesRes.json(),
        roiRes.json(),
      ]);
      get().setInitialData({
        learningFeed: feedData.data,
        projects: projectsData.data,
        nudges: nudgesData.data,
        roiData: roiData.data,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      set({ isLoading: false, error: errorMessage });
      console.error("Failed to fetch initial data:", errorMessage);
    }
  },
  updateModuleProgress: async (moduleId, progress) => {
    const originalState = get().learningFeed;
    // Optimistic update
    set(produce((state: MomentumState) => {
      const module = state.learningFeed.find(m => m.id === moduleId);
      if (module) {
        module.progress = progress;
      }
    }));
    try {
      const response = await fetch('/api/learning/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId, progress }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to update progress.');
      }
    } catch (error) {
      toast.error('Update Failed', { description: 'Could not save progress. Reverting changes.' });
      set({ learningFeed: originalState }); // Revert on failure
    }
  },
  dismissNudge: async (nudgeId) => {
    const originalNudges = get().nudges;
    // Optimistic update
    set(produce((state: MomentumState) => {
      state.nudges = state.nudges.filter(n => n.id !== nudgeId);
    }));
    try {
      const response = await fetch('/api/manager/dismiss-nudge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nudgeId }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to dismiss nudge.');
      }
    } catch (error) {
      toast.error('Action Failed', { description: 'Could not dismiss nudge. Reverting changes.' });
      set({ nudges: originalNudges }); // Revert on failure
    }
  },
}));
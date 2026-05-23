import { create } from "zustand";

interface WorkspaceStore {
  currentPath: string;

  setCurrentPath: (path: string) => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
  currentPath: "D:/projects/30 days streak/CodeReplay",

  setCurrentPath: (path) =>
    set({
      currentPath: path,
    }),
}));

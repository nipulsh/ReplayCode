import { create } from "zustand";

interface WorkspaceStore {
  currentPath: string;

  setCurrentPath: (path: string) => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
  currentPath: "D:\projects",

  setCurrentPath: (path) =>
    set({
      currentPath: path,
    }),
}));

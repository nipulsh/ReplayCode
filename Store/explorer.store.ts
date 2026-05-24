import { create } from "zustand";

type PendingCreate = "file" | "folder" | null;

interface ExplorerStore {
  selectedDirectory: string | null;
  setSelectedDirectory: (path: string | null) => void;
  refreshNonce: number;
  triggerRefresh: () => void;
  pendingCreate: PendingCreate;
  setPendingCreate: (type: PendingCreate) => void;
  renamingPath: string | null;
  setRenamingPath: (path: string | null) => void;
}

export const useExplorerStore = create<ExplorerStore>((set) => ({
  selectedDirectory: null,
  setSelectedDirectory: (selectedDirectory) => set({ selectedDirectory }),
  refreshNonce: 0,
  triggerRefresh: () =>
    set((state) => ({ refreshNonce: state.refreshNonce + 1 })),
  pendingCreate: null,
  setPendingCreate: (pendingCreate) => set({ pendingCreate }),
  renamingPath: null,
  setRenamingPath: (renamingPath) => set({ renamingPath }),
}));

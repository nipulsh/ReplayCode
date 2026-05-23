import { create } from "zustand";
import { sortFileNodes } from "@/lib/sort-file-nodes";

export interface FileNode {
  id: string;
  name: string;
  path: string;
  isFolder: boolean;
  children?: FileNode[];
}

interface FilesStore {
  files: FileNode[];
  setFiles: (files: FileNode[]) => void;
  addFile: (file: FileNode) => void;
  removeFile: (id: string) => void;
  updateFiles: (files: FileNode[]) => void;
  changed: boolean;
  setChanged: (changed: boolean) => void;
}

export const useFilesStore = create<FilesStore>((set) => ({
  files: [],

  setFiles: (files) =>
    set({
      files: sortFileNodes(files),
    }),

  addFile: (file) =>
    set((state) => ({
      files: sortFileNodes([...state.files, file]),
    })),

  removeFile: (id) =>
    set((state) => ({
      files: state.files.filter((file) => file.id !== id),
    })),

  updateFiles: (files) =>
    set({
      files: sortFileNodes(files),
    }),

  changed: false,

  setChanged: (changed) => set({ changed }),
}));

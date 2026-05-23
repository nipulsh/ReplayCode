import { create } from "zustand";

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
}

export const useFilesStore = create<FilesStore>((set) => ({
  files: [],

  setFiles: (files) =>
    set({
      files,
    }),

  addFile: (file) =>
    set((state) => ({
      files: [...state.files, file],
    })),

  removeFile: (id) =>
    set((state) => ({
      files: state.files.filter((file) => file.id !== id),
    })),

  updateFiles: (files) =>
    set({
      files,
    }),
}));

import { create } from "zustand";

export interface EditorPosition {
  line: number;
  column: number;
}

export interface ActiveFile {
  fileName: string;
  path: string;
}

interface ContentStore {
  content: string;

  activeFile: ActiveFile | null;

  revealPosition: EditorPosition | null;

  setContent: (content: string) => void;

  setActiveFile: (file: ActiveFile | null) => void;

  setRevealPosition: (position: EditorPosition | null) => void;
}

export const useFileContentStore = create<ContentStore>((set) => ({
  content: "",

  activeFile: null,

  revealPosition: null,

  setContent: (content) =>
    set({
      content,
    }),

  setActiveFile: (activeFile) =>
    set({
      activeFile,
    }),

  setRevealPosition: (revealPosition) =>
    set({
      revealPosition,
    }),
}));

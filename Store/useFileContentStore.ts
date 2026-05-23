import { create } from "zustand";

interface ContentStore {
  content: string;
  setContent: (content: string) => void;
}

export const useFileContentStore = create<ContentStore>((set) => ({
  content: "",
  setContent: (content) => set({ content }),
}));

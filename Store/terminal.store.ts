import { create } from "zustand";

interface TerminalStore {
  open: boolean;
  openTerminal: () => void;
  closeTerminal: () => void;
}

export const useTerminalStore = create<TerminalStore>((set) => ({
  open: true,
  openTerminal: () => set({ open: true }),
  closeTerminal: () => set({ open: false }),
}));

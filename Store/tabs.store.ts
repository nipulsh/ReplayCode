import { create } from "zustand";

interface Tab {
  fileName: string;
  path: string;
}

interface TabsStore {
  tabs: Tab[];
  addTab: (tab: Tab) => void;
  removeTab: (path: string) => void;
  activeTab: Tab | null;
  setActiveTab: (tab: Tab | null) => void;
}

export const useTabsStore = create<TabsStore>((set) => ({
  tabs: [],

  addTab: (tab) =>
    set((state) => ({
      tabs: state.tabs.some((t) => t.path === tab.path)
        ? state.tabs
        : [...state.tabs, tab],
    })),

  removeTab: (path) =>
    set((state) => ({
      tabs: state.tabs.filter((t) => t.path !== path),
    })),

  activeTab: null,
  setActiveTab: (tab) => set({ activeTab: tab }),
}));

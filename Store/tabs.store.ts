import { create } from "zustand";
import { useRecorder } from "@/hooks/useRecord";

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

export const useTabsStore = create<TabsStore>((set, get) => ({
  tabs: [],

  addTab: (tab) =>
    set((state) => ({
      tabs: state.tabs.some((t) => t.path === tab.path)
        ? state.tabs
        : [...state.tabs, tab],
    })),

  removeTab: (path) => {
    const tab = get().tabs.find((t) => t.path === path);

    const { recording, addEvent } = useRecorder.getState();

    if (recording && tab) {
      addEvent({
        type: "close-tab",

        timestamp: Date.now(),

        data: {
          path: tab.path,
          fileName: tab.fileName,
        },
      });
    }

    set((state) => ({
      tabs: state.tabs.filter((t) => t.path !== path),
    }));
  },

  activeTab: null,

  setActiveTab: (tab) => {
    const { recording, addEvent } = useRecorder.getState();

    if (recording && tab) {
      addEvent({
        type: "switch-tab",

        timestamp: Date.now(),

        data: {
          path: tab.path,
          fileName: tab.fileName,
        },
      });
    }

    set({
      activeTab: tab,
    });
  },
}));

import { create } from "zustand";
import { fetchDbStatus } from "@/lib/db-client";

interface DbStore {
  connected: boolean | null;
  checking: boolean;
  error: string | null;
  checkConnection: () => Promise<boolean>;
}

export const useDbStore = create<DbStore>((set) => ({
  connected: null,
  checking: false,
  error: null,

  checkConnection: async () => {
    set({ checking: true });
    const status = await fetchDbStatus();
    set({
      connected: status.connected,
      checking: false,
      error: status.connected ? null : (status.message ?? "MongoDB unavailable"),
    });
    return status.connected;
  },
}));

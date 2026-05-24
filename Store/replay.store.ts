import { create } from "zustand";
import type { editor } from "monaco-editor";
import { applyReplayEvent } from "@/lib/replay/apply-event";
import { openFileForReplay, switchTabForReplay } from "@/lib/replay/open-file";
import { getSessionFromDisk, isSessionStorageAvailable } from "@/lib/session-client";
import { useDbStore } from "@/Store/db.store";
import type { EditorEvent, Session } from "@/Store/session.store";
import { useFileContentStore } from "@/Store/useFileContentStore";
import { useTabsStore } from "@/Store/tabs.store";
import { useTerminalStore } from "@/Store/terminal.store";

export interface TerminalReplayApi {
  write: (data: string) => void;
  clear: () => void;
}

interface ReplayStore {
  active: boolean;
  session: Session | null;
  playing: boolean;
  loading: boolean;
  eventIndex: number;
  applyingEvent: boolean;
  fileSnapshots: Record<string, string>;
  editor: editor.IStandaloneCodeEditor | null;
  terminal: TerminalReplayApi | null;

  setEditor: (editor: editor.IStandaloneCodeEditor | null) => void;
  setTerminal: (terminal: TerminalReplayApi | null) => void;

  loadSession: (sessionId: string) => Promise<Session | null>;
  startReplay: (session: Session) => void;
  stopReplay: () => void;
  play: () => void;
  pause: () => void;
  resetPlayback: () => void;
  applyEventAtIndex: (index: number) => Promise<void>;
  getSortedEvents: () => EditorEvent[];
}

function sortEvents(events: EditorEvent[]): EditorEvent[] {
  return [...events].sort((a, b) => a.timestamp - b.timestamp);
}

function resetWorkspaceForReplay(): void {
  useTabsStore.setState({ tabs: [], activeTab: null });
  useFileContentStore.setState({
    content: "",
    activeFile: null,
    revealPosition: null,
  });
}

async function fetchSessionById(sessionId: string): Promise<Session | null> {
  if (isSessionStorageAvailable()) {
    return getSessionFromDisk(sessionId);
  }

  const { connected, checkConnection } = useDbStore.getState();
  if (connected !== true && !(await checkConnection())) {
    return null;
  }

  try {
    const response = await fetch("/api/sessions");
    if (!response.ok) {
      return null;
    }
    const data = (await response.json()) as { sessions: Session[] };
    return data.sessions.find((item) => item.id === sessionId) ?? null;
  } catch {
    return null;
  }
}

export const useReplayStore = create<ReplayStore>((set, get) => ({
  active: false,
  session: null,
  playing: false,
  loading: false,
  eventIndex: 0,
  applyingEvent: false,
  fileSnapshots: {},
  editor: null,
  terminal: null,

  setEditor: (editor) => set({ editor }),

  setTerminal: (terminal) => set({ terminal }),

  loadSession: async (sessionId) => {
    set({ loading: true });
    const session = await fetchSessionById(sessionId);
    set({ loading: false });
    return session;
  },

  startReplay: (session) => {
    const events = sortEvents(session.events ?? []);
    const hasTerminalEvents = events.some(
      (event) =>
        event.type === "terminal-input" || event.type === "terminal-output",
    );

    if (hasTerminalEvents) {
      useTerminalStore.getState().openTerminal();
    }

    resetWorkspaceForReplay();
    get().terminal?.clear();

    set({
      active: true,
      session: { ...session, events },
      playing: true,
      eventIndex: 0,
      fileSnapshots: {},
    });
  },

  stopReplay: () => {
    set({
      active: false,
      session: null,
      playing: false,
      eventIndex: 0,
      fileSnapshots: {},
      loading: false,
    });
  },

  play: () => {
    const { session, eventIndex } = get();
    if (!session) {
      return;
    }
    const events = sortEvents(session.events ?? []);
    if (eventIndex >= events.length) {
      resetWorkspaceForReplay();
      get().terminal?.clear();
      set({ playing: false, eventIndex: 0 });
      return;
    }
    set({ playing: true });
  },

  pause: () => set({ playing: false }),

  resetPlayback: () => {
    const { session } = get();
    if (!session) {
      return;
    }
    resetWorkspaceForReplay();
    get().terminal?.clear();
    set({ eventIndex: 0, playing: false });
  },

  getSortedEvents: () => {
    const { session } = get();
    if (!session?.events) {
      return [];
    }
    return sortEvents(session.events);
  },

  applyEventAtIndex: async (index) => {
    const { session, editor, terminal, fileSnapshots } = get();
    if (!session) {
      return;
    }

    const events = sortEvents(session.events ?? []);
    const event = events[index];
    if (!event) {
      return;
    }

    const saveEditorSnapshot = () => {
      const activePath = useFileContentStore.getState().activeFile?.path;
      const value = editor?.getModel()?.getValue();
      if (!activePath || value === undefined) {
        return;
      }
      set({
        fileSnapshots: {
          ...get().fileSnapshots,
          [activePath]: value,
        },
      });
      useFileContentStore.getState().setContent(value);
    };

    set({ applyingEvent: true });
    try {
      await applyReplayEvent(event, {
        editor,
        openFile: (file) => openFileForReplay(file, undefined, fileSnapshots),
        switchTab: (file) => switchTabForReplay(file, fileSnapshots),
        removeTab: (path) => useTabsStore.getState().removeTab(path),
        setRevealPosition: (position) =>
          useFileContentStore.getState().setRevealPosition(position),
        terminalWrite: (data) => terminal?.write(data),
        saveEditorSnapshot,
      });
    } finally {
      set({ applyingEvent: false });
    }
  },
}));

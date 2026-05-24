import { create } from "zustand";
import { useDbStore } from "@/Store/db.store";
import {
  appendSessionEventToDisk,
  clearSessionFromDisk,
  getSessionFromDisk,
  isSessionStorageAvailable,
  listSessionsFromDisk,
  saveSessionToDisk,
} from "@/lib/session-client";
import type { SessionSummary } from "@/lib/session-client";

export interface EditorEvent {
  type: string;
  timestamp: number;
  data: unknown;
}

export interface Session {
  id: string;
  startedAt: number;
  endedAt?: number;
  events: EditorEvent[];
  classId?: string;
}

export type { SessionSummary } from "@/lib/session-client";

export function getSessionEventCount(
  session: Session | SessionSummary,
): number {
  if ("events" in session && Array.isArray(session.events)) {
    return session.events.length;
  }
  if ("eventCount" in session) {
    return session.eventCount;
  }
  return 0;
}

interface SessionStore {
  sessions: SessionSummary[];
  recording: boolean;
  currentSession: Session | null;
  selectedSessionId: string | null;
  selectedSession: Session | null;
  loadingSelectedSession: boolean;

  setSessions: (sessions: SessionSummary[]) => void;
  fetchSessions: () => Promise<void>;

  startRecording: (classId?: string) => Promise<void>;
  stopRecording: () => Promise<void>;
  addEvent: (event: EditorEvent) => void;

  setSelectedSessionId: (id: string | null) => void;
  openSession: (id: string) => Promise<void>;
  closeSessionView: () => Promise<void>;

  addSession: (session: Session) => void;
  removeSession: (id: string) => void;
  updateSession: (session: Session) => void;
  getSessionById: (id: string) => SessionSummary | undefined;
}

async function ensureConnected(): Promise<boolean> {
  const { connected, checkConnection } = useDbStore.getState();
  if (connected === true) {
    return true;
  }
  return checkConnection();
}

async function persistSessionToMongo(session: Session): Promise<boolean> {
  if (!(await ensureConnected())) {
    return false;
  }

  const response = await fetch("/api/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(session),
  });

  if (!response.ok) {
    console.error("Failed to save session:", await response.text());
    return false;
  }

  return true;
}

async function appendSessionEventToMongo(
  sessionId: string,
  event: EditorEvent,
): Promise<void> {
  if (!(await ensureConnected())) {
    return;
  }

  const response = await fetch("/api/sessions/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, event }),
  });

  if (!response.ok) {
    console.error("Failed to append session event:", await response.text());
  }
}

function toSummary(session: Session): SessionSummary {
  return {
    id: session.id,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    classId: session.classId,
    eventCount: session.events.length,
    hasData: true,
  };
}

export const useSessionStore = create<SessionStore>((set, get) => ({
  sessions: [],
  recording: false,
  currentSession: null,
  selectedSessionId: null,
  selectedSession: null,
  loadingSelectedSession: false,

  setSessions: (sessions) => set({ sessions }),

  fetchSessions: async () => {
    if (isSessionStorageAvailable()) {
      const sessions = await listSessionsFromDisk();
      set({ sessions });
      return;
    }

    if (!(await ensureConnected())) {
      return;
    }

    try {
      const response = await fetch("/api/sessions");
      if (!response.ok) {
        console.error("Failed to fetch sessions:", await response.text());
        return;
      }
      const data = (await response.json()) as { sessions: Session[] };
      set({
        sessions: data.sessions.map((session) => toSummary(session)),
      });
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
    }
  },

  startRecording: async (classId?: string) => {
    const session: Session = {
      id: crypto.randomUUID(),
      startedAt: Date.now(),
      events: [],
      classId,
    };

    set({
      recording: true,
      currentSession: session,
    });

    if (isSessionStorageAvailable()) {
      await saveSessionToDisk(session);
      return;
    }

    await persistSessionToMongo(session);
  },

  stopRecording: async () => {
    const { currentSession } = get();
    if (!currentSession) {
      return;
    }

    const completedSession: Session = {
      ...currentSession,
      endedAt: Date.now(),
    };

    set({
      recording: false,
      currentSession: null,
    });

    let saved = false;

    if (isSessionStorageAvailable()) {
      saved = await saveSessionToDisk(completedSession);
    } else {
      saved = await persistSessionToMongo(completedSession);
    }

    if (saved) {
      get().addSession(completedSession);

      if (completedSession.classId) {
        const { linkSessionToClass } = await import("@/Store/class.store");
        await linkSessionToClass(completedSession.classId, completedSession);
      }
    }
  },

  addEvent: (event) => {
    const { currentSession } = get();
    if (!currentSession) {
      return;
    }

    const updatedSession: Session = {
      ...currentSession,
      events: [...currentSession.events, event],
    };

    set({ currentSession: updatedSession });

    if (isSessionStorageAvailable()) {
      void appendSessionEventToDisk(currentSession.id, event);
      return;
    }

    void appendSessionEventToMongo(currentSession.id, event);
  },

  setSelectedSessionId: (id) => set({ selectedSessionId: id }),

  openSession: async (id) => {
    set({
      selectedSessionId: id,
      loadingSelectedSession: true,
      selectedSession: null,
    });

    if (isSessionStorageAvailable()) {
      const session = await getSessionFromDisk(id);
      set({
        selectedSession: session,
        loadingSelectedSession: false,
      });
      return;
    }

    if (!(await ensureConnected())) {
      set({ loadingSelectedSession: false });
      return;
    }

    try {
      const response = await fetch("/api/sessions");
      if (!response.ok) {
        set({ loadingSelectedSession: false });
        return;
      }
      const data = (await response.json()) as { sessions: Session[] };
      const session = data.sessions.find((item) => item.id === id) ?? null;
      set({
        selectedSession: session,
        loadingSelectedSession: false,
      });
    } catch (error) {
      console.error("Failed to open session:", error);
      set({ loadingSelectedSession: false });
    }
  },

  closeSessionView: async () => {
    const { selectedSessionId } = get();
    if (!selectedSessionId) {
      return;
    }

    if (isSessionStorageAvailable()) {
      await clearSessionFromDisk(selectedSessionId);
      await get().fetchSessions();
    }

    set({
      selectedSessionId: null,
      selectedSession: null,
    });
  },

  addSession: (session) =>
    set((state) => {
      const summary = toSummary(session);
      const exists = state.sessions.some((s) => s.id === session.id);
      if (exists) {
        return {
          sessions: state.sessions.map((existing) =>
            existing.id === session.id ? summary : existing,
          ),
        };
      }
      return { sessions: [summary, ...state.sessions] };
    }),

  removeSession: (id) =>
    set((state) => ({
      sessions: state.sessions.filter((session) => session.id !== id),
    })),

  updateSession: (session) =>
    set((state) => {
      const summary = toSummary(session);
      return {
        sessions: state.sessions.map((existing) =>
          existing.id === session.id ? summary : existing,
        ),
        currentSession:
          state.currentSession?.id === session.id ? session : state.currentSession,
        selectedSession:
          state.selectedSession?.id === session.id ? session : state.selectedSession,
      };
    }),

  getSessionById: (id) => get().sessions.find((session) => session.id === id),
}));

import type { EditorEvent, Session } from "@/Store/session.store";

export interface SessionSummary {
  id: string;
  startedAt: number;
  endedAt?: number;
  classId?: string;
  eventCount: number;
  hasData?: boolean;
}

type SessionResult<T> =
  | { success: true } & T
  | { success: false; error: string };

function getElectronAPI() {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window.electronAPI;
}

export function isSessionStorageAvailable(): boolean {
  const api = getElectronAPI();
  return Boolean(api?.listSessions && api?.saveSession);
}

export async function listSessionsFromDisk(): Promise<SessionSummary[]> {
  const api = getElectronAPI();
  if (!api?.listSessions) {
    return [];
  }

  const result = (await api.listSessions()) as SessionResult<{
    sessions: SessionSummary[];
  }>;

  if (!result.success) {
    console.error("Failed to list sessions:", result.error);
    return [];
  }

  return result.sessions;
}

export async function getSessionFromDisk(
  sessionId: string,
): Promise<Session | null> {
  const api = getElectronAPI();
  if (!api?.getSession) {
    return null;
  }

  const result = (await api.getSession(sessionId)) as SessionResult<{
    session: Session;
  }>;

  if (!result.success) {
    console.error("Failed to load session:", result.error);
    return null;
  }

  return result.session;
}

export async function saveSessionToDisk(session: Session): Promise<boolean> {
  const api = getElectronAPI();
  if (!api?.saveSession) {
    return false;
  }

  const result = (await api.saveSession(session)) as SessionResult<{
    session: Session;
  }>;

  if (!result.success) {
    console.error("Failed to save session:", result.error);
    return false;
  }

  return true;
}

export async function appendSessionEventToDisk(
  sessionId: string,
  event: EditorEvent,
): Promise<void> {
  const api = getElectronAPI();
  if (!api?.appendSessionEvent) {
    return;
  }

  const result = (await api.appendSessionEvent(sessionId, event)) as SessionResult<{
    session: Session;
  }>;

  if (!result.success) {
    console.error("Failed to append session event:", result.error);
  }
}

export async function clearSessionFromDisk(sessionId: string): Promise<boolean> {
  const api = getElectronAPI();
  if (!api?.clearSessionData) {
    return false;
  }

  const result = (await api.clearSessionData(sessionId)) as SessionResult<
    Record<string, never>
  >;

  if (!result.success) {
    console.error("Failed to clear session:", result.error);
    return false;
  }

  return true;
}

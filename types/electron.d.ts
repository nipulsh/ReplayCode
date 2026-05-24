import type { FileNode } from "@/Store/files.store";
import type { EditorEvent, Session } from "@/Store/session.store";
import type { SessionSummary } from "@/lib/session-client";
import type {
  SearchInWorkspaceResult,
  SearchOptions,
} from "@/types/search";

type ReadDirectoryResult =
  | { success: true; data: FileNode[] }
  | { success: false; error: string };

type CreateEntryResult =
  | { success: true; path: string }
  | { success: false; error: string };

type FsOperationResult =
  | { success: true; path?: string }
  | { success: false; error: string };

interface ElectronAPI {
  on: (channel: string, callback: (...args: unknown[]) => void) => void;
  send: (channel: string, args: unknown) => void;
  readDirectory: (dirPath: string) => Promise<ReadDirectoryResult>;
  searchInWorkspace: (
    rootPath: string,
    options: SearchOptions,
  ) => Promise<SearchInWorkspaceResult>;
  createFile: (parentPath: string, name: string) => Promise<CreateEntryResult>;
  createFolder: (
    parentPath: string,
    name: string,
  ) => Promise<CreateEntryResult>;
  deleteEntry: (
    targetPath: string,
    isFolder: boolean,
  ) => Promise<FsOperationResult>;
  renameEntry: (targetPath: string, newName: string) => Promise<FsOperationResult>;
  revealInExplorer: (targetPath: string) => Promise<FsOperationResult>;
  listSessions: () => Promise<
    | { success: true; sessions: SessionSummary[] }
    | { success: false; error: string }
  >;
  getSession: (
    sessionId: string,
  ) => Promise<
    | { success: true; session: Session }
    | { success: false; error: string }
  >;
  saveSession: (
    session: Session,
  ) => Promise<
    | { success: true; session: Session }
    | { success: false; error: string }
  >;
  appendSessionEvent: (
    sessionId: string,
    event: EditorEvent,
  ) => Promise<
    | { success: true; session: Session }
    | { success: false; error: string }
  >;
  clearSessionData: (
    sessionId: string,
  ) => Promise<FsOperationResult>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};

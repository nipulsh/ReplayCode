import type { FileNode } from "@/Store/files.store";
import type {
  SearchInWorkspaceResult,
  SearchOptions,
} from "@/types/search";

type ReadDirectoryResult =
  | { success: true; data: FileNode[] }
  | { success: false; error: string };

interface ElectronAPI {
  on: (channel: string, callback: (...args: unknown[]) => void) => void;
  send: (channel: string, args: unknown) => void;
  readDirectory: (dirPath: string) => Promise<ReadDirectoryResult>;
  searchInWorkspace: (
    rootPath: string,
    options: SearchOptions,
  ) => Promise<SearchInWorkspaceResult>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};

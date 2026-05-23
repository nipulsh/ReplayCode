import type { FileNode } from "@/Store/files.store";

type ReadDirectoryResult =
  | { success: true; data: FileNode[] }
  | { success: false; error: string };

interface ElectronAPI {
  on: (channel: string, callback: (...args: unknown[]) => void) => void;
  send: (channel: string, args: unknown) => void;
  readDirectory: (dirPath: string) => Promise<ReadDirectoryResult>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};

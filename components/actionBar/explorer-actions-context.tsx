"use client";

import { createContext, useContext } from "react";
import type { NodeApi } from "react-arborist";
import type { FileNode } from "@/Store/files.store";

export type ExplorerActionsContextValue = {
  onNodeContextMenu: (
    event: React.MouseEvent,
    node: NodeApi<FileNode>,
  ) => void;
  submitRename: (node: FileNode, newName: string) => Promise<void>;
};

export const ExplorerActionsContext =
  createContext<ExplorerActionsContextValue | null>(null);

export function useExplorerActions() {
  const context = useContext(ExplorerActionsContext);

  if (!context) {
    throw new Error("useExplorerActions must be used within Explorer");
  }

  return context;
}

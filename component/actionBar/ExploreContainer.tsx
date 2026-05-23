"use client";

import { useEffect } from "react";
import Explorer from "./Explorer";
import { useFilesStore } from "@/Store/files.store";
import { useWorkspaceStore } from "@/Store/workspace.store";

export default function ExploreContainer() {
  const setFiles = useFilesStore((state) => state.setFiles);
  const currentPath = useWorkspaceStore((state) => state.currentPath);

  useEffect(() => {
    if (!window.electronAPI || !currentPath) return;

    async function loadFiles() {
      const result = await window.electronAPI!.readDirectory(currentPath);

      if (result.success) {
        setFiles(result.data);
      }
    }

    loadFiles();
  }, [setFiles, currentPath]);

  return (
    <div className="flex h-full bg-[#252526]">
      <Explorer />
    </div>
  );
}

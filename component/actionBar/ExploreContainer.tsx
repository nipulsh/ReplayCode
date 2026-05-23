"use client";

import { useEffect } from "react";
import Explorer from "./Explorer";
import { useFilesStore } from "@/Store/files.store";
import { useWorkspaceStore } from "@/Store/workspace.store";

export default function Page() {
  const setFiles = useFilesStore((state) => state.setFiles);
  const { currentPath } = useWorkspaceStore((state) => state);

  useEffect(() => {
    async function loadFiles() {
      const result = await window.electronAPI.readDirectory(currentPath);

      if (result.success) {
        setFiles(result.data);
      }
    }

    loadFiles();
  }, [setFiles, currentPath]);

  return (
    <div className="flex bg-[#1e1e1e] text-white">
      <Explorer />
    </div>
  );
}

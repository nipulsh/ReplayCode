"use client";
//comment for testing
import { useEffect, useRef, useState } from "react";
import Explorer from "./Explorer";
import { readDirectory } from "@/hooks/useReadDirectory";
import { useExplorerStore } from "@/Store/explorer.store";
import { useFilesStore } from "@/Store/files.store";
import { useWorkspaceStore } from "@/Store/workspace.store";

export default function ExploreContainer() {
  const setFiles = useFilesStore((state) => state.setFiles);
  const currentPath = useWorkspaceStore((state) => state.currentPath);
  const refreshNonce = useExplorerStore((state) => state.refreshNonce);
  const setSelectedDirectory = useExplorerStore(
    (state) => state.setSelectedDirectory,
  );

  const [width, setWidth] = useState(260);

  const isResizing = useRef(false);

  useEffect(() => {
    if (!currentPath) return;

    async function loadFiles() {
      const result = await readDirectory(currentPath);

      if (result.success) {
        setFiles(result.data);
      }
    }

    void loadFiles();
  }, [setFiles, currentPath, refreshNonce]);

  useEffect(() => {
    setSelectedDirectory(currentPath);
  }, [currentPath, setSelectedDirectory]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;

      setWidth(Math.max(180, Math.min(500, e.clientX)));
    };

    const handleMouseUp = () => {
      isResizing.current = false;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  return (
    <div style={{ width }} className="relative flex h-full bg-[#252526]">
      <Explorer />

      {/* Resize Handle */}
      <div
        onMouseDown={() => {
          isResizing.current = true;
        }}
        className="absolute top-0 right-0 h-full w-1 cursor-col-resize hover:bg-[#007acc]"
      />
    </div>
  );
}

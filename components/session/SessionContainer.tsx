"use client";

import { useEffect, useRef, useState } from "react";
import { History } from "lucide-react";
import { useSessionStore } from "@/Store/session.store";
import SessionDetail from "./SessionDetail";
import SessionListPanel from "./SessionListPanel";

export default function SessionContainer() {
  const [width, setWidth] = useState(300);
  const isResizing = useRef(false);
  const { fetchSessions, selectedSessionId } = useSessionStore();

  useEffect(() => {
    void fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;
      setWidth(Math.max(220, Math.min(520, e.clientX - 60)));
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
    <div
      style={{ width }}
      className="relative flex h-full min-w-[220px] flex-col border-r border-[#2d2d2d] bg-[#252526]"
    >
      <div className="flex items-center gap-2 border-b border-[#2d2d2d] px-4 py-3 text-sm font-medium text-[#cccccc]">
        <History size={16} />
        Sessions
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        {selectedSessionId ? <SessionDetail /> : <SessionListPanel />}
      </div>

      <div
        onMouseDown={() => {
          isResizing.current = true;
        }}
        className="absolute top-0 right-0 h-full w-1 cursor-col-resize hover:bg-[#007acc]"
      />
    </div>
  );
}

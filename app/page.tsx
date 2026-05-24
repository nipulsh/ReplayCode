"use client";

import MonacoEditor from "@/components/MonacoEditor";
import NavbarWrapper from "@/components/NavbarWrapper";
import SessionReplayHost from "@/components/session/SessionReplayHost";
import { useDbStore } from "@/Store/db.store";
import { Suspense, useEffect, useState } from "react";
import Terminal from "@/components/Terminal";
import { useTerminalStore } from "@/Store/terminal.store";

export default function Home() {
  const [terminalHeight, setTerminalHeight] = useState(250);
  const { open: terminalOpen, closeTerminal } = useTerminalStore();
  const checkConnection = useDbStore((s) => s.checkConnection);

  useEffect(() => {
    void checkConnection();
  }, [checkConnection]);
  const startResizing = () => {
    const handleMouseMove = (e: MouseEvent) => {
      const newHeight = window.innerHeight - e.clientY;

      if (newHeight > 100 && newHeight < 600) {
        setTerminalHeight(newHeight);
      }
    };

    const stopResizing = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", stopResizing);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", stopResizing);
  };
  return (
    <div className="flex flex-col h-screen">
      <Suspense fallback={null}>
        <SessionReplayHost />
      </Suspense>
      <NavbarWrapper />
      <div className="flex-1 overflow-hidden">
        <MonacoEditor />
      </div>
      {terminalOpen && (
        <>
          <div
            className="h-1 bg-[#333] cursor-row-resize hover:bg-blue-500"
            onMouseDown={startResizing}
          />
          <div
            style={{ height: `${terminalHeight}px` }}
            className="bg-[#181818] border-t border-[#333]"
          >
            <div className="h-10 border-b border-[#333] flex items-center justify-between px-4 text-sm text-gray-300">
              <span>TERMINAL</span>
              <button
                type="button"
                onClick={closeTerminal}
                className="flex size-5 items-center justify-center rounded-sm text-[#c5c5c5] transition-colors hover:bg-[#3c3c3c] hover:text-white"
                aria-label="Close terminal"
              >
                ✕
              </button>
            </div>

            <div className="h-[calc(100%-40px)]">
              <Terminal />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

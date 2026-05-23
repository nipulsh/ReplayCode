"use client";

import MonacoEditor from "@/components/MonacoEditor";
import Navbar from "@/components/Navbar";
import Terminal from "@/components/Terminal";
import dynamic from "next/dynamic";
import { useState } from "react";

export default function Home() {
  const [terminalHeight, setTerminalHeight] = useState(250);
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
      <Navbar />
      <div className="flex-1 overflow-hidden">
        <MonacoEditor />
      </div>
      <div
        className="h-1 bg-[#333] cursor-row-resize hover:bg-blue-500"
        onMouseDown={startResizing}
      />
      <div
        style={{ height: `${terminalHeight}px` }}
        className="bg-[#181818] border-t border-[#333]"
      >
        <div className="h-10 border-b border-[#333] flex items-center px-4 text-sm text-gray-300">
          TERMINAL
        </div>

        <div className="h-[calc(100%-40px)]">
          <Terminal />
        </div>
      </div>
    </div>
  );
}

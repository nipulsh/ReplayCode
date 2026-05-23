"use client";

import { Tree } from "react-arborist";
import { useFilesStore } from "@/Store/files.store";

export default function Explorer() {
  const files = useFilesStore((state) => state.files);

  return (
    <div className="w-65 h-screen bg-[#252526] text-white">
      <div className="px-3 py-2 border-b border-[#333] text-sm font-semibold">
        EXPLORER
      </div>

      <Tree
        data={files}
        rowHeight={30}
        indent={20}
        openByDefault={false}
        height={window.innerHeight}
        width={260}
      >
        {Node}
      </Tree>
    </div>
  );
}

function Node({ node, style, dragHandle }) {
  return (
    <div
      style={style}
      ref={dragHandle}
      className="flex items-center px-2 hover:bg-[#2a2d2e] cursor-pointer text-sm"
    >
      <span className="mr-2">
        {node.data.isFolder ? (node.isOpen ? "📂" : "📁") : "📄"}
      </span>

      <span>{node.data.name}</span>
    </div>
  );
}

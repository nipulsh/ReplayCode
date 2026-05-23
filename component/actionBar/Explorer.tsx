"use client";

import { useEffect, useRef, useState, type ElementType } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Tree, type NodeRendererProps } from "react-arborist";
import type { FileNode } from "@/Store/files.store";
import { useFilesStore } from "@/Store/files.store";
import { useWorkspaceStore } from "@/Store/workspace.store";
import { useTabsStore } from "@/Store/tabs.store";
import { TreeIcon } from "./explorer-icons";
import { useOpenFile } from "@/hooks/useOpenFile";

const ExplorerNode: ElementType<NodeRendererProps<FileNode>> = ({
  node,
  style,
  dragHandle,
}) => {
  const addTab = useTabsStore((state) => state.addTab);
  const { openFile } = useOpenFile();

  const showChevron = node.isInternal;


  const handleClick = () => {
    node.select();

    if (node.isInternal) {
      node.toggle();
    } else {
      addTab({
        fileName: node.data.name,
        path: node.data.path,
      });
      openFile({
        fileName: node.data.name,
        path: node.data.path,
      });
    }
  };

  return (
    <div
      style={style}
      ref={dragHandle}
      onClick={handleClick}
      className={`group flex cursor-pointer items-center pr-2 text-[13px] leading-5.5 ${
        node.isSelected
          ? "bg-[#37373d] text-[#ffffff]"
          : "text-[#cccccc] hover:bg-[#2a2d2e]"
      }`}
    >
      <span
        className="flex h-5.5 w-4 shrink-0 items-center justify-center text-[#c5c5c5]"
        onClick={(e) => {
          e.stopPropagation();
          if (node.isInternal) node.toggle();
        }}
      >
        {showChevron ? (
          node.isOpen ? (
            <ChevronDown className="size-4" strokeWidth={1.5} />
          ) : (
            <ChevronRight className="size-4" strokeWidth={1.5} />
          )
        ) : null}
      </span>

      <TreeIcon
        isFolder={node.isInternal}
        isOpen={node.isOpen}
        name={node.data.name}
      />

      <span className="truncate">{node.data.name}</span>
    </div>
  );
};

export default function Explorer() {
  const files = useFilesStore((state) => state.files);
  const currentPath = useWorkspaceStore((state) => state.currentPath);
  const treeRef = useRef<HTMLDivElement>(null);
  const [treeSize, setTreeSize] = useState({ width: 260, height: 400 });

  const workspaceName =
    currentPath.split(/[/\\]/).filter(Boolean).pop() ?? "WORKSPACE";

  useEffect(() => {
    const el = treeRef.current;
    if (!el) return;

    const updateSize = () => {
      setTreeSize({
        width: el.clientWidth,
        height: Math.max(0, el.clientHeight),
      });
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex h-full w-65 flex-col bg-[#252526] text-[#cccccc]">
      <div className="flex h-8.75 shrink-0 items-center px-4 text-[11px] font-semibold uppercase tracking-wide text-[#bbbbbb]">
        Explorer
      </div>

      <div className="border-t border-[#2b2b2b] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#bbbbbb]">
        {workspaceName}
      </div>

      <div ref={treeRef} className="min-h-0 flex-1">
        <Tree<FileNode>
          data={files}
          rowHeight={22}
          indent={12}
          openByDefault={false}
          disableDrag={true}
          height={treeSize.height}
          width={treeSize.width}
          paddingTop={4}
          paddingBottom={8}
        >
          {ExplorerNode}
        </Tree>
      </div>
    </div>
  );
}

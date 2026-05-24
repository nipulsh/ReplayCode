"use client";

import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
} from "react";
import {
  ChevronDown,
  ChevronRight,
  FilePlus,
  FolderPlus,
  RefreshCw,
} from "lucide-react";
import {
  Tree,
  type NodeApi,
  type NodeRendererProps,
  type TreeApi,
} from "react-arborist";
import type { FileNode } from "@/Store/files.store";
import { useFilesStore } from "@/Store/files.store";
import { useWorkspaceStore } from "@/Store/workspace.store";
import { useExplorerStore } from "@/Store/explorer.store";
import { useOpenFile } from "@/hooks/useOpenFile";
import { createFile, createFolder } from "@/hooks/useCreateEntry";
import { getParentDirectory, resolveCreateParentPath } from "@/lib/path-utils";
import { useExplorerContextActions } from "@/hooks/useExplorerContextActions";
import ExplorerContextMenu, {
  type ExplorerContextMenuState,
} from "./ExplorerContextMenu";
import {
  ExplorerActionsContext,
  useExplorerActions,
} from "./explorer-actions-context";
import { TreeIcon } from "./explorer-icons";

function syncSelectedDirectory(
  node: NodeApi<FileNode> | undefined,
  workspacePath: string,
) {
  const { setSelectedDirectory } = useExplorerStore.getState();

  if (!node) {
    setSelectedDirectory(workspacePath);
    return;
  }

  if (node.isInternal) {
    setSelectedDirectory(node.data.path);
    return;
  }

  setSelectedDirectory(getParentDirectory(node.data.path));
}

function ExplorerActionButton({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="flex size-5.5 shrink-0 items-center justify-center rounded-sm text-[#c5c5c5]"
    >
      {children}
    </button>
  );
}

function InlineCreateInput({
  type,
  onSubmit,
  onCancel,
}: {
  type: "file" | "folder";
  onSubmit: (name: string) => void;
  onCancel: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(
    type === "file" ? "untitled.txt" : "New Folder",
  );

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    input.focus();
    input.select();
  }, [type]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSubmit(value);
    }

    if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <div className="flex items-center gap-1.5 border-t border-[#2b2b2b] px-2 py-1">
      <TreeIcon
        isFolder={type === "folder"}
        isOpen={type === "folder"}
        name={value}
      />
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        className="min-w-0 flex-1 bg-[#3c3c3c] px-1.5 py-0.5 text-[13px] text-white outline outline-1 outline-[#007acc]"
      />
    </div>
  );
}

function InlineRenameInput({
  defaultName,
  onSubmit,
  onCancel,
}: {
  defaultName: string;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultName);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    input.select();
  }, [defaultName]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSubmit(value);
    }

    if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <input
      ref={inputRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={() => onSubmit(value)}
      className="min-w-0 flex-1 bg-[#3c3c3c] px-1 py-0 text-[13px] text-white outline outline-1 outline-[#007acc]"
    />
  );
}

const ExplorerNode: ElementType<NodeRendererProps<FileNode>> = ({
  node,
  style,
  dragHandle,
}) => {
  const { openFile } = useOpenFile();
  const { onNodeContextMenu, submitRename } = useExplorerActions();
  const renamingPath = useExplorerStore((state) => state.renamingPath);
  const setRenamingPath = useExplorerStore((state) => state.setRenamingPath);

  const showChevron = node.isInternal;
  const isRenaming = renamingPath === node.data.path;

  const handleClick = () => {
    if (isRenaming) return;

    node.select();
    syncSelectedDirectory(node, useWorkspaceStore.getState().currentPath);

    if (node.isInternal) {
      return;
    }

    openFile({
      fileName: node.data.name,
      path: node.data.path,
    });
  };

  const handleContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onNodeContextMenu(event, node);
  };

  return (
    <div
      style={style}
      ref={dragHandle}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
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

      {isRenaming ? (
        <InlineRenameInput
          defaultName={node.data.name}
          onSubmit={(name) => void submitRename(node.data, name)}
          onCancel={() => setRenamingPath(null)}
        />
      ) : (
        <span className="truncate">{node.data.name}</span>
      )}
    </div>
  );
};

export default function Explorer() {
  const files = useFilesStore((state) => state.files);
  const currentPath = useWorkspaceStore((state) => state.currentPath);
  const selectedDirectory = useExplorerStore((state) => state.selectedDirectory);
  const pendingCreate = useExplorerStore((state) => state.pendingCreate);
  const setPendingCreate = useExplorerStore((state) => state.setPendingCreate);
  const triggerRefresh = useExplorerStore((state) => state.triggerRefresh);
  const { openFile } = useOpenFile();

  const treeRef = useRef<HTMLDivElement>(null);
  const treeApiRef = useRef<TreeApi<FileNode> | null>(null);
  const [treeSize, setTreeSize] = useState({ width: 260, height: 400 });
  const [createError, setCreateError] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<ExplorerContextMenuState | null>(
    null,
  );
  const { buildMenuItems, submitRename } = useExplorerContextActions();

  const workspaceName =
    currentPath.split(/[/\\]/).filter(Boolean).pop() ?? "WORKSPACE";

  const targetDirectory = resolveCreateParentPath(
    selectedDirectory,
    currentPath,
  );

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
  }, [pendingCreate]);

  const handleCreate = async (name: string) => {
    const createType = useExplorerStore.getState().pendingCreate;
    const parentPath = resolveCreateParentPath(
      useExplorerStore.getState().selectedDirectory,
      useWorkspaceStore.getState().currentPath,
    );

    if (!parentPath || !createType) return;

    const trimmed = name.trim();

    if (!trimmed) {
      setCreateError("Name is required");
      return;
    }

    const isFile = createType === "file";
    const result = isFile
      ? await createFile(parentPath, trimmed)
      : await createFolder(parentPath, trimmed);

    if (!result.success) {
      setCreateError(result.error);
      return;
    }

    setCreateError(null);
    setPendingCreate(null);
    triggerRefresh();

    treeApiRef.current?.open(parentPath);

    if (isFile && result.path) {
      await openFile({ fileName: trimmed, path: result.path });
    }
  };

  const handleNodeContextMenu = (
    event: React.MouseEvent,
    node: NodeApi<FileNode>,
  ) => {
    node.select();
    syncSelectedDirectory(node, currentPath);
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      node: node.data,
      isFolder: node.isInternal,
    });
  };

  return (
    <ExplorerActionsContext.Provider
      value={{ onNodeContextMenu: handleNodeContextMenu, submitRename }}
    >
    <div className="flex h-full min-w-0 flex-1 flex-col bg-[#252526] text-[#cccccc]">
      <div className="flex h-8.75 shrink-0 items-center justify-between px-3">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#bbbbbb]">
          Explorer
        </span>

        <div className="flex items-center gap-0.5">
          <ExplorerActionButton
            title="New File"
            onClick={() => {
              setCreateError(null);
              setPendingCreate("file");
            }}
          >
            <FilePlus className="size-4" strokeWidth={1.5} />
          </ExplorerActionButton>

          <ExplorerActionButton
            title="New Folder"
            onClick={() => {
              setCreateError(null);
              setPendingCreate("folder");
            }}
          >
            <FolderPlus className="size-4" strokeWidth={1.5} />
          </ExplorerActionButton>

          <ExplorerActionButton
            title="Refresh Explorer"
            onClick={() => triggerRefresh()}
          >
            <RefreshCw className="size-4" strokeWidth={1.5} />
          </ExplorerActionButton>
        </div>
      </div>

      <div className="border-t border-[#2b2b2b] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#bbbbbb]">
        {workspaceName}
      </div>

      {pendingCreate && (
        <>
          <p className="truncate px-3 py-1 text-[11px] text-[#858585]">
            Create in: {targetDirectory}
          </p>
          <InlineCreateInput
            type={pendingCreate}
            onSubmit={(name) => void handleCreate(name)}
            onCancel={() => {
              setCreateError(null);
              setPendingCreate(null);
            }}
          />
        </>
      )}

      {createError && (
        <p className="px-3 py-1 text-[11px] text-[#f48771]">{createError}</p>
      )}

      {contextMenu && (
        <ExplorerContextMenu
          menu={contextMenu}
          items={buildMenuItems(contextMenu)}
          onClose={() => setContextMenu(null)}
        />
      )}

      <div ref={treeRef} className="min-h-0 flex-1">
        <Tree<FileNode>
          ref={treeApiRef}
          data={files}
          rowHeight={22}
          indent={12}
          openByDefault={false}
          disableDrag={true}
          height={treeSize.height}
          width={treeSize.width}
          paddingTop={4}
          paddingBottom={8}
          onSelect={(nodes) => syncSelectedDirectory(nodes[0], currentPath)}
          onActivate={(node) => syncSelectedDirectory(node, currentPath)}
        >
          {ExplorerNode}
        </Tree>
      </div>
    </div>
    </ExplorerActionsContext.Provider>
  );
}

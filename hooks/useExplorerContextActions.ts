import { useCallback } from "react";
import type { FileNode } from "@/Store/files.store";
import { useExplorerStore } from "@/Store/explorer.store";
import { useTabsStore } from "@/Store/tabs.store";
import { useWorkspaceStore } from "@/Store/workspace.store";
import { useOpenFile } from "@/hooks/useOpenFile";
import { useFileContentStore } from "@/Store/useFileContentStore";
import {
  copyTextToClipboard,
  getParentDirectory,
  getRelativePath,
} from "@/lib/path-utils";
import {
  deleteEntry,
  renameEntry,
  revealInExplorer,
} from "@/hooks/useFsOperations";
import type { ExplorerContextMenuState } from "@/components/actionBar/ExplorerContextMenu";
import type { MenuItem } from "@/components/actionBar/build-explorer-menu";

export function useExplorerContextActions() {
  const currentPath = useWorkspaceStore((state) => state.currentPath);
  const setPendingCreate = useExplorerStore((state) => state.setPendingCreate);
  const setRenamingPath = useExplorerStore((state) => state.setRenamingPath);
  const triggerRefresh = useExplorerStore((state) => state.triggerRefresh);
  const { openFile } = useOpenFile();

  const handleDelete = useCallback(
    async (node: FileNode, isFolder: boolean) => {
      const label = isFolder ? "folder" : "file";
      const confirmed = window.confirm(
        `Are you sure you want to delete the ${label} "${node.name}"?`,
      );

      if (!confirmed) return;

      const result = await deleteEntry(node.path, isFolder);

      if (!result.success) {
        window.alert(result.error);
        return;
      }

      const { tabs, activeTab, removeTab } = useTabsStore.getState();

      for (const tab of tabs) {
        if (
          tab.path === node.path ||
          (isFolder && tab.path.startsWith(`${node.path}\\`)) ||
          (isFolder && tab.path.startsWith(`${node.path}/`))
        ) {
          removeTab(tab.path);
        }
      }

      if (
        activeTab &&
        (activeTab.path === node.path ||
          activeTab.path.startsWith(`${node.path}\\`) ||
          activeTab.path.startsWith(`${node.path}/`))
      ) {
        useTabsStore.getState().setActiveTab(null);
        useFileContentStore.getState().setActiveFile(null);
        useFileContentStore.getState().setContent("");
      }

      triggerRefresh();
    },
    [triggerRefresh],
  );

  const buildMenuItems = useCallback(
    (menu: ExplorerContextMenuState): MenuItem[] => {
      const { node, isFolder } = menu;
      const parentPath = isFolder ? node.path : getParentDirectory(node.path);
      const canReveal = Boolean(window.electronAPI?.revealInExplorer);

      const items: MenuItem[] = [];

      if (!isFolder) {
        items.push({
          type: "item",
          id: "open",
          label: "Open",
          onClick: () => {
            void openFile({ fileName: node.name, path: node.path });
          },
        });
        items.push({ type: "separator", id: "sep-after-open" });
      }

      if (isFolder) {
        items.push({
          type: "item",
          id: "new-file",
          label: "New File",
          onClick: () => {
            useExplorerStore.getState().setSelectedDirectory(node.path);
            setPendingCreate("file");
          },
        });
        items.push({
          type: "item",
          id: "new-folder",
          label: "New Folder",
          onClick: () => {
            useExplorerStore.getState().setSelectedDirectory(node.path);
            setPendingCreate("folder");
          },
        });
        items.push({ type: "separator", id: "sep-after-new" });
      }

      items.push({
        type: "item",
        id: "reveal",
        label: "Reveal in File Explorer",
        shortcut: "Shift+Alt+R",
        disabled: !canReveal,
        onClick: () => {
          void revealInExplorer(node.path).then((result) => {
            if (!result.success) window.alert(result.error);
          });
        },
      });

      items.push({ type: "separator", id: "sep-after-reveal" });

      items.push({
        type: "item",
        id: "copy-path",
        label: "Copy Path",
        shortcut: "Shift+Alt+C",
        onClick: () => {
          void copyTextToClipboard(node.path);
        },
      });

      items.push({
        type: "item",
        id: "copy-relative-path",
        label: "Copy Relative Path",
        shortcut: "Ctrl+K Ctrl+Shift+C",
        onClick: () => {
          void copyTextToClipboard(getRelativePath(currentPath, node.path));
        },
      });

      items.push({ type: "separator", id: "sep-after-copy" });

      items.push({
        type: "item",
        id: "rename",
        label: "Rename...",
        shortcut: "F2",
        onClick: () => {
          useExplorerStore.getState().setSelectedDirectory(parentPath);
          setRenamingPath(node.path);
        },
      });

      items.push({
        type: "item",
        id: "delete",
        label: "Delete",
        shortcut: "Del",
        onClick: () => {
          void handleDelete(node, isFolder);
        },
      });

      return items;
    },
    [
      currentPath,
      handleDelete,
      openFile,
      setPendingCreate,
      setRenamingPath,
    ],
  );

  const submitRename = useCallback(
    async (node: FileNode, newName: string) => {
      const trimmed = newName.trim();

      if (!trimmed || trimmed === node.name) {
        setRenamingPath(null);
        return;
      }

      const result = await renameEntry(node.path, trimmed);

      if (!result.success) {
        window.alert(result.error);
        return;
      }

      const oldPath = node.path;
      const nextPath = result.path ?? oldPath;
      const { tabs, activeTab, removeTab } = useTabsStore.getState();
      const openTab = tabs.find((tab) => tab.path === oldPath);

      if (openTab) {
        removeTab(oldPath);

        if (activeTab?.path === oldPath) {
          await openFile({ fileName: trimmed, path: nextPath });
        }
      }

      setRenamingPath(null);
      triggerRefresh();
    },
    [openFile, setRenamingPath, triggerRefresh],
  );

  return { buildMenuItems, submitRename };
}

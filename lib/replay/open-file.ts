import { useFilesStore } from "@/Store/files.store";
import { useTabsStore } from "@/Store/tabs.store";
import {
  useFileContentStore,
  type EditorPosition,
} from "@/Store/useFileContentStore";

async function fetchFileContent(path: string): Promise<string | null> {
  const res = await fetch("/api/file-content", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path }),
  });

  const data = await res.json();
  return data.success ? String(data.content ?? "") : null;
}

export async function openFileForReplay(
  file: { fileName: string; path: string },
  position?: EditorPosition,
  snapshots?: Record<string, string>,
): Promise<void> {
  const { addTab, setActiveTab } = useTabsStore.getState();
  const { setContent, setActiveFile, setRevealPosition } =
    useFileContentStore.getState();
  const { setChanged } = useFilesStore.getState();

  addTab(file);
  setActiveTab(file);
  setActiveFile(file);
  setRevealPosition(position ?? null);

  const cached = snapshots?.[file.path];
  if (cached !== undefined) {
    setContent(cached);
    setChanged(false);
    return;
  }

  const content = await fetchFileContent(file.path);
  if (content !== null) {
    setContent(content);
    setChanged(false);
    if (snapshots) {
      snapshots[file.path] = content;
    }
  }
}

export async function switchTabForReplay(
  file: { fileName: string; path: string },
  snapshots: Record<string, string>,
): Promise<void> {
  await openFileForReplay(file, undefined, snapshots);
}

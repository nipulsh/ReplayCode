import { useFilesStore } from "@/Store/files.store";
import { useTabsStore } from "@/Store/tabs.store";
import { useFileContentStore } from "@/Store/useFileContentStore";
import type { editor } from "monaco-editor";

export async function saveActiveFile(
  editorInstance?: editor.IStandaloneCodeEditor | null,
) {
  const { activeFile, content } = useFileContentStore.getState();
  const activeTab = useTabsStore.getState().activeTab;
  const file = activeFile ?? activeTab;

  if (!file?.path) {
    return { success: false as const, error: "No file open" };
  }

  const contentToSave = editorInstance?.getValue() ?? content;

  try {
    const res = await fetch("/api/save-file", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: file.path,
        content: contentToSave,
      }),
    });

    const data = (await res.json()) as { success: boolean; message?: string };

    if (data.success) {
      useFilesStore.getState().setChanged(false);
      useFileContentStore.getState().setContent(contentToSave);
    }

    return data;
  } catch {
    return { success: false as const, error: "Failed to save file" };
  }
}

export function useSaveFile() {
  return { saveActiveFile };
}

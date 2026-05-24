import type { FileNode } from "@/Store/files.store";

type ReadDirectoryResult =
  | { success: true; data: FileNode[] }
  | { success: false; error: string };

async function readDirectoryViaApi(
  dirPath: string,
): Promise<ReadDirectoryResult> {
  const response = await fetch("/api/read-directory", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dirPath }),
  });

  return (await response.json()) as ReadDirectoryResult;
}

export async function readDirectory(
  dirPath: string,
): Promise<ReadDirectoryResult> {
  if (window.electronAPI?.readDirectory) {
    try {
      return await window.electronAPI.readDirectory(dirPath);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to read directory";

      if (!message.includes("No handler registered")) {
        return { success: false, error: message };
      }
    }
  }

  return readDirectoryViaApi(dirPath);
}

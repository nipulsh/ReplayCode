type FsOperationResult =
  | { success: true; path?: string }
  | { success: false; error: string };

async function invokeApi(
  endpoint: string,
  body: Record<string, unknown>,
): Promise<FsOperationResult> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as FsOperationResult & {
    error?: string;
    message?: string;
  };

  if (!response.ok) {
    return {
      success: false,
      error: data.error ?? data.message ?? "Request failed",
    };
  }

  return data;
}

export async function deleteEntry(
  targetPath: string,
  isFolder: boolean,
): Promise<FsOperationResult> {
  if (window.electronAPI?.deleteEntry) {
    try {
      return await window.electronAPI.deleteEntry(targetPath, isFolder);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete";

      if (!message.includes("No handler registered")) {
        return { success: false, error: message };
      }
    }
  }

  return invokeApi("/api/delete-entry", { targetPath, isFolder });
}

export async function renameEntry(
  targetPath: string,
  newName: string,
): Promise<FsOperationResult> {
  if (window.electronAPI?.renameEntry) {
    try {
      return await window.electronAPI.renameEntry(targetPath, newName);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to rename";

      if (!message.includes("No handler registered")) {
        return { success: false, error: message };
      }
    }
  }

  return invokeApi("/api/rename-entry", { targetPath, newName });
}

export async function revealInExplorer(
  targetPath: string,
): Promise<FsOperationResult> {
  if (window.electronAPI?.revealInExplorer) {
    try {
      return await window.electronAPI.revealInExplorer(targetPath);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to reveal in explorer";

      if (!message.includes("No handler registered")) {
        return { success: false, error: message };
      }
    }
  }

  return {
    success: false,
    error: "Reveal in File Explorer is only available in the desktop app",
  };
}

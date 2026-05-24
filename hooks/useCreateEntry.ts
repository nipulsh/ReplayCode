type CreateEntryResult =
  | { success: true; path: string }
  | { success: false; error: string };

async function createViaApi(
  endpoint: string,
  parentPath: string,
  name: string,
): Promise<CreateEntryResult> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ parentPath, name }),
  });

  const data = (await response.json()) as CreateEntryResult & {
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

export async function createFile(
  parentPath: string,
  name: string,
): Promise<CreateEntryResult> {
  if (window.electronAPI?.createFile) {
    try {
      return await window.electronAPI.createFile(parentPath, name);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create file";

      if (!message.includes("No handler registered")) {
        return { success: false, error: message };
      }
    }
  }

  return createViaApi("/api/create-file", parentPath, name);
}

export async function createFolder(
  parentPath: string,
  name: string,
): Promise<CreateEntryResult> {
  if (window.electronAPI?.createFolder) {
    try {
      return await window.electronAPI.createFolder(parentPath, name);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create folder";

      if (!message.includes("No handler registered")) {
        return { success: false, error: message };
      }
    }
  }

  return createViaApi("/api/create-folder", parentPath, name);
}

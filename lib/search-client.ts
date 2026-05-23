import type { SearchInWorkspaceResult, SearchOptions } from "@/types/search";

export async function searchInWorkspace(
  rootPath: string,
  options: SearchOptions,
): Promise<SearchInWorkspaceResult> {
  if (window.electronAPI?.searchInWorkspace) {
    try {
      return await window.electronAPI.searchInWorkspace(rootPath, options);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Search failed in Electron";

      if (!message.includes("No handler registered")) {
        return { success: false, error: message };
      }
    }
  }

  const response = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rootPath, options }),
  });

  if (!response.ok) {
    return { success: false, error: "Search request failed" };
  }

  return (await response.json()) as SearchInWorkspaceResult;
}

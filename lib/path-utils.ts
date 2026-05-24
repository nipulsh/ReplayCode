export function getParentDirectory(filePath: string): string {
  const normalized = filePath.replace(/[/\\]+$/, "");
  const index = Math.max(
    normalized.lastIndexOf("/"),
    normalized.lastIndexOf("\\"),
  );

  if (index <= 0) return normalized;

  return normalized.slice(0, index);
}

export function resolveCreateParentPath(
  selectedDirectory: string | null,
  workspacePath: string,
): string {
  const candidate = selectedDirectory?.trim() || workspacePath.trim();

  return candidate;
}

export function getRelativePath(workspacePath: string, targetPath: string): string {
  const workspace = workspacePath.replace(/\\/g, "/").replace(/\/+$/, "");
  const target = targetPath.replace(/\\/g, "/");
  const prefix = `${workspace}/`;

  if (target.toLowerCase().startsWith(prefix.toLowerCase())) {
    return target.slice(prefix.length);
  }

  return target;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

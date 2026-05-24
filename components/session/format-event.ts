import type { EditorEvent } from "@/Store/session.store";

const EVENT_LABELS: Record<string, string> = {
  "code-change": "Code edited",
  "cursor-move": "Cursor moved",
  "open-file": "File opened",
  "close-tab": "Tab closed",
  "switch-tab": "Tab switched",
  "terminal-input": "Terminal input",
  "terminal-output": "Terminal output",
};

export function getEventLabel(type: string): string {
  return EVENT_LABELS[type] ?? type;
}

export function formatEventTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatEventDetail(event: EditorEvent): string {
  const data = event.data as Record<string, unknown> | undefined;

  switch (event.type) {
    case "open-file":
    case "close-tab":
    case "switch-tab":
      return String(data?.fileName ?? data?.path ?? "Unknown file");
    case "cursor-move":
      return `Line ${String(data?.line ?? "?")}, column ${String(data?.column ?? "?")}`;
    case "code-change": {
      const changes = data?.changes as Array<{ text?: string }> | undefined;
      const count = changes?.length ?? 0;
      return count === 1 ? "1 edit" : `${count} edits`;
    }
    case "terminal-input":
      return JSON.stringify(data?.input ?? "");
    case "terminal-output": {
      const output = String(data?.output ?? "");
      return output.length > 120 ? `${output.slice(0, 120)}…` : output;
    }
    default:
      return data ? JSON.stringify(data) : "";
  }
}

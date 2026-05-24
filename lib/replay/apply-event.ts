import type { editor } from "monaco-editor";
import type { EditorEvent } from "@/Store/session.store";

interface MonacoContentChange {
  range: {
    startLineNumber: number;
    startColumn: number;
    endLineNumber: number;
    endColumn: number;
  };
  text: string;
}

export interface ReplayContext {
  editor: editor.IStandaloneCodeEditor | null;
  openFile: (file: {
    fileName: string;
    path: string;
  }) => Promise<void>;
  switchTab: (file: { fileName: string; path: string }) => Promise<void>;
  removeTab: (path: string) => void;
  setRevealPosition: (position: { line: number; column: number } | null) => void;
  terminalWrite: (data: string) => void;
  saveEditorSnapshot: () => void;
}

export async function applyReplayEvent(
  event: EditorEvent,
  ctx: ReplayContext,
): Promise<void> {
  const data = event.data as Record<string, unknown> | undefined;

  switch (event.type) {
    case "open-file": {
      const path = String(data?.path ?? "");
      const fileName = String(data?.fileName ?? "");
      if (!path) {
        return;
      }
      await ctx.openFile({ path, fileName });
      return;
    }

    case "switch-tab": {
      const path = String(data?.path ?? "");
      const fileName = String(data?.fileName ?? "");
      if (!path) {
        return;
      }
      ctx.saveEditorSnapshot();
      await ctx.switchTab({ path, fileName });
      return;
    }

    case "close-tab": {
      const path = String(data?.path ?? "");
      if (path) {
        ctx.removeTab(path);
      }
      return;
    }

    case "cursor-move": {
      const line = Number(data?.line);
      const column = Number(data?.column);
      if (!Number.isFinite(line) || !Number.isFinite(column)) {
        return;
      }
      ctx.setRevealPosition({ line, column });
      return;
    }

    case "code-change": {
      const changes = data?.changes as MonacoContentChange[] | undefined;
      const model = ctx.editor?.getModel();
      if (!model || !changes?.length) {
        return;
      }
      ctx.editor?.executeEdits(
        "replay",
        changes.map((change) => ({
          range: change.range,
          text: change.text,
          forceMoveMarkers: true,
        })),
      );
      ctx.saveEditorSnapshot();
      return;
    }

    case "terminal-output": {
      ctx.terminalWrite(String(data?.output ?? ""));
      return;
    }

    case "terminal-input": {
      ctx.terminalWrite(String(data?.input ?? ""));
      return;
    }

    default:
      return;
  }
}

"use client";

import Editor, { type OnMount } from "@monaco-editor/react";
import { useCallback, useEffect, useRef } from "react";

import { useFileContentStore } from "@/Store/useFileContentStore";
import type { editor } from "monaco-editor";
import { useFilesStore } from "@/Store/files.store";
import { saveActiveFile } from "@/hooks/useSaveFile";
import { roboto } from "@/lib/fonts";
import { useRecorder } from "@/hooks/useRecord";
import { useReplayStore } from "@/Store/replay.store";

export default function CodeEditor() {
  const { content, setContent, revealPosition, setRevealPosition } =
    useFileContentStore();

  const { setChanged } = useFilesStore();

  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const { recording, addEvent } = useRecorder();
  const setReplayEditor = useReplayStore((state) => state.setEditor);
  const replayActive = useReplayStore((state) => state.active);
  const applyingEvent = useReplayStore((state) => state.applyingEvent);

  // FIX FOR STALE CLOSURE
  const recordingRef = useRef(recording);

  useEffect(() => {
    recordingRef.current = recording;
  }, [recording]);

  const handleSave = useCallback(async () => {
    await saveActiveFile(editorRef.current);
  }, []);

  const handleMount: OnMount = (editorInstance, monaco) => {
    editorRef.current = editorInstance;
    setReplayEditor(editorInstance);

    // CURSOR MOVEMENT
    editorInstance.onDidChangeCursorPosition((e) => {
      setRevealPosition({
        line: e.position.lineNumber,
        column: e.position.column,
      });

      if (recordingRef.current) {
        addEvent({
          type: "cursor-move",

          timestamp: Date.now(),

          data: {
            line: e.position.lineNumber,
            column: e.position.column,
          },
        });
      }
    });

    // CODE CHANGES
    editorInstance.onDidChangeModelContent((event) => {
      if (recordingRef.current) {
        addEvent({
          type: "code-change",

          timestamp: Date.now(),

          data: {
            changes: event.changes,
          },
        });
      }
    });

    // SAVE SHORTCUT
    editorInstance.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,

      () => {
        void handleSave();
      },
    );
  };

  useEffect(() => {
    return () => {
      setReplayEditor(null);
    };
  }, [setReplayEditor]);

  useEffect(() => {
    if (!revealPosition || !editorRef.current) {
      return;
    }

    const { line, column } = revealPosition;

    editorRef.current.setPosition({
      lineNumber: line,
      column,
    });

    editorRef.current.revealLineInCenter(line);

    editorRef.current.focus();
  }, [content, revealPosition]);

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        theme="vs-dark"
        defaultLanguage="typescript"
        value={content}
        onMount={handleMount}
        onChange={(value) => {
          setContent(value || "");
          if (replayActive || applyingEvent) {
            return;
          }
          setChanged(true);
        }}
        options={{
          fontFamily: roboto.style.fontFamily,

          fontSize: 14,

          minimap: {
            enabled: false,
          },

          automaticLayout: true,

          scrollBeyondLastLine: false,

          wordWrap: "on",

          smoothScrolling: true,

          cursorBlinking: "smooth",

          padding: {
            top: 12,
          },
        }}
      />
    </div>
  );
}

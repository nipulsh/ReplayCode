"use client";

import Editor, { type OnMount } from "@monaco-editor/react";
import { useEffect, useRef } from "react";
import { useFileContentStore } from "@/Store/useFileContentStore";
import type { editor } from "monaco-editor";
import { useFilesStore } from "@/Store/files.store";

export default function CodeEditor() {
  const { content, setContent, revealPosition, setRevealPosition, activeFile } =
    useFileContentStore();
  const { setChanged } = useFilesStore();
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const handleMount: OnMount = async (editorInstance, monaco) => {
    editorRef.current = editorInstance;

    // Track Cursor Position
    editorInstance.onDidChangeCursorPosition((e) => {
      setRevealPosition({
        line: e.position.lineNumber,
        column: e.position.column,
      });
    });

    // Ctrl + S Save File
    editorInstance.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
      async () => {
        if (!activeFile) return;

        try {
          const res = await fetch("/api/save-file", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              path: activeFile.path,
              content,
            }),
          });

          const data = await res.json();

          if (data.success) {
            console.log("File Saved");
          }
        } catch (error) {
          console.error("Failed to save file", error);
        }
      },
    );
  };

  useEffect(() => {
    if (!revealPosition || !editorRef.current) return;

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
          setChanged(true);
        }}
        options={{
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

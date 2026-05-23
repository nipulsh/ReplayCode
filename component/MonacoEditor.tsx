"use client";

import Editor from "@monaco-editor/react";
import { useFileContentStore } from "@/Store/useFileContentStore";

export default function CodeEditor() {
  const content = useFileContentStore((state) => state.content);

  return (
    <Editor
      height="100%"
      theme="vs-dark"
      defaultLanguage="typescript"
      value={content}
      options={{
        fontSize: 14,
        minimap: {
          enabled: false,
        },
      }}
    />
  );
}

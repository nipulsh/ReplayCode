// hooks/useOpenFile.ts

import { useTabsStore } from "@/Store/tabs.store";
import { useFileContentStore } from "@/Store/useFileContentStore";

export function useOpenFile() {
  const addTab = useTabsStore((state) => state.addTab);
  const setContent = useFileContentStore((state) => state.setContent);

  const openFile = async (file: { fileName: string; path: string }) => {
    addTab(file);

    const res = await fetch("/api/file-content", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        path: file.path,
      }),
    });

    const data = await res.json();

    setContent(data.content);
  };

  return { openFile };
}

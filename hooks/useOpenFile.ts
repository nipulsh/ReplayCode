import { useTabsStore } from "@/Store/tabs.store";
import {
  useFileContentStore,
  type EditorPosition,
} from "@/Store/useFileContentStore";

export function useOpenFile() {
  const addTab = useTabsStore((state) => state.addTab);
  const setActiveTab = useTabsStore((state) => state.setActiveTab);
  const setContent = useFileContentStore((state) => state.setContent);
  const setRevealPosition = useFileContentStore(
    (state) => state.setRevealPosition,
  );

  const openFile = async (
    file: { fileName: string; path: string },
    position?: EditorPosition,
  ) => {
    addTab(file);
    setActiveTab(file);
    setRevealPosition(position ?? null);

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

    if (data.success) {
      setContent(data.content);
    }
  };

  return { openFile };
}

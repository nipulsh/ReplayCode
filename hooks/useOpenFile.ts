import type { EditorPosition } from "@/Store/useFileContentStore";
import { useRecorder } from "@/hooks/useRecord";
import { openFileForReplay } from "@/lib/replay/open-file";

export function useOpenFile() {
  const { recording, addEvent } = useRecorder();

  const openFile = async (
    file: { fileName: string; path: string },
    position?: EditorPosition,
  ) => {
    if (recording) {
      addEvent({
        type: "open-file",
        timestamp: Date.now(),
        data: {
          path: file.path,
          fileName: file.fileName,
        },
      });
    }

    await openFileForReplay(file, position);
  };

  return { openFile };
}

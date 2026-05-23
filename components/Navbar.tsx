import { useTabsStore } from "../Store/tabs.store";
import { TreeIcon } from "./actionBar/explorer-icons";
import { Input } from "@/components/ui/input";
import { useWorkspaceStore } from "../Store/workspace.store";
import { useState } from "react";
import { useOpenFile } from "../hooks/useOpenFile";
import { useFileContentStore } from "../Store/useFileContentStore";
import { useFilesStore } from "../Store/files.store";

const Navbar = () => {
  const { tabs, removeTab, activeTab, setActiveTab } = useTabsStore();
  const { setActiveFile } = useFileContentStore();
  const { currentPath, setCurrentPath } = useWorkspaceStore();
  const [value, setValue] = useState(currentPath);
  const { openFile } = useOpenFile();
  const { changed } = useFilesStore();

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };
  const handleSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      setCurrentPath(value);
    }
  };

  async function handleTabChange(tab: any) {
    setActiveTab(tab);
    setActiveFile(tab);
    await openFile(tab);
  }

  return (
    <div className="flex justify-between bg-[#1e1e1e]">
      <div className="flex h-9 items-center overflow-x-auto bg-[#181818]">
        {tabs.map((tab) => {
          const isActive = tab.path === activeTab?.path;

          return (
            <div
              onClick={() => handleTabChange(tab)}
              key={tab.path}
              className={`group cursor-pointer flex h-full min-w-35 max-w-55 items-center gap-2 border-r border-[#2d2d2d] bg-[#1e1e1e] px-3 text-[13px] text-[#cccccc] hover:bg-[#252526] ${
                isActive ? "bg-[#252526]" : ""
              }`}
            >
              {/* File Icon */}
              <span className="shrink-0">
                <TreeIcon isFolder={false} isOpen={false} name={tab.fileName} />
              </span>

              {/* File Name */}
              <span className="truncate flex-1">{tab.fileName}</span>

              {/* Changed Dot / Close */}
              {changed && isActive ? (
                <div className="size-2 rounded-full bg-white" />
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();

                    // Prevent closing unsaved file
                    if (changed && isActive) return;

                    removeTab(tab.path);
                  }}
                  className="flex size-5 shrink-0 items-center justify-center rounded-sm text-[#c5c5c5] opacity-0 transition-all hover:bg-[#3c3c3c] hover:text-white group-hover:opacity-100"
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className=" bg-[#1e1e1e] text-white border border-[#2d2d2d]">
        <Input
          placeholder="enter the directory"
          value={value}
          onChange={handleValueChange}
          onKeyDown={handleSubmit}
        />
      </div>
    </div>
  );
};

export default Navbar;

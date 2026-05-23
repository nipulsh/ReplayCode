import {
  File,
  FileCode2,
  FileImage,
  FileJson2,
  FileText,
  FileType2,
  Folder,
  FolderOpen,
  Settings,
} from "lucide-react";

const ICON_CLASS = "mr-1.5 size-4 shrink-0";
const ICON_STROKE = 1.5;

const FILE_COLOR_MAP: Record<string, string> = {
  ts: "#519aba",
  tsx: "#519aba",
  js: "#f0db4f",
  jsx: "#f0db4f",
  mjs: "#f0db4f",
  cjs: "#f0db4f",
  json: "#cbcb41",
  css: "#42a5f5",
  scss: "#ee5a9b",
  md: "#519aba",
  html: "#e44d26",
  py: "#4b8bbe",
};

function getExtension(name: string): string {
  return name.includes(".") ? (name.split(".").pop()?.toLowerCase() ?? "") : "";
}

export function getFileIconColor(name: string): string {
  const ext = getExtension(name);
  if (!ext) return "#c5c5c5";
  return FILE_COLOR_MAP[ext] ?? "#c5c5c5";
}

type TreeIconProps = {
  isFolder: boolean;
  isOpen: boolean;
  name: string;
};

export function TreeIcon({ isFolder, isOpen, name }: TreeIconProps) {
  if (isFolder) {
    const color = "#c5c5c5";
    if (isOpen) {
      return (
        <FolderOpen
          className={ICON_CLASS}
          style={{ color }}
          strokeWidth={ICON_STROKE}
        />
      );
    }
    return (
      <Folder
        className={ICON_CLASS}
        style={{ color }}
        strokeWidth={ICON_STROKE}
      />
    );
  }

  const color = getFileIconColor(name);
  const ext = getExtension(name);
  const props = {
    className: ICON_CLASS,
    style: { color },
    strokeWidth: ICON_STROKE,
  };

  switch (ext) {
    case "ts":
    case "tsx":
    case "js":
    case "jsx":
    case "mjs":
    case "cjs":
      return <FileCode2 {...props} />;
    case "json":
      return <FileJson2 {...props} />;
    case "css":
    case "scss":
      return <FileType2 {...props} />;
    case "md":
    case "mdx":
    case "txt":
      return <FileText {...props} />;
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "svg":
    case "webp":
      return <FileImage {...props} />;
    case "yml":
    case "yaml":
      return <Settings {...props} />;
    default:
      return <File {...props} />;
  }
}

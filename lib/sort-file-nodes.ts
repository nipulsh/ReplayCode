import type { FileNode } from "@/Store/files.store";

function isFolderNode(node: FileNode): boolean {
  return node.isFolder || Array.isArray(node.children);
}

export function sortFileNodes(nodes: FileNode[]): FileNode[] {
  return [...nodes]
    .sort((a, b) => {
      const aIsFolder = isFolderNode(a);
      const bIsFolder = isFolderNode(b);

      if (aIsFolder !== bIsFolder) {
        return aIsFolder ? -1 : 1;
      }

      return a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
        numeric: true,
      });
    })
    .map((node) =>
      node.children ? { ...node, children: sortFileNodes(node.children) } : node,
    );
}

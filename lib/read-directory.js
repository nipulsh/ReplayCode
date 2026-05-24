const fs = require("fs/promises");
const path = require("path");

function sortFileNodes(nodes) {
  return [...nodes]
    .sort((a, b) => {
      const aIsFolder = a.isFolder || Array.isArray(a.children);
      const bIsFolder = b.isFolder || Array.isArray(b.children);
      if (aIsFolder !== bIsFolder) return aIsFolder ? -1 : 1;
      return a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
        numeric: true,
      });
    })
    .map((node) =>
      node.children
        ? { ...node, children: sortFileNodes(node.children) }
        : node,
    );
}

async function readDirectory(dirPath) {
  const resolvedPath = path.resolve(dirPath);
  const entries = await fs.readdir(resolvedPath, {
    withFileTypes: true,
  });

  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(resolvedPath, entry.name);

      if (entry.isDirectory()) {
        return {
          id: fullPath,
          name: entry.name,
          path: fullPath,
          isFolder: true,
          children: await readDirectory(fullPath),
        };
      }

      return {
        id: fullPath,
        name: entry.name,
        path: fullPath,
        isFolder: false,
      };
    }),
  );

  return sortFileNodes(files);
}

module.exports = { readDirectory };

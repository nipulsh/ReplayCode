const fs = require("fs/promises");
const path = require("path");

async function resolveParentDirectory(parentPath) {
  const resolvedParent = path.resolve(parentPath);
  const stat = await fs.stat(resolvedParent);

  if (!stat.isDirectory()) {
    throw new Error("Parent path is not a directory");
  }

  return resolvedParent;
}

async function createFile(parentPath, name) {
  try {
    const trimmed = name?.trim();

    if (!trimmed) {
      return { success: false, error: "Name is required" };
    }

    if (trimmed.includes("/") || trimmed.includes("\\")) {
      return { success: false, error: "Name cannot contain path separators" };
    }

    const resolvedParent = await resolveParentDirectory(parentPath);
    const filePath = path.join(resolvedParent, trimmed);

    await fs.writeFile(filePath, "", { flag: "wx" });

    return { success: true, path: filePath };
  } catch (error) {
    if (error.code === "EEXIST") {
      return { success: false, error: "File already exists" };
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create file",
    };
  }
}

async function createFolder(parentPath, name) {
  try {
    const trimmed = name?.trim();

    if (!trimmed) {
      return { success: false, error: "Name is required" };
    }

    if (trimmed.includes("/") || trimmed.includes("\\")) {
      return { success: false, error: "Name cannot contain path separators" };
    }

    const resolvedParent = await resolveParentDirectory(parentPath);
    const folderPath = path.join(resolvedParent, trimmed);

    await fs.mkdir(folderPath);

    return { success: true, path: folderPath };
  } catch (error) {
    if (error.code === "EEXIST") {
      return { success: false, error: "Folder already exists" };
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create folder",
    };
  }
}

module.exports = { createFile, createFolder };

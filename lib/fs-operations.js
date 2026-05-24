const fs = require("fs/promises");
const path = require("path");

async function deleteEntry(targetPath, isFolder) {
  try {
    const resolved = path.resolve(targetPath);

    if (isFolder) {
      await fs.rm(resolved, { recursive: true, force: true });
    } else {
      await fs.unlink(resolved);
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete",
    };
  }
}

async function renameEntry(targetPath, newName) {
  try {
    const trimmed = newName?.trim();

    if (!trimmed) {
      return { success: false, error: "Name is required" };
    }

    if (trimmed.includes("/") || trimmed.includes("\\")) {
      return { success: false, error: "Name cannot contain path separators" };
    }

    const resolved = path.resolve(targetPath);
    const nextPath = path.join(path.dirname(resolved), trimmed);

    if (resolved === nextPath) {
      return { success: true, path: resolved };
    }

    await fs.rename(resolved, nextPath);

    return { success: true, path: nextPath };
  } catch (error) {
    if (error.code === "EEXIST") {
      return { success: false, error: "Name already exists" };
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to rename",
    };
  }
}

module.exports = { deleteEntry, renameEntry };

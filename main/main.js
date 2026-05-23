const { app, BrowserWindow, ipcMain } = require("electron");
const serve = require("electron-serve");
const path = require("path");
const fs = require("fs/promises");
const { searchInWorkspace } = require("../lib/search-workspace.js");

const appServe = app.isPackaged
  ? serve({
      directory: path.join(__dirname, "../out"),
    })
  : null;

let win;

const createWindow = () => {
  win = new BrowserWindow({
    width: 1400,
    height: 900,

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (app.isPackaged) {
    appServe(win).then(() => {
      win.loadURL("app://-");
    });
  } else {
    win.loadURL("http://localhost:3000");

    win.webContents.openDevTools();

    win.webContents.on("did-fail-load", () => {
      win.webContents.reloadIgnoringCache();
    });
  }
};

let ipcHandlersRegistered = false;

function registerIpcHandlers() {
  if (ipcHandlersRegistered) return;

  ipcHandlersRegistered = true;

  ipcMain.handle("read-directory", async (_, dirPath) => {
    try {
      const data = await readDirectory(dirPath);

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  });

  ipcMain.handle("search-in-workspace", async (_, rootPath, options) => {
    try {
      return await searchInWorkspace(rootPath, options);
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  });
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// ==========================
// READ DIRECTORY
// ==========================

async function readDirectory(dirPath) {
  const entries = await fs.readdir(dirPath, {
    withFileTypes: true,
  });

  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dirPath, entry.name);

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

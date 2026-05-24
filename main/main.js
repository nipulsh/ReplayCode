const { app, BrowserWindow, ipcMain, shell } = require("electron");
const serve = require("electron-serve");
const path = require("path");
const { searchInWorkspace } = require("../lib/search-workspace.js");
const { createFile, createFolder } = require("../lib/create-entry.js");
const { readDirectory } = require("../lib/read-directory.js");
const { deleteEntry, renameEntry } = require("../lib/fs-operations.js");
const {
  listSessions,
  getSession,
  saveSession,
  appendSessionEvent,
  clearSessionData,
} = require("../lib/session-storage.js");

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

  ipcMain.handle("create-file", async (_, parentPath, name) =>
    createFile(parentPath, name),
  );

  ipcMain.handle("create-folder", async (_, parentPath, name) =>
    createFolder(parentPath, name),
  );

  ipcMain.handle("delete-entry", async (_, targetPath, isFolder) =>
    deleteEntry(targetPath, isFolder),
  );

  ipcMain.handle("rename-entry", async (_, targetPath, newName) =>
    renameEntry(targetPath, newName),
  );

  ipcMain.handle("reveal-in-explorer", async (_, targetPath) => {
    try {
      shell.showItemInFolder(path.resolve(targetPath));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  });

  ipcMain.handle("sessions-list", async () => {
    try {
      const sessions = await listSessions();
      return { success: true, sessions };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle("sessions-get", async (_, sessionId) => {
    try {
      const session = await getSession(sessionId);
      if (!session) {
        return { success: false, error: "Session not found" };
      }
      return { success: true, session };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle("sessions-save", async (_, session) => {
    try {
      const saved = await saveSession(session);
      return { success: true, session: saved };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle("sessions-append-event", async (_, sessionId, event) => {
    try {
      const session = await appendSessionEvent(sessionId, event);
      return { success: true, session };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle("sessions-clear", async (_, sessionId) => {
    try {
      await clearSessionData(sessionId);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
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


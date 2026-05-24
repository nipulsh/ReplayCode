const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // EXISTING
  on: (channel, callback) => {
    ipcRenderer.on(channel, callback);
  },

  send: (channel, args) => {
    ipcRenderer.send(channel, args);
  },

  readDirectory: (dirPath) => ipcRenderer.invoke("read-directory", dirPath),

  searchInWorkspace: (rootPath, options) =>
    ipcRenderer.invoke("search-in-workspace", rootPath, options),

  createFile: (parentPath, name) =>
    ipcRenderer.invoke("create-file", parentPath, name),

  createFolder: (parentPath, name) =>
    ipcRenderer.invoke("create-folder", parentPath, name),

  deleteEntry: (targetPath, isFolder) =>
    ipcRenderer.invoke("delete-entry", targetPath, isFolder),

  renameEntry: (targetPath, newName) =>
    ipcRenderer.invoke("rename-entry", targetPath, newName),

  revealInExplorer: (targetPath) =>
    ipcRenderer.invoke("reveal-in-explorer", targetPath),

  listSessions: () => ipcRenderer.invoke("sessions-list"),

  getSession: (sessionId) => ipcRenderer.invoke("sessions-get", sessionId),

  saveSession: (session) => ipcRenderer.invoke("sessions-save", session),

  appendSessionEvent: (sessionId, event) =>
    ipcRenderer.invoke("sessions-append-event", sessionId, event),

  clearSessionData: (sessionId) =>
    ipcRenderer.invoke("sessions-clear", sessionId),
});

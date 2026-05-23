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
});

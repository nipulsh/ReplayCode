const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // EXISTING
  on: (channel, callback) => {
    ipcRenderer.on(channel, callback);
  },

  send: (channel, args) => {
    ipcRenderer.send(channel, args);
  },

  // NEW
  readDirectory: (dirPath) => ipcRenderer.invoke("read-directory", dirPath),
});

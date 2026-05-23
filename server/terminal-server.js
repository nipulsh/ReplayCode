const os = require("os");
const pty = require("node-pty");
const WebSocket = require("ws");

const shell = os.platform() === "win32" ? "powershell.exe" : "bash";

const wss = new WebSocket.Server({ port: 8080 });

wss.on("connection", (ws) => {
  const ptyProcess = pty.spawn(shell, [], {
    name: "xterm-256color",
    cols: 120,
    rows: 30,
    cwd: process.cwd(),
    env: process.env,
  });

  // Terminal output
  ptyProcess.onData((data) => {
    ws.send(data);
  });

  // Terminal input
  ws.on("message", (message) => {
    ptyProcess.write(message.toString());
  });

  // Cleanup
  ws.on("close", () => {
    ptyProcess.kill();
  });
});

console.log("Terminal server running on ws://localhost:8080");

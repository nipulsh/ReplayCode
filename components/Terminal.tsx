"use client";

import { useEffect, useRef } from "react";

import "xterm/css/xterm.css";

const Terminal = () => {
  const terminalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let term: any;
    let socket: WebSocket;

    const initTerminal = async () => {
      const { Terminal } = await import("xterm");
      const { FitAddon } = await import("@xterm/addon-fit");

      term = new Terminal({
        cursorBlink: true,
        fontSize: 14,
        fontFamily: "Consolas, monospace",
        theme: {
          background: "#181818",
          foreground: "#d4d4d4",
          cursor: "#ffffff",
          black: "#000000",
          red: "#cd3131",
          green: "#0dbc79",
          yellow: "#e5e510",
          blue: "#2472c8",
          magenta: "#bc3fbc",
          cyan: "#11a8cd",
          white: "#e5e5e5",
          brightBlack: "#666666",
          brightRed: "#f14c4c",
          brightGreen: "#23d18b",
          brightYellow: "#f5f543",
          brightBlue: "#3b8eea",
          brightMagenta: "#d670d6",
          brightCyan: "#29b8db",
          brightWhite: "#ffffff",
        },
      });

      const fitAddon = new FitAddon();

      term.loadAddon(fitAddon);

      if (terminalRef.current) {
        term.open(terminalRef.current);

        requestAnimationFrame(() => {
          fitAddon.fit();
        });
      }

      socket = new WebSocket("ws://localhost:8080");

      socket.onmessage = (event) => {
        term.write(event.data);
      };

      term.onData((data: string) => {
        socket.send(data);
      });
    };

    initTerminal();

    return () => {
      term?.dispose();
      socket?.close();
    };
  }, []);

  return (
    <div className="w-full h-full overflow-hidden">
      <div ref={terminalRef} className="w-full h-full" />
    </div>
  );
};

export default Terminal;

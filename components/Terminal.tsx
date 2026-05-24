"use client";

import { useEffect, useRef } from "react";
import { useRecorder } from "@/hooks/useRecord";
import { useReplayStore } from "@/Store/replay.store";

import "xterm/css/xterm.css";

const Terminal = () => {
  const { recording, addEvent } = useRecorder();
  const setReplayTerminal = useReplayStore((state) => state.setTerminal);
  const replayActive = useReplayStore((state) => state.active);
  const terminalRef = useRef<HTMLDivElement | null>(null);
  const termRef = useRef<import("xterm").Terminal | null>(null);
  const recordingRef = useRef(recording);
  const replayActiveRef = useRef(replayActive);

  useEffect(() => {
    recordingRef.current = recording;
  }, [recording]);

  useEffect(() => {
    replayActiveRef.current = replayActive;
  }, [replayActive]);

  useEffect(() => {
    let disposed = false;

    const initTerminal = async () => {
      const { Terminal } = await import("xterm");
      const { FitAddon } = await import("@xterm/addon-fit");

      if (disposed || !terminalRef.current) {
        return;
      }

      const term = new Terminal({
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
      term.open(terminalRef.current);
      termRef.current = term;

      requestAnimationFrame(() => {
        fitAddon.fit();
      });

      setReplayTerminal({
        write: (data: string) => term.write(data),
        clear: () => term.clear(),
      });
    };

    void initTerminal();

    return () => {
      disposed = true;
      setReplayTerminal(null);
      termRef.current?.dispose();
      termRef.current = null;
    };
  }, [setReplayTerminal]);

  useEffect(() => {
    const term = termRef.current;
    if (!term || replayActive) {
      return;
    }

    let socket: WebSocket;

    try {
      socket = new WebSocket("ws://localhost:8080");
    } catch {
      return;
    }

    socket.onmessage = (event) => {
      if (recordingRef.current) {
        addEvent({
          type: "terminal-output",
          timestamp: Date.now(),
          data: {
            output: event.data,
          },
        });
      }

      if (!replayActiveRef.current) {
        term.write(event.data);
      }
    };

    const onData = term.onData((data: string) => {
      if (recordingRef.current) {
        addEvent({
          type: "terminal-input",
          timestamp: Date.now(),
          data: {
            input: data,
          },
        });
      }

      if (!replayActiveRef.current && socket.readyState === WebSocket.OPEN) {
        socket.send(data);
      }
    });

    return () => {
      onData.dispose();
      socket.close();
    };
  }, [replayActive, addEvent]);

  return (
    <div className="w-full h-full overflow-hidden">
      <div ref={terminalRef} className="w-full h-full" />
    </div>
  );
};

export default Terminal;

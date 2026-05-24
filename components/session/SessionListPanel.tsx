"use client";

import { Circle, History } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSessionStore } from "@/Store/session.store";
import { formatDurationMs, formatTimeAgo } from "@/lib/format-time";

function SessionListPanel() {
  const router = useRouter();
  const { sessions, recording, currentSession, selectedSessionId } =
    useSessionStore();

  if (sessions.length === 0 && !recording) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
        <History size={28} className="text-[#858585]" />
        <p className="text-sm text-[#858585]">No sessions yet</p>
        <p className="text-xs text-[#6e6e6e]">
          Press record in the navbar to start capturing changes.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-1 px-2 py-2">
      {recording && currentSession && (
        <li className="rounded-md border border-[#1f6feb]/40 bg-[#1f6feb]/10 px-3 py-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[#58a6ff]">
            <Circle size={8} className="fill-[#f85149] text-[#f85149]" />
            Recording now
          </div>
          <p className="mt-1 text-[11px] text-[#858585]">
            {currentSession.events.length}{" "}
            {currentSession.events.length === 1 ? "change" : "changes"} captured
          </p>
        </li>
      )}

      {sessions.map((session, index) => {
        const isActive = selectedSessionId === session.id;

        return (
          <li key={session.id}>
            <button
              type="button"
              onClick={() => router.push(`/?sessionId=${session.id}`)}
              className={`w-full rounded-md border px-3 py-2 text-left transition-colors ${
                isActive
                  ? "border-[#1f6feb] bg-[#1f6feb]/15"
                  : "border-transparent hover:border-[#2d2d2d] hover:bg-[#2a2d2e]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-white">
                  Session {sessions.length - index}
                </span>
                <span className="text-[11px] text-[#858585]">
                  {formatTimeAgo(session.startedAt)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#858585]">
                {session.eventCount}{" "}
                {session.eventCount === 1 ? "change" : "changes"} ·{" "}
                {formatDurationMs(session.startedAt, session.endedAt)}
                {session.hasData === false ? " · closed" : ""}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default SessionListPanel;

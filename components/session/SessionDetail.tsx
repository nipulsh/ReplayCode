"use client";

import { ArrowLeft, X } from "lucide-react";
import { useSessionStore } from "@/Store/session.store";
import { formatDurationMs, formatTimeAgo } from "@/lib/format-time";
import {
  formatEventDetail,
  formatEventTime,
  getEventLabel,
} from "./format-event";

function SessionDetail() {
  const {
    selectedSession,
    loadingSelectedSession,
    closeSessionView,
    setSelectedSessionId,
  } = useSessionStore();

  if (loadingSelectedSession) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-[#858585]">
        Loading session…
      </div>
    );
  }

  if (!selectedSession) {
    return (
      <div className="flex h-full items-center justify-center px-4 text-center text-sm text-[#858585]">
        Session data is unavailable. It may have already been closed.
      </div>
    );
  }

  const events = selectedSession.events ?? [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-2 border-b border-[#2d2d2d] px-4 py-3">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => setSelectedSessionId(null)}
            className="mb-2 flex items-center gap-1 text-xs text-[#858585] transition-colors hover:text-white"
          >
            <ArrowLeft size={14} />
            Back to sessions
          </button>
          <h2 className="truncate text-sm font-semibold text-white">
            Session {selectedSession.id.slice(0, 8)}
          </h2>
          <p className="mt-1 text-xs text-[#858585]">
            {formatDurationMs(selectedSession.startedAt, selectedSession.endedAt)}{" "}
            · {formatTimeAgo(selectedSession.startedAt)} · {events.length}{" "}
            {events.length === 1 ? "change" : "changes"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void closeSessionView()}
          className="flex size-7 shrink-0 items-center justify-center rounded-sm text-[#c5c5c5] transition-colors hover:bg-[#3c3c3c] hover:text-white"
          aria-label="Close session and clear temporary data"
          title="Close session"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2 theme-scrollbar">
        {events.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-[#858585]">
            No recorded changes in this session.
          </p>
        ) : (
          <ul className="space-y-1">
            {events.map((event, index) => (
              <li
                key={`${event.timestamp}-${index}`}
                className="rounded-md border border-transparent px-3 py-2 hover:border-[#2d2d2d] hover:bg-[#2a2d2e]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#cccccc]">
                    {getEventLabel(event.type)}
                  </span>
                  <span className="shrink-0 text-[11px] text-[#858585]">
                    {formatEventTime(event.timestamp)}
                  </span>
                </div>
                <p className="mt-1 break-all font-mono text-[11px] text-[#858585]">
                  {formatEventDetail(event)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default SessionDetail;

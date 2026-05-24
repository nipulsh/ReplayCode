"use client";

import { useEffect, useMemo } from "react";
import { getSessionFromDisk } from "@/lib/session-client";
import {
  getSessionEventCount,
  useSessionStore,
  type SessionSummary,
} from "@/Store/session.store";
import { linkSessionToClass } from "@/Store/class.store";
import { Button } from "@/components/ui/button";
import { formatTimeAgo } from "@/lib/format-time";

interface LinkSessionDialogProps {
  classId: string;
  linkedSessionIds: Set<string>;
  onClose: () => void;
  onLinked?: () => void;
}

const LinkSessionDialog = ({
  classId,
  linkedSessionIds,
  onClose,
  onLinked,
}: LinkSessionDialogProps) => {
  const { sessions, fetchSessions } = useSessionStore();

  useEffect(() => {
    void fetchSessions();
  }, [fetchSessions]);

  const availableSessions = useMemo(
    () =>
      sessions.filter(
        (session) =>
          !linkedSessionIds.has(session.id) && session.classId !== classId,
      ),
    [sessions, linkedSessionIds, classId],
  );

  const handleLink = async (summary: SessionSummary) => {
    const fullSession =
      (await getSessionFromDisk(summary.id)) ?? {
        id: summary.id,
        startedAt: summary.startedAt,
        endedAt: summary.endedAt,
        classId: summary.classId,
        events: [],
      };

    await linkSessionToClass(classId, { ...fullSession, classId });
    onLinked?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-labelledby="link-session-title"
        className="flex max-h-[min(480px,85vh)] w-full max-w-md flex-col rounded-xl border border-[#2d2d2d] bg-[#161b22] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-[#2d2d2d] px-5 py-4">
          <h2 id="link-session-title" className="text-lg font-semibold text-white">
            Link a session
          </h2>
          <p className="mt-1 text-sm text-[#858585]">
            Choose a recorded session to add to this class.
          </p>
        </div>

        <ul className="flex-1 overflow-y-auto p-2">
          {availableSessions.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-[#858585]">
              No unlinked sessions available. Record one from the editor first.
            </li>
          ) : (
            availableSessions.map((session) => (
              <li key={session.id}>
                <button
                  type="button"
                  onClick={() => void handleLink(session)}
                  className="flex w-full flex-col gap-0.5 rounded-lg px-3 py-3 text-left transition-colors hover:bg-[#21262d]"
                >
                  <span className="text-sm font-medium text-white">
                    {new Date(session.startedAt).toLocaleString()}
                  </span>
                  <span className="text-xs text-[#858585]">
                    {getSessionEventCount(session)}{" "}
                    {getSessionEventCount(session) === 1 ? "event" : "events"}{" "}
                    &bull; {formatTimeAgo(session.startedAt)}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="flex justify-end border-t border-[#2d2d2d] px-5 py-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="text-[#cccccc] hover:bg-[#21262d] hover:text-white"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LinkSessionDialog;

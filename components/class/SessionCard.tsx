"use client";

import { Clock, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { getSessionEventCount, type Session, type SessionSummary } from "@/Store/session.store";
import { formatDurationMs, formatTimeAgo } from "@/lib/format-time";
import { cn } from "@/lib/utils";

interface SessionCardProps {
  session: Session | SessionSummary;
  index: number;
  classId: string;
  className?: string;
}

const SessionCard = ({ session, index, classId, className }: SessionCardProps) => {
  const router = useRouter();
  const title = `Session ${index + 1}`;
  const eventCount = getSessionEventCount(session);
  const subtitle =
    eventCount > 0
      ? `${eventCount} recorded ${eventCount === 1 ? "change" : "changes"}`
      : "No events yet";

  const openSession = () => {
    router.push(`/?classId=${classId}&sessionId=${session.id}`);
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openSession}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openSession();
        }
      }}
      className={cn(
        "flex min-h-[160px] w-[220px] shrink-0 cursor-pointer flex-col rounded-xl border border-[#2d2d2d] bg-[#161b22] p-4 transition-colors hover:border-[#3c3c3c]",
        className,
      )}
    >
      <div className="flex flex-1 flex-col gap-1">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="line-clamp-2 text-xs text-[#858585]">{subtitle}</p>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div className="flex flex-col gap-1.5 text-[11px] text-[#858585]">
          <span className="flex items-center gap-1.5">
            <Clock size={12} />
            {formatDurationMs(session.startedAt, session.endedAt)}
          </span>
          <span>{formatTimeAgo(session.startedAt)}</span>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openSession();
          }}
          className="flex size-9 items-center justify-center rounded-full border border-[#3c3c3c] bg-[#21262d] text-[#cccccc] transition-colors hover:border-[#1f6feb] hover:bg-[#1f6feb]/15 hover:text-white"
          aria-label={`Play ${title}`}
        >
          <Play size={14} className="ml-0.5" fill="currentColor" />
        </button>
      </div>
    </article>
  );
};

export default SessionCard;

import { cn } from "@/lib/utils";

export interface ClassCardProps {
  id: string;
  title: string;
  inviteCode: string;
  studentCount: number;
  sessionCount: number;
  initials?: string;
  className?: string;
  onClick?: (id: string) => void;
}

function getInitials(title: string): string {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const ClassCard = ({
  id,
  title,
  inviteCode,
  studentCount,
  sessionCount,
  initials,
  className,
  onClick,
}: ClassCardProps) => {
  const displayInitials = initials ?? getInitials(title);

  const handleActivate = () => onClick?.(id);

  return (
    <article
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={handleActivate}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleActivate();
              }
            }
          : undefined
      }
      className={cn(
        "flex w-full max-w-sm flex-col gap-5 rounded-xl border border-[#2d2d2d] bg-[#1a1a1a] p-5 transition-colors",
        onClick && "cursor-pointer hover:border-[#3c3c3c] hover:bg-[#1e1e1e]",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#7c5cfc] text-sm font-semibold text-white">
          {displayInitials}
        </div>
        <h3 className="truncate text-base font-semibold text-white">{title}</h3>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-medium tracking-wider text-[#858585]">
          INVITE CODE
        </span>
        <div className="inline-flex w-fit rounded-md border border-[#3c3c3c] bg-[#252526] px-3 py-1.5">
          <span className="font-mono text-sm font-semibold tracking-wide text-white">
            {inviteCode}
          </span>
        </div>
      </div>

      <p className="text-sm text-[#858585]">
        {studentCount} {studentCount === 1 ? "Student" : "Students"} &bull;{" "}
        {sessionCount} {sessionCount === 1 ? "Session" : "Sessions"}
      </p>
    </article>
  );
};

export default ClassCard;

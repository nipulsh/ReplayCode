"use client";

import { ArrowLeft, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { getInitials } from "@/lib/format-time";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type ClassTab = "sessions" | "assignments" | "submissions";

interface ClassDetailHeaderProps {
  classId: string;
  title: string;
  inviteCode: string;
  activeTab?: ClassTab;
  onTabChange?: (tab: ClassTab) => void;
}

const TABS: { id: ClassTab; label: string }[] = [
  { id: "sessions", label: "Sessions" },
  { id: "assignments", label: "Assignments" },
  { id: "submissions", label: "Submissions" },
];

const ClassDetailHeader = ({
  classId,
  title,
  inviteCode,
  activeTab = "sessions",
  onTabChange,
}: ClassDetailHeaderProps) => {
  const router = useRouter();

  const uploadSession = () => {
    router.push(`/?classId=${classId}`);
  };

  return (
    <header className="border-b border-[#2d2d2d] bg-[#1e1e1e]">
      <div className="flex flex-wrap items-start justify-between gap-4 px-6 pt-5 pb-0">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/class")}
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-[#858585] transition-colors hover:bg-[#2d2d2d] hover:text-white"
              aria-label="Back to all classes"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#7c5cfc] text-sm font-semibold text-white">
              {getInitials(title)}
            </div>
            <h1 className="truncate text-xl font-semibold text-white">{title}</h1>
          </div>

          <nav className="flex gap-6" aria-label="Class sections">
            {TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange?.(tab.id)}
                  disabled={!onTabChange && tab.id !== "sessions"}
                  className={cn(
                    "relative pb-3 text-sm font-medium transition-colors",
                    isActive
                      ? "text-white"
                      : "text-[#858585] hover:text-[#cccccc] disabled:cursor-default disabled:hover:text-[#858585]",
                  )}
                >
                  {tab.label}
                  {isActive && (
                    <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#1f6feb]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-3 pb-3">
          <div className="flex items-center gap-2 text-sm text-[#858585]">
            <span>Invite Code:</span>
            <span className="font-mono font-semibold tracking-wide text-white">
              {inviteCode}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="gap-2 border border-[#30363d] bg-[#21262d] text-[#cccccc] hover:bg-[#30363d] hover:text-white"
          >
            <UserPlus size={16} />
            Invite Students
          </Button>
          <Button
            type="button"
            onClick={uploadSession}
            className="bg-[#1f6feb] text-white hover:bg-[#388bfd]"
          >
            Upload Session
          </Button>
        </div>
      </div>
    </header>
  );
};

export default ClassDetailHeader;

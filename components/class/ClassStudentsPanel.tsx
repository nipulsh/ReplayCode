"use client";

import { useMemo, useState } from "react";
import { MoreVertical, Search } from "lucide-react";
import type { Student } from "@/Store/class.store";
import { getInitials } from "@/lib/format-time";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const AVATAR_COLORS = [
  "bg-[#7c5cfc]",
  "bg-[#1f6feb]",
  "bg-[#238636]",
  "bg-[#a371f7]",
  "bg-[#d29922]",
  "bg-[#f85149]",
];

interface ClassStudentsPanelProps {
  students: Student[];
  className?: string;
}

function displayName(student: Student): string {
  return student.name?.trim() || `Student ${student.id.slice(0, 6)}`;
}

function displayEmail(student: Student): string {
  return student.email?.trim() || `${student.id.slice(0, 8)}@class.local`;
}

const ClassStudentsPanel = ({ students, className }: ClassStudentsPanelProps) => {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return students;
    }
    return students.filter((student) => {
      const name = displayName(student).toLowerCase();
      const email = displayEmail(student).toLowerCase();
      return name.includes(q) || email.includes(q) || student.id.includes(q);
    });
  }, [students, query]);

  return (
    <aside
      className={cn(
        "flex w-[300px] shrink-0 flex-col border-l border-[#2d2d2d] bg-[#161b22]",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-[#2d2d2d] px-4 py-4">
        <h2 className="text-sm font-semibold text-white">
          Students ({students.length})
        </h2>
        <button
          type="button"
          className="text-xs font-medium text-[#1f6feb] transition-colors hover:text-[#58a6ff]"
        >
          Add Student
        </button>
      </div>

      <div className="px-4 py-3">
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#858585]"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students..."
            className="h-9 border-[#30363d] bg-[#0d1117] pl-9 text-sm text-white placeholder:text-[#858585]"
          />
        </div>
      </div>

      <ul className="flex-1 overflow-y-auto px-2 pb-2">
        {filtered.length === 0 ? (
          <li className="px-3 py-6 text-center text-sm text-[#858585]">
            {students.length === 0
              ? "No students have joined yet."
              : "No students match your search."}
          </li>
        ) : (
          filtered.map((student, index) => {
            const name = displayName(student);
            return (
              <li
                key={student.id}
                className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-[#21262d]"
              >
                <div
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
                    AVATAR_COLORS[index % AVATAR_COLORS.length],
                  )}
                >
                  {getInitials(name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">{name}</p>
                  <p className="truncate text-xs text-[#858585]">
                    {displayEmail(student)}
                  </p>
                </div>
                <button
                  type="button"
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-[#858585] transition-colors hover:bg-[#30363d] hover:text-white"
                  aria-label={`Options for ${name}`}
                >
                  <MoreVertical size={16} />
                </button>
              </li>
            );
          })
        )}
      </ul>

      {students.length > 0 && (
        <div className="border-t border-[#2d2d2d] p-3">
          <button
            type="button"
            className="w-full rounded-lg border border-[#30363d] bg-[#21262d] py-2 text-sm font-medium text-[#cccccc] transition-colors hover:border-[#3c3c3c] hover:bg-[#30363d] hover:text-white"
          >
            View All Students
          </button>
        </div>
      )}
    </aside>
  );
};

export default ClassStudentsPanel;

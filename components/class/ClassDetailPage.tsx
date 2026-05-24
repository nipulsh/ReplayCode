"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useClassStore } from "@/Store/class.store";
import DbConnectionBanner from "./DbConnectionBanner";
import ClassDetailHeader from "./ClassDetailHeader";
import SessionList from "./SessionList";
import ClassStudentsPanel from "./ClassStudentsPanel";

interface ClassDetailPageProps {
  classId: string;
}

type ClassTab = "sessions" | "assignments" | "submissions";

const ClassDetailPage = ({ classId }: ClassDetailPageProps) => {
  const router = useRouter();
  const { getClassById, fetchClasses } = useClassStore();
  const [activeTab, setActiveTab] = useState<ClassTab>("sessions");

  const classItem = getClassById(classId);

  useEffect(() => {
    void fetchClasses();
  }, [fetchClasses]);

  if (!classItem) {
    return (
      <div className="flex h-full flex-col bg-[#1e1e1e]">
        <DbConnectionBanner />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-[#858585]">
          <p>Class not found.</p>
          <button
            type="button"
            onClick={() => router.push("/class")}
            className="text-sm text-[#1f6feb] hover:underline"
          >
            Back to classes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#1e1e1e]">
      <DbConnectionBanner />
      <ClassDetailHeader
        classId={classId}
        title={classItem.name}
        inviteCode={classItem.inviteCode}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 overflow-auto p-6">
          {activeTab === "sessions" && <SessionList classId={classId} />}

          {activeTab === "assignments" && (
            <p className="text-sm text-[#858585]">Assignments coming soon.</p>
          )}

          {activeTab === "submissions" && (
            <p className="text-sm text-[#858585]">Submissions coming soon.</p>
          )}
        </div>

        <ClassStudentsPanel students={classItem.students} />
      </div>
    </div>
  );
};

export default ClassDetailPage;

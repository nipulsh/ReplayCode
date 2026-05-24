"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useClassStore } from "@/Store/class.store";
import ClassCard from "./ClassCard";
import CreateClassCard from "./CreateClassCard";
import DbConnectionBanner from "./DbConnectionBanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(
    { length: 6 },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");
}

const ClassHomePage = () => {
  const router = useRouter();
  const { classes, addClass, fetchClasses } = useClassStore();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [className, setClassName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void fetchClasses();
  }, [fetchClasses]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = className.trim();
    if (!name) {
      return;
    }

    setSaving(true);
    const now = new Date();
    const saved = await addClass({
      id: crypto.randomUUID(),
      name,
      description: "",
      inviteCode: generateInviteCode(),
      students: [],
      teachers: [],
      sessions: [],
      createdAt: now,
      updatedAt: now,
    });

    setSaving(false);
    if (!saved) {
      return;
    }

    setClassName("");
    setShowCreateForm(false);
  };

  return (
    <div className="flex h-full flex-col bg-[#1e1e1e]">
      <DbConnectionBanner />
      <div className="flex-1 overflow-auto p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <CreateClassCard onClick={() => setShowCreateForm(true)} />

        {classes.map((classItem) => (
          <ClassCard
            key={classItem.id}
            id={classItem.id}
            title={classItem.name}
            inviteCode={classItem.inviteCode}
            studentCount={classItem.students.length}
            sessionCount={classItem.sessions.length}
            onClick={(id) => router.push(`/class?id=${id}`)}
          />
        ))}
      </div>

      {showCreateForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowCreateForm(false)}
        >
          <form
            onSubmit={handleCreateClass}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-[#2d2d2d] bg-[#1a1a1a] p-6 shadow-xl"
          >
            <h2 className="mb-1 text-lg font-semibold text-white">Create Class</h2>
            <p className="mb-4 text-sm text-[#858585]">
              Enter a name for your new class.
            </p>
            <Input
              autoFocus
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g. Data Structures"
              className="mb-4 border-[#3c3c3c] bg-[#252526] text-white placeholder:text-[#858585]"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowCreateForm(false)}
                className="text-[#cccccc] hover:bg-[#2d2d2d] hover:text-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!className.trim() || saving}
                className="bg-[#7c5cfc] text-white hover:bg-[#6b4ee6]"
              >
                {saving ? "Creating…" : "Create"}
              </Button>
            </div>
          </form>
        </div>
      )}
      </div>
    </div>
  );
};

export default ClassHomePage;

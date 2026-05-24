"use client";

import { useEffect, useMemo } from "react";
import { useClassStore } from "@/Store/class.store";
import { useSessionStore, type Session, type SessionSummary } from "@/Store/session.store";

export function useClassSessions(classId: string): (Session | SessionSummary)[] {
  const { getClassById, fetchClasses } = useClassStore();
  const { sessions, fetchSessions } = useSessionStore();

  useEffect(() => {
    if (!classId) {
      return;
    }
    void fetchClasses();
    void fetchSessions();
  }, [classId, fetchClasses, fetchSessions]);
//hello there this is a testing comment it is for the people
  return useMemo(() => {
    const classItem = getClassById(classId);
    if (!classItem) {
      return sessions.filter((s) => s.classId === classId);
    }
    return classItem.sessions.length > 0
      ? classItem.sessions
      : sessions.filter((s) => s.classId === classId);
  }, [classId, getClassById, sessions]);
}

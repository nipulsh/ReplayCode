"use client";

import { useMemo } from "react";
import { Class } from "@/Store/class.store";
import { useClassSessions } from "@/hooks/useClassSessions";
import SessionCard from "./SessionCard";
import AddSessionCard from "./AddSessionCard";

interface SessionListProps {
  classId: Class["id"];
}

function SessionList({ classId }: SessionListProps) {
  const classSessions = useClassSessions(classId);

  const linkedSessionIds = useMemo(
    () => new Set(classSessions.map((session) => session.id)),
    [classSessions],
  );

  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {classSessions.map((session, index) => (
        <SessionCard
          key={session.id}
          session={session}
          index={index}
          classId={classId}
        />
      ))}
      <AddSessionCard classId={classId} linkedSessionIds={linkedSessionIds} />
    </div>
  );
}

export default SessionList;

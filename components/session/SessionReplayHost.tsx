"use client";

import { useSearchParams } from "next/navigation";
import { useSessionReplay } from "@/hooks/useSessionReplay";

export default function SessionReplayHost() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  useSessionReplay(sessionId);

  return null;
}

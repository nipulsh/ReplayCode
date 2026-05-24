"use client";

import { useEffect, useRef } from "react";
import { useReplayStore } from "@/Store/replay.store";

export function useSessionReplay(sessionId: string | null) {
  const {
    playing,
    eventIndex,
    loadSession,
    startReplay,
    stopReplay,
    applyEventAtIndex,
    getSortedEvents,
    session,
  } = useReplayStore();

  const loadedSessionIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      stopReplay();
      loadedSessionIdRef.current = null;
      return;
    }

    let cancelled = false;

    const init = async () => {
      const loaded = await loadSession(sessionId);
      if (cancelled || !loaded) {
        return;
      }
      loadedSessionIdRef.current = sessionId;
      startReplay(loaded);
    };

    void init();

    return () => {
      cancelled = true;
      stopReplay();
      loadedSessionIdRef.current = null;
    };
  }, [sessionId, loadSession, startReplay, stopReplay]);

  useEffect(() => {
    if (!playing || !session) {
      return;
    }

    const events = getSortedEvents();
    if (eventIndex >= events.length) {
      useReplayStore.setState({ playing: false });
      return;
    }

    const currentEvent = events[eventIndex];
    const previousTimestamp =
      eventIndex === 0
        ? session.startedAt
        : events[eventIndex - 1]!.timestamp;
    const delay = Math.max(0, currentEvent.timestamp - previousTimestamp);

    const timeoutId = window.setTimeout(() => {
      void (async () => {
        await applyEventAtIndex(eventIndex);
        const nextIndex = eventIndex + 1;
        const nextEvents = getSortedEvents();

        if (nextIndex >= nextEvents.length) {
          useReplayStore.setState({ eventIndex: nextIndex, playing: false });
          return;
        }

        useReplayStore.setState({ eventIndex: nextIndex });
      })();
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    playing,
    eventIndex,
    session,
    applyEventAtIndex,
    getSortedEvents,
  ]);

  return { playing, session, eventIndex };
}

import { getDb } from "@/lib/mongodb";
import { requireMongoConnection } from "@/lib/api/mongo-route";
import type { EditorEvent, Session } from "@/Store/session.store";
import { NextRequest, NextResponse } from "next/server";

interface AppendEventBody {
  sessionId: string;
  event: EditorEvent;
}

export async function POST(req: NextRequest) {
  const unavailable = await requireMongoConnection();
  if (unavailable) {
    return unavailable;
  }

  try {
    const body = (await req.json()) as AppendEventBody;

    if (!body.sessionId || !body.event?.type || body.event.timestamp == null) {
      return NextResponse.json(
        { success: false, message: "Invalid event payload" },
        { status: 400 },
      );
    }

    const db = await getDb();
    const result = await db.collection<Session>("sessions").updateOne(
      { id: body.sessionId },
      { $push: { events: body.event } },
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Session not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, connected: true });
  } catch (error) {
    console.error("Failed to append session event:", error);
    return NextResponse.json(
      { success: false, message: "Failed to append session event" },
      { status: 500 },
    );
  }
}

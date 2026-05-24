import { getDb } from "@/lib/mongodb";
import { requireMongoConnection } from "@/lib/api/mongo-route";
import type { Session } from "@/Store/session.store";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const unavailable = await requireMongoConnection();
  if (unavailable) {
    return unavailable;
  }

  try {
    const db = await getDb();
    const sessions = await db
      .collection<Session>("sessions")
      .find({})
      .sort({ startedAt: -1 })
      .toArray();

    return NextResponse.json({ connected: true, sessions });
  } catch (error) {
    console.error("Failed to fetch sessions:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch sessions" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const unavailable = await requireMongoConnection();
  if (unavailable) {
    return unavailable;
  }

  try {
    const body = (await req.json()) as Session;

    if (!body.id || !body.startedAt || !Array.isArray(body.events)) {
      return NextResponse.json(
        { success: false, message: "Invalid session payload" },
        { status: 400 },
      );
    }

    const db = await getDb();
    await db.collection<Session>("sessions").updateOne(
      { id: body.id },
      { $set: body },
      { upsert: true },
    );

    return NextResponse.json({
      success: true,
      connected: true,
      id: body.id,
    });
  } catch (error) {
    console.error("Failed to save session:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save session" },
      { status: 500 },
    );
  }
}

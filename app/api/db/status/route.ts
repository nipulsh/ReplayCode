import { checkMongoConnection } from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  const status = await checkMongoConnection();

  return NextResponse.json({
    connected: status.connected,
    message: status.connected ? "MongoDB is connected" : status.error,
  });
}

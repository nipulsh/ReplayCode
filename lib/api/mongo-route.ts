import { checkMongoConnection } from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function requireMongoConnection() {
  const status = await checkMongoConnection();

  if (!status.connected) {
    return NextResponse.json(
      {
        success: false,
        connected: false,
        message: status.error ?? "MongoDB is not available",
      },
      { status: 503 },
    );
  }

  return null;
}

import { NextRequest, NextResponse } from "next/server";
import { createFolder } from "@/lib/create-entry.js";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { parentPath?: string; name?: string };

    if (!body.parentPath) {
      return NextResponse.json(
        { success: false, error: "parentPath is required" },
        { status: 400 },
      );
    }

    const result = await createFolder(body.parentPath, body.name ?? "");

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to create folder",
      },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { readDirectory } from "@/lib/read-directory.js";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { dirPath?: string };

    if (!body.dirPath) {
      return NextResponse.json(
        { success: false, error: "dirPath is required" },
        { status: 400 },
      );
    }

    const data = await readDirectory(body.dirPath);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to read directory",
      },
      { status: 500 },
    );
  }
}

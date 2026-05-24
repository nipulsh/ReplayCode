import { NextRequest, NextResponse } from "next/server";
import { renameEntry } from "@/lib/fs-operations.js";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      targetPath?: string;
      newName?: string;
    };

    if (!body.targetPath) {
      return NextResponse.json(
        { success: false, error: "targetPath is required" },
        { status: 400 },
      );
    }

    const result = await renameEntry(body.targetPath, body.newName ?? "");

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to rename",
      },
      { status: 500 },
    );
  }
}

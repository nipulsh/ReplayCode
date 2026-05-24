import { NextRequest, NextResponse } from "next/server";
import { deleteEntry } from "@/lib/fs-operations.js";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      targetPath?: string;
      isFolder?: boolean;
    };

    if (!body.targetPath) {
      return NextResponse.json(
        { success: false, error: "targetPath is required" },
        { status: 400 },
      );
    }

    const result = await deleteEntry(body.targetPath, Boolean(body.isFolder));

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to delete",
      },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { searchInWorkspace } from "@/lib/search-workspace.js";
import type { SearchOptions } from "@/types/search";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      rootPath?: string;
      options?: SearchOptions;
    };

    if (!body.rootPath) {
      return NextResponse.json(
        { success: false, error: "rootPath is required" },
        { status: 400 },
      );
    }

    const result = await searchInWorkspace(body.rootPath, body.options ?? {});

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Search failed",
      },
      { status: 500 },
    );
  }
}

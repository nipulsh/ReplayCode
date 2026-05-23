// app/api/file-content/route.ts

import fs from "fs/promises";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const content = await fs.readFile(body.path, "utf-8");

    return NextResponse.json({
      success: true,
      content,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to read file",
      },
      { status: 500 },
    );
  }
}

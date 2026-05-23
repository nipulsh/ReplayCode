import fs from "fs/promises";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    await fs.writeFile(body.path, body.content, "utf-8");

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to save file",
      },
      { status: 500 },
    );
  }
}

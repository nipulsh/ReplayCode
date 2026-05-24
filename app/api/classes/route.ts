import { getDb } from "@/lib/mongodb";
import { requireMongoConnection } from "@/lib/api/mongo-route";
import {
  classToDocument,
  documentToClass,
  type ClassDocument,
} from "@/lib/class-db";
import type { Class } from "@/Store/class.store";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const unavailable = await requireMongoConnection();
  if (unavailable) {
    return unavailable;
  }

  try {
    const db = await getDb();
    const docs = await db
      .collection<ClassDocument>("classes")
      .find({})
      .sort({ updatedAt: -1 })
      .toArray();

    return NextResponse.json({
      connected: true,
      classes: docs.map(documentToClass),
    });
  } catch (error) {
    console.error("Failed to fetch classes:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch classes" },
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
    const body = (await req.json()) as Class;

    if (!body.id || !body.name || !body.inviteCode) {
      return NextResponse.json(
        { success: false, message: "Invalid class payload" },
        { status: 400 },
      );
    }

    const doc = classToDocument({
      ...body,
      students: body.students ?? [],
      teachers: body.teachers ?? [],
      sessions: body.sessions ?? [],
      createdAt: body.createdAt ? new Date(body.createdAt) : new Date(),
      updatedAt: body.updatedAt ? new Date(body.updatedAt) : new Date(),
    });

    const db = await getDb();
    await db.collection<ClassDocument>("classes").updateOne(
      { id: doc.id },
      { $set: doc },
      { upsert: true },
    );

    return NextResponse.json({
      success: true,
      connected: true,
      class: documentToClass(doc),
    });
  } catch (error) {
    console.error("Failed to save class:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save class" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  const unavailable = await requireMongoConnection();
  if (unavailable) {
    return unavailable;
  }

  try {
    const body = (await req.json()) as Class;

    if (!body.id) {
      return NextResponse.json(
        { success: false, message: "Class id is required" },
        { status: 400 },
      );
    }

    const doc = classToDocument({
      ...body,
      updatedAt: new Date(),
    });

    const db = await getDb();
    await db
      .collection<ClassDocument>("classes")
      .updateOne({ id: doc.id }, { $set: doc });

    return NextResponse.json({
      success: true,
      connected: true,
      class: documentToClass(doc),
    });
  } catch (error) {
    console.error("Failed to update class:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update class" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const unavailable = await requireMongoConnection();
  if (unavailable) {
    return unavailable;
  }

  try {
    const id = req.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Class id is required" },
        { status: 400 },
      );
    }

    const db = await getDb();
    await db.collection<ClassDocument>("classes").deleteOne({ id });

    return NextResponse.json({ success: true, connected: true });
  } catch (error) {
    console.error("Failed to delete class:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete class" },
      { status: 500 },
    );
  }
}

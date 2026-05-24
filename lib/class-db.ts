import type { Class } from "@/Store/class.store";
import type { Session } from "@/Store/session.store";

export interface ClassDocument {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  students: Class["students"];
  teachers: Class["teachers"];
  createdAt: string;
  updatedAt: string;
  sessions: Session[];
}

export function classToDocument(classItem: Class): ClassDocument {
  return {
    ...classItem,
    createdAt:
      classItem.createdAt instanceof Date
        ? classItem.createdAt.toISOString()
        : String(classItem.createdAt),
    updatedAt:
      classItem.updatedAt instanceof Date
        ? classItem.updatedAt.toISOString()
        : String(classItem.updatedAt),
  };
}

export function documentToClass(doc: ClassDocument): Class {
  return {
    ...doc,
    createdAt: new Date(doc.createdAt),
    updatedAt: new Date(doc.updatedAt),
  };
}

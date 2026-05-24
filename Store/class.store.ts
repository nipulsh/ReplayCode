import { create } from "zustand";
import type { Session } from "./session.store";
import { useDbStore } from "@/Store/db.store";

interface Teacher {
  id: string;
}

export interface Student {
  id: string;
  name?: string;
  email?: string;
}

export interface Class {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  students: Student[];
  teachers: Teacher[];
  createdAt: Date;
  updatedAt: Date;
  sessions: Session[];
}

interface ClassStore {
  classes: Class[];
  loading: boolean;
  setClasses: (classes: Class[]) => void;
  fetchClasses: () => Promise<void>;
  addClass: (classItem: Class) => Promise<boolean>;
  removeClass: (id: string) => Promise<boolean>;
  updateClass: (classItem: Class) => Promise<boolean>;
  getClassById: (id: string) => Class | undefined;
}

async function ensureConnected(): Promise<boolean> {
  const { connected, checkConnection } = useDbStore.getState();
  if (connected === true) {
    return true;
  }
  return checkConnection();
}

async function persistClass(
  classItem: Class,
  method: "POST" | "PATCH" = "POST",
): Promise<boolean> {
  if (!(await ensureConnected())) {
    return false;
  }

  const response = await fetch("/api/classes", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(classItem),
  });

  if (!response.ok) {
    console.error("Failed to save class:", await response.text());
    return false;
  }

  return true;
}

export async function linkSessionToClass(
  classId: string,
  session: Session,
): Promise<void> {
  const { getClassById, updateClass } = useClassStore.getState();
  const classItem = getClassById(classId);
  if (!classItem) {
    return;
  }

  const alreadyLinked = classItem.sessions.some((s) => s.id === session.id);
  if (alreadyLinked) {
    return;
  }

  const updatedClass: Class = {
    ...classItem,
    sessions: [...classItem.sessions, session],
    updatedAt: new Date(),
  };

  useClassStore.setState((state) => ({
    classes: state.classes.map((c) => (c.id === classId ? updatedClass : c)),
  }));

  await updateClass(updatedClass);
}

export const useClassStore = create<ClassStore>((set, get) => ({
  classes: [],
  loading: false,

  setClasses: (classes) => set({ classes }),

  fetchClasses: async () => {
    if (!(await ensureConnected())) {
      return;
    }

    set({ loading: true });
    try {
      const response = await fetch("/api/classes");
      if (!response.ok) {
        console.error("Failed to fetch classes:", await response.text());
        return;
      }
      const data = (await response.json()) as { classes: Class[] };
      set({
        classes: data.classes.map((c) => ({
          ...c,
          createdAt: new Date(c.createdAt),
          updatedAt: new Date(c.updatedAt),
        })),
      });
    } catch (error) {
      console.error("Failed to fetch classes:", error);
    } finally {
      set({ loading: false });
    }
  },

  addClass: async (classItem) => {
    set((state) => ({ classes: [...state.classes, classItem] }));

    const saved = await persistClass(classItem, "POST");
    if (!saved) {
      set((state) => ({
        classes: state.classes.filter((c) => c.id !== classItem.id),
      }));
    }
    return saved;
  },

  removeClass: async (id) => {
    const previous = get().classes;
    set((state) => ({
      classes: state.classes.filter((classItem) => classItem.id !== id),
    }));

    if (!(await ensureConnected())) {
      set({ classes: previous });
      return false;
    }

    const response = await fetch(`/api/classes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      console.error("Failed to delete class:", await response.text());
      set({ classes: previous });
      return false;
    }

    return true;
  },

  updateClass: async (classItem) => {
    const previous = get().classes;
    set((state) => ({
      classes: state.classes.map((c) => (c.id === classItem.id ? classItem : c)),
    }));

    const saved = await persistClass(classItem, "PATCH");
    if (!saved) {
      set({ classes: previous });
    }
    return saved;
  },

  getClassById: (id) => get().classes.find((classItem) => classItem.id === id),
}));

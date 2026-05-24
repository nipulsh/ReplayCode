import { Suspense } from "react";
import ClassPageContent from "@/components/class/ClassPageContent";

export default function ClassPage() {
  return (
    <Suspense
      fallback={<div className="h-full bg-[#1e1e1e]" aria-busy="true" />}
    >
      <ClassPageContent />
    </Suspense>
  );
}

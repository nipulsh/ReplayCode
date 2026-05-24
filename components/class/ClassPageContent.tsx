"use client";

import { useSearchParams } from "next/navigation";
import ClassHomePage from "./ClassHomePage";
import ClassDetailPage from "./ClassDetailPage";

const ClassPageContent = () => {
  const searchParams = useSearchParams();
  const classId = searchParams.get("id");

  if (classId) {
    return <ClassDetailPage classId={classId} />;
  }

  return <ClassHomePage />;
};

export default ClassPageContent;

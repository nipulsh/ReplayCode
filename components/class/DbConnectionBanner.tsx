"use client";

import { useEffect } from "react";
import { useDbStore } from "@/Store/db.store";

const DbConnectionBanner = () => {
  const { connected, checking, error, checkConnection } = useDbStore();

  useEffect(() => {
    void checkConnection();
  }, [checkConnection]);

  if (checking || connected === true) {
    return null;
  }

  return (
    <div className="border-b border-[#5a1e1e] bg-[#3a1f1f] px-4 py-2 text-sm text-[#f48771]">
      MongoDB offline{error ? `: ${error}` : ""}. Changes will not be saved until
      the database is available.
    </div>
  );
};

export default DbConnectionBanner;

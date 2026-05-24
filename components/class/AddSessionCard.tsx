"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import LinkSessionDialog from "./LinkSessionDialog";

interface AddSessionCardProps {
  classId: string;
  linkedSessionIds: Set<string>;
  className?: string;
}

const AddSessionCard = ({
  classId,
  linkedSessionIds,
  className,
}: AddSessionCardProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setDialogOpen(true)}
        className={cn(
          "flex min-h-[160px] w-[220px] shrink-0 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#3c3c3c] bg-[#161b22] p-4 text-[#858585] transition-colors hover:border-[#1f6feb] hover:bg-[#1c2128] hover:text-[#cccccc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f6feb]/50",
          className,
        )}
      >
        <div className="flex size-10 items-center justify-center rounded-lg border border-dashed border-[#3c3c3c] bg-[#21262d]">
          <Plus size={20} className="text-[#cccccc]" />
        </div>
        <span className="text-sm font-medium text-[#cccccc]">Link session</span>
      </button>

      {dialogOpen && (
        <LinkSessionDialog
          classId={classId}
          linkedSessionIds={linkedSessionIds}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </>
  );
};

export default AddSessionCard;

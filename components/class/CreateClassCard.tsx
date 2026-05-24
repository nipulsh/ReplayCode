import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

export interface CreateClassCardProps {
  className?: string;
  onClick?: () => void;
}

const CreateClassCard = ({ className, onClick }: CreateClassCardProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full max-w-sm min-h-[188px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#3c3c3c] bg-[#1a1a1a] p-5 text-[#858585] transition-colors hover:border-[#7c5cfc] hover:bg-[#1e1e1e] hover:text-[#cccccc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c5cfc]/50",
        className,
      )}
    >
      <div className="flex size-10 items-center justify-center rounded-lg border border-dashed border-[#3c3c3c] bg-[#252526]">
        <Plus size={20} className="text-[#cccccc]" />
      </div>
      <span className="text-sm font-medium text-[#cccccc]">Create Class</span>
    </button>
  );
};

export default CreateClassCard;

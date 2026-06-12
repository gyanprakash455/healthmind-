import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, icon, actionText, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border-2 border-dashed border-slate-100 bg-slate-50/30">
      <div className="size-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-slate-100 text-slate-400">
         {icon || <Plus className="size-8" />}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-8 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button onClick={onAction} className="rounded-full gap-2 h-11 px-6 bg-indigo-600 hover:bg-indigo-700">
           <Plus className="size-4" /> {actionText}
        </Button>
      )}
    </div>
  );
}

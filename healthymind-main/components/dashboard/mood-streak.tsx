import { Flame } from "lucide-react";

export function MoodStreak({ streak = 3 }: { streak?: number }) {
  if (streak === 0) return null;
  
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-orange-600 font-bold text-sm shadow-sm">
      <Flame className="size-4 animate-pulse" />
      {streak} Day Streak
    </div>
  );
}

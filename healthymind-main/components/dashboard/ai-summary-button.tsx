"use client";

import { useState } from "react";
import { Sparkles, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AiSummaryButton({ studentName, situation }: { studentName: string; situation: string }) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    // Simulate API call to OpenAI
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setSummary(`Clinical AI Summary for ${studentName}: Recent logs indicate heightened academic stress. Primary coping mechanism (avoidance) is failing. Recommended intervention: Box breathing exercises and a follow-up scheduling nudge.`);
    setLoading(false);
  };

  if (summary) {
    return (
      <div className="mt-2 text-xs text-indigo-700 bg-indigo-50 p-2 rounded-md border border-indigo-100 relative">
        <Sparkles className="size-3 absolute top-2 left-2" />
        <span className="pl-5 block">{summary}</span>
      </div>
    );
  }

  return (
    <Button 
      variant="outline" 
      size="sm" 
      className="mt-2 h-7 text-[10px] rounded-full border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100 gap-1"
      onClick={handleGenerate}
      disabled={loading}
    >
      {loading ? <LoaderCircle className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
      {loading ? "Analyzing..." : "Generate AI Summary"}
    </Button>
  );
}

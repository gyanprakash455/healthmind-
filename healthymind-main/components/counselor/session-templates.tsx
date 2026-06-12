"use client";

import { FileSpreadsheet, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function SessionTemplates() {
  const [sentId, setSentId] = useState<number | null>(null);
  
  const templates = [
    { id: 1, name: "Cognitive Reframing Worksheet", tag: "CBT" },
    { id: 2, name: "Values Clarification Matrix", tag: "ACT" },
    { id: 3, name: "Safety Plan v2.0", tag: "Crisis" },
  ];

  const handleSend = (id: number) => {
    setSentId(id);
    setTimeout(() => setSentId(null), 2000);
  };

  return (
    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 mt-4">
      <h4 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
        <FileSpreadsheet className="size-4 text-indigo-500" /> Quick-Send Templates
      </h4>
      <div className="space-y-2">
        {templates.map((tpl) => (
          <div key={tpl.id} className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-100 hover:border-indigo-100 transition-colors">
            <div className="flex items-center gap-2">
              <Badge className="text-[10px] px-1.5 py-0 bg-slate-100 text-slate-600">{tpl.tag}</Badge>
              <span className="text-xs font-medium text-slate-700">{tpl.name}</span>
            </div>
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-6 w-6 text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
              onClick={() => handleSend(tpl.id)}
            >
              <Send className={`size-3 ${sentId === tpl.id ? 'translate-x-1 opacity-0' : ''} transition-all`} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

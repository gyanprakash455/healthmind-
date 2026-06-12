"use client";

import { useState } from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CaseloadFilters() {
  const [activeFilter, setActiveFilter] = useState("All");
  const filters = ["All", "Critical Risk", "High Priority", "New", "In Progress", "Needs Follow-up"];

  return (
    <div className="flex flex-wrap items-center gap-2 mt-2 mb-4">
      <div className="flex items-center gap-2 mr-2 text-sm font-semibold text-slate-500">
        <Filter className="size-4" /> Filter by:
      </div>
      {filters.map((filter) => (
        <Button
          key={filter}
          variant={activeFilter === filter ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveFilter(filter)}
          className={`h-7 text-xs rounded-full ${
            activeFilter === filter 
              ? "bg-slate-800 text-white border-transparent" 
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          {filter}
          {activeFilter === filter && filter !== "All" && <X className="size-3 ml-1.5 opacity-70" />}
        </Button>
      ))}
    </div>
  );
}

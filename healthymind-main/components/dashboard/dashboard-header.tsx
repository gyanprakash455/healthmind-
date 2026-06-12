"use client";

import { useEffect, useState } from "react";
import { Sparkles, ArrowRight, Activity } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

export function DashboardHeader() {
  const [greeting, setGreeting] = useState("Welcome");
  
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 18) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  }, []);

  return (
    <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-4">
      <div>
        <h1 className="text-2xl font-bold text-[var(--foreground)] flex items-center gap-2">
          {greeting} <Sparkles className="size-5 text-amber-500 animate-pulse" />
        </h1>
        <p className="text-[var(--muted)] text-sm mt-1">Here is your daily wellness overview.</p>
      </div>
      
      <Link href="/student/goals" className="block w-full md:w-auto">
        <Card className="p-3 sm:px-4 sm:py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-indigo-100 flex items-center gap-4 hover:shadow-md transition-all group w-full">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm">
            <Activity className="size-5" />
          </div>
          <div className="flex-1 pr-4">
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-0.5">Continue Activity</p>
            <p className="text-sm font-medium text-slate-800">Finish setting up your weekly goals</p>
          </div>
          <div className="flex items-center justify-center h-8 w-8 rounded-full bg-indigo-600 text-white group-hover:scale-110 transition-transform shadow-sm">
            <ArrowRight className="size-4" />
          </div>
        </Card>
      </Link>
    </div>
  );
}

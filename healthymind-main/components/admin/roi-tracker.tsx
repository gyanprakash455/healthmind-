"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { BadgeDollarSign, TrendingUp, RefreshCw } from "lucide-react";

export function RoiTracker({ students = 12000 }: { students?: number }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRoi() {
      try {
        const res = await fetch(`/api/admin/roi?students=${students}`, {
          cache: "no-store",
          headers: {
            "Accept": "application/json"
          }
        });

        if (!res.ok) {
          throw new Error(`API returned ${res.status}: ${res.statusText}`);
        }

        const text = await res.text();
        try {
          const json = JSON.parse(text);
          setData(json);
        } catch (e) {
          console.error("Invalid JSON response:", text.substring(0, 100));
          throw new Error("Received non-JSON response from ROI API");
        }
      } catch (error) {
        console.error("Failed to fetch ROI:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchRoi();
  }, [students]);

  if (loading) {
    return (
      <Card className="p-6 bg-emerald-50/50 border-emerald-100 animate-pulse">
        <div className="h-6 w-32 bg-emerald-200 rounded mb-4" />
        <div className="h-10 w-48 bg-emerald-200 rounded mb-4" />
        <div className="h-20 w-full bg-emerald-200 rounded" />
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card className="p-6 bg-emerald-50 border-emerald-200 shadow-sm hover:shadow-md transition-shadow group">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-emerald-800">
          <BadgeDollarSign className="size-5" />
          <h3 className="font-semibold uppercase tracking-wider text-xs">Campus ROI Engine</h3>
        </div>
        <button onClick={() => window.location.reload()} className="text-emerald-400 hover:text-emerald-600 transition-colors">
          <RefreshCw className="size-3" />
        </button>
      </div>

      <div className="flex flex-col gap-1 mb-6">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-black text-emerald-900">
            ${(data.totalSavings / 1000000).toFixed(1)}M
          </span>
          <span className="text-xs font-bold text-emerald-600 uppercase">Annual Impact</span>
        </div>
        <p className="text-xs text-emerald-700/70 font-medium">
          Calculated for {data.studentCount.toLocaleString()} enrolled students
        </p>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between items-center text-emerald-800/80">
          <span className="text-xs font-medium">Diverted Dropouts:</span>
          <span className="font-bold text-emerald-900">{data.divertedDropouts} students</span>
        </div>
        <div className="flex justify-between items-center text-emerald-800/80">
          <span className="text-xs font-medium">Efficiency Gain:</span>
          <span className="font-bold text-indigo-600">+{data.counselorEfficiency}%</span>
        </div>
        
        <div className="pt-2">
          <div className="w-full bg-emerald-200/50 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-500 h-full transition-all duration-1000 ease-out" 
              style={{ width: `${Math.min(data.roiMultiplier * 2, 100)}%` }} 
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
             <p className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 uppercase tracking-tight">
               <TrendingUp className="size-3" /> {data.roiMultiplier}x ROI Multiplier
             </p>
             <span className="text-[10px] font-medium text-emerald-700/50">Enterprise Verified</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

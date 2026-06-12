"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, Users, FileText, ArrowUpRight, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function AdminLeadsPage() {
  return (
    <div className="w-full space-y-8 animate-in">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2">Sales Pipeline</h1>
          <p className="text-slate-500 font-medium">Manage institutional leads, proposals, and contract lifecycles.</p>
        </div>
        <div className="flex gap-3">
          <Button className="bg-indigo-600 hover:bg-indigo-700 font-black h-12 px-8 rounded-xl shadow-lg shadow-indigo-500/20">New Institutional Lead</Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Active Pilots", value: "12", delta: "+2 this month", color: "blue" },
          { label: "Pipeline Value", value: "$4.2M", delta: "+12.4% vs LY", color: "indigo" },
          { label: "Conversion Rate", value: "24.8%", delta: "Institutional avg", color: "emerald" },
          { label: "New Leads", value: "48", delta: "Pending review", color: "rose" }
        ].map(m => (
          <Card key={m.label} className="enterprise-card p-6 border-none bg-white dark:bg-slate-900 shadow-sm">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{m.label}</div>
            <div className="text-3xl font-black text-slate-900 dark:text-white mb-1">{m.value}</div>
            <div className="text-xs text-slate-500 font-bold">{m.delta}</div>
          </Card>
        ))}
      </div>

      <Card className="enterprise-card border-none bg-white dark:bg-slate-900 overflow-hidden shadow-xl">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-4 justify-between items-center">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <Input className="pl-12 h-12 rounded-xl border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50" placeholder="Search institutions, deans, or domains..." />
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="h-12 px-6 rounded-xl border-slate-100 dark:border-slate-800 gap-2 font-bold">
              <Filter className="size-4" /> Filter
            </Button>
            <Button variant="outline" className="h-12 px-6 rounded-xl border-slate-100 dark:border-slate-800 gap-2 font-bold">
              Export CRM
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="px-8 py-5">Institution</th>
                <th className="px-8 py-5">Decision Maker</th>
                <th className="px-8 py-5">Stage</th>
                <th className="px-8 py-5">Expected Value</th>
                <th className="px-8 py-5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                { name: "Stanford University", contact: "Dr. Richard Han", stage: "Contracting", value: "$840k", status: "indigo" },
                { name: "University of Toronto", contact: "Sarah McLellan", stage: "Pilot Phase", value: "$240k", status: "emerald" },
                { name: "MIT", contact: "Leo Sterling", stage: "Discovery", value: "$1.2M", status: "blue" },
                { name: "IIT Bombay", contact: "Prof. Vikram Das", stage: "Proposal", value: "$180k", status: "rose" }
              ].map((lead) => (
                <tr key={lead.name} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors group cursor-pointer">
                  <td className="px-8 py-6">
                    <div className="text-sm font-black text-slate-900 dark:text-white">{lead.name}</div>
                    <div className="text-xs text-slate-500 font-medium italic">Higher Ed • Tier 1</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-sm font-bold text-slate-700 dark:text-slate-300">{lead.contact}</div>
                    <div className="text-xs text-slate-400 font-medium">Dean of Student Affairs</div>
                  </td>
                  <td className="px-8 py-6">
                    <Badge className={`bg-${lead.status}-50 dark:bg-${lead.status}-900/30 text-${lead.status}-600 dark:text-${lead.status}-400 border-none font-black text-[10px] uppercase tracking-widest px-3 py-1`}>
                      {lead.stage}
                    </Badge>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-sm font-black text-slate-900 dark:text-white">{lead.value}</div>
                    <div className="text-xs text-slate-400 font-medium">Annual Recurring</div>
                  </td>
                  <td className="px-8 py-6">
                    <Button variant="ghost" size="sm" className="group-hover:text-indigo-600 font-black gap-2">
                      View Proposal <ArrowUpRight className="size-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

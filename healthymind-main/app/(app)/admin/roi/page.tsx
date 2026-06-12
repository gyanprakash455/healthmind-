"use client";

import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { 
  TrendingUp, 
  ShieldCheck, 
  Users, 
  Heart, 
  Clock, 
  Download,
  AlertCircle,
  BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from "recharts";

const impactData = [
  { month: "Jan", crisis: 12, engagement: 45, outcomes: 60 },
  { month: "Feb", crisis: 8, engagement: 52, outcomes: 65 },
  { month: "Mar", crisis: 15, engagement: 58, outcomes: 72 },
  { month: "Apr", crisis: 5, engagement: 64, outcomes: 78 },
  { month: "May", crisis: 3, engagement: 75, outcomes: 85 },
];

const efficiencyData = [
  { category: "Manual Triage", hours: 120, color: "#94a3b8" },
  { category: "MindCampus AI", hours: 14, color: "#8b5cf6" },
];

export default function ROIDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Institutional ROI</h1>
          <p className="text-slate-500">Measuring clinical outcomes and operational impact.</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
          <Download className="size-4" /> Download Impact Report
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard 
          label="Risk Prevented" 
          value="84%" 
          detail="Early detections resulting in successful warm handoffs." 
          icon={<ShieldCheck className="size-4 text-emerald-500" />}
        />
        <MetricCard 
          label="Engagement Growth" 
          value="+125%" 
          detail="Increase in student wellness check-ins vs last semester." 
          icon={<TrendingUp className="size-4 text-indigo-500" />}
        />
        <MetricCard 
          label="Clinical Efficiency" 
          value="8.5x" 
          detail="Reduction in triage administrative time per case." 
          icon={<Clock className="size-4 text-amber-500" />}
        />
        <MetricCard 
          label="Student Retention" 
          value="94%" 
          detail="Retention rate for students using MindCampus support." 
          icon={<Heart className="size-4 text-rose-500" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Crisis Mitigation Trend</h3>
              <p className="text-sm text-slate-500">Direct correlation between engagement and risk reduction.</p>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700 border-none">Trending Positive</Badge>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={impactData}>
                <defs>
                  <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOutcomes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="engagement" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorEngagement)" />
                <Area type="monotone" dataKey="outcomes" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorOutcomes)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex gap-4">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-indigo-500" />
              <span className="text-xs font-medium text-slate-600">Student Engagement</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-slate-600">Successful Outcomes</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900">Efficiency Gains: Triage Hours</h3>
            <p className="text-sm text-slate-500">Monthly administrative time saved through AI-assisted triage.</p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={efficiencyData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="category" type="category" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} width={100} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="hours" radius={[0, 8, 8, 0]} barSize={40}>
                  {efficiencyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-indigo-50 p-4 rounded-2xl flex items-start gap-3 mt-4 border border-indigo-100">
            <AlertCircle className="size-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="text-sm text-indigo-900 leading-relaxed">
              <strong>Insight:</strong> Automated triage is saving your counseling team roughly <strong>106 hours per month</strong>, equivalent to 2.5 full-time staff members.
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Outcome Distribution</h3>
          <div className="space-y-4">
            {[
              { label: "Stable / Recovered", value: 68, color: "bg-emerald-500" },
              { label: "Active Support", value: 24, color: "bg-indigo-500" },
              { label: "Escalated to Clinical", value: 8, color: "bg-amber-500" },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-slate-500">{item.label}</span>
                  <span className="text-slate-900">{item.value}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={cn("h-full", item.color)} style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
        
        <Card className="p-6 lg:col-span-2 bg-[linear-gradient(135deg,#4f46e5,#3730a3)] text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-2xl font-bold mb-4">Total Value Generated</h3>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-indigo-100 text-sm mb-1 uppercase font-bold tracking-widest">Student Life Cycle Value</p>
                <p className="text-4xl font-black">$1.2M+</p>
                <p className="mt-2 text-xs text-indigo-200">Based on prevented withdrawals and improved academic success.</p>
              </div>
              <div>
                <p className="text-indigo-100 text-sm mb-1 uppercase font-bold tracking-widest">Operational Savings</p>
                <p className="text-4xl font-black">$450k</p>
                <p className="mt-2 text-xs text-indigo-200">Estimated annual savings in administrative overhead.</p>
              </div>
            </div>
            <Button variant="outline" className="mt-8 bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white">
              View Detailed ROI Methodology
            </Button>
          </div>
          <BarChart3 className="absolute -bottom-4 -right-4 size-48 text-white/10" />
        </Card>
      </div>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-1 text-xs font-bold", className)}>
      {children}
    </span>
  );
}

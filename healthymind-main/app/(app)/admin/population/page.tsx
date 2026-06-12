import { Card } from "@/components/ui/card";
import { Activity, Download, ArrowUpRight, ArrowDownRight, Users, TrendingUp, AlertOctagon, UploadCloud, Mail, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PopulationChart } from "@/components/dashboard/population-chart";
import { AdminUtilizationChart } from "@/components/dashboard/admin-utilization-chart";
import { AdminCrisisChart } from "@/components/dashboard/admin-crisis-chart";

export default function PopulationHealthPage() {
  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <Activity className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Population Health</h1>
            <p className="text-sm text-[var(--muted)]">Macroscopic campus trends and intervention efficacy</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select className="h-10 rounded-full border border-[var(--border)] bg-white/50 px-4 text-sm outline-none focus:border-[var(--brand)]/50 focus:ring-1 focus:ring-[var(--brand)]/50 transition-all">
            <option>Last 30 Days</option>
            <option>Fall Semester</option>
            <option>Spring Semester</option>
            <option>Year to Date</option>
          </select>
          <Button size="sm" variant="secondary" className="rounded-full h-10 gap-2 bg-white/50">
            <Download className="size-4" />
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--muted)] text-sm">Active Students</h3>
            <Users className="size-4 text-[var(--muted)]" />
          </div>
          <p className="mt-4 text-3xl font-semibold">4,281</p>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <ArrowUpRight className="size-3" /> 12% increase this semester
          </div>
        </Card>
        
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--muted)] text-sm">Campus Sentiment</h3>
            <Activity className="size-4 text-[var(--muted)]" />
          </div>
          <p className="mt-4 text-3xl font-semibold">6.4 <span className="text-sm text-[var(--muted)] font-normal">/ 10</span></p>
          <div className="mt-2 flex items-center gap-1 text-xs text-amber-600 font-medium">
            <ArrowDownRight className="size-3" /> 0.2 drop during midterms
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--muted)] text-sm">Resource Utilization</h3>
            <TrendingUp className="size-4 text-[var(--muted)]" />
          </div>
          <p className="mt-4 text-3xl font-semibold">12.4k</p>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <ArrowUpRight className="size-3" /> CBT worksheets most active
          </div>
        </Card>

        <Card className="p-5 border-[var(--brand)]/30 bg-[linear-gradient(135deg,rgba(46,111,104,0.05),rgba(46,111,104,0.15))]">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--foreground)] text-sm">Crisis Escalations</h3>
            <AlertOctagon className="size-4 text-rose-500" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-rose-600">14</p>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <ArrowDownRight className="size-3" /> -3 compared to last month
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* CSV Import Widget */}
        <Card className="p-6 flex flex-col items-center justify-center border-dashed border-2 bg-slate-50/50 hover:bg-slate-50 transition-colors text-center cursor-pointer">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 mb-4">
            <UploadCloud className="size-6" />
          </div>
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Student CSV Import</h3>
          <p className="text-xs text-[var(--muted)] mt-2 max-w-[200px]">Drag and drop your roster CSV to auto-provision accounts.</p>
          <Button variant="outline" size="sm" className="mt-4 rounded-full">Select File</Button>
        </Card>

        {/* Bulk Invite Widget */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Mail className="size-5 text-[var(--muted)]" />
              <h3 className="font-semibold text-sm">Bulk Invites</h3>
            </div>
            <p className="text-xs text-[var(--muted)] mb-4">Send customized onboarding emails to a specific cohort or department.</p>
            <select className="w-full text-sm rounded-lg border border-[var(--border)] p-2 outline-none mb-3 bg-transparent">
              <option>All Unregistered Students</option>
              <option>Engineering Dept</option>
              <option>First-Year Cohort</option>
            </select>
          </div>
          <Button size="sm" className="w-full rounded-full">Send Invites</Button>
        </Card>

        {/* Cohort & Department Management */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Tags className="size-5 text-[var(--muted)]" />
              <h3 className="font-semibold text-sm">Semester Cohorts</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[var(--foreground)]">Fall 2026</span>
                <span className="text-[var(--muted)] text-xs">1,204 members</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[var(--foreground)]">Spring 2026</span>
                <span className="text-[var(--muted)] text-xs">1,180 members</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[var(--foreground)]">Grad & Alumni</span>
                <span className="text-[var(--muted)] text-xs">845 members</span>
              </div>
            </div>
          </div>
          <Button variant="secondary" size="sm" className="w-full rounded-full mt-4">Manage Cohorts</Button>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold">Intervention Efficacy</h3>
              <p className="text-sm text-[var(--muted)]">Correlation between app usage and clinical improvement</p>
            </div>
            <select className="text-sm border-none bg-transparent font-medium outline-none">
              <option>vs PHQ-9 Scores</option>
              <option>vs GAD-7 Scores</option>
            </select>
          </div>
          
          <div className="space-y-6">
             <div>
               <div className="flex justify-between text-sm mb-2">
                 <span className="font-medium text-[var(--foreground)]">High Journal Engagement (&gt;3 entries/wk)</span>
                 <span className="text-emerald-600 font-medium">28% improvement</span>
               </div>
               <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                 <div className="h-full bg-emerald-500 rounded-full" style={{ width: '72%' }}></div>
               </div>
             </div>

             <div>
               <div className="flex justify-between text-sm mb-2">
                 <span className="font-medium text-[var(--foreground)]">CBT Worksheet Completion</span>
                 <span className="text-emerald-600 font-medium">34% improvement</span>
               </div>
               <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                 <div className="h-full bg-[var(--brand)] rounded-full" style={{ width: '85%' }}></div>
               </div>
             </div>

             <div>
               <div className="flex justify-between text-sm mb-2">
                 <span className="font-medium text-[var(--foreground)]">Mood Logging Only (Minimal Interaction)</span>
                 <span className="text-slate-500 font-medium">4% improvement</span>
               </div>
               <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                 <div className="h-full bg-slate-300 rounded-full" style={{ width: '25%' }}></div>
               </div>
             </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-1">Demographic Risk Flags</h3>
          <p className="text-sm text-[var(--muted)] mb-6">Identified cohorts showing elevated distress</p>

          <div className="space-y-4">
             <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-50 border border-rose-100">
                <div>
                   <h4 className="font-semibold text-rose-900 text-sm">First-Year Students</h4>
                   <p className="text-xs text-rose-700/70 mt-0.5">Average sentiment dropped to 4.2</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-rose-200 flex items-center justify-center text-rose-700 font-bold text-xs">
                  High
                </div>
             </div>

             <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 border border-amber-100">
                <div>
                   <h4 className="font-semibold text-amber-900 text-sm">Pre-Med Track</h4>
                   <p className="text-xs text-amber-700/70 mt-0.5">22% increase in GAD-7 scores</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-amber-200 flex items-center justify-center text-amber-700 font-bold text-xs">
                  Med
                </div>
             </div>

             <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                   <h4 className="font-semibold text-slate-700 text-sm">On-Campus Housing</h4>
                   <p className="text-xs text-slate-500 mt-0.5">Metrics stable. No immediate flags.</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-xs">
                  Low
                </div>
             </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mt-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-lg font-semibold">Resource Utilization Distribution</h3>
              <p className="text-sm text-[var(--muted)]">Breakdown of platform feature usage</p>
            </div>
          </div>
          <AdminUtilizationChart />
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-lg font-semibold">Crisis Escalations & Resolutions</h3>
              <p className="text-sm text-[var(--muted)]">Status of active and resolved interventions</p>
            </div>
          </div>
          <AdminCrisisChart />
        </Card>
      </div>

      <div className="mt-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Longitudinal Clinical Assessment Trends</h3>
              <p className="text-sm text-[var(--muted)]">Average campus-wide scores for PHQ-9 and GAD-7 across the academic year.</p>
            </div>
          </div>
          <PopulationChart />
        </Card>
      </div>
    </div>
  );
}

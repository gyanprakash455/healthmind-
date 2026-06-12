import { Button } from "@/components/ui/button";
import { Activity } from "lucide-react";
import { DynamicChartGrid, ChartConfig } from "@/components/dashboard/dynamic-chart-grid";
import { BurnoutKPI } from "@/components/counselor/burnout-kpi";
import { CaseloadFilters } from "@/components/counselor/caseload-filters";
import { RiskQueueTable } from "@/components/counselor/risk-queue-table";
import { StudentTable } from "@/components/dashboard/student-table";
import { CounselorParameterChart } from "@/components/dashboard/counselor-parameter-chart";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cn } from "@/lib/utils";

// --- Enterprise Design System Primitives ---
import { 
  EnterpriseContainer, 
  EnterpriseCard, 
  EnterpriseGrid, 
  EnterpriseHeading 
} from "@/components/ui/enterprise";

const counselorCharts: ChartConfig[] = [
  {
    id: "clinic_telemetry",
    type: "line",
    title: "Clinic Telemetry",
    description: "Active sessions and overall load monitoring.",
    metrics: [
      { key: "sessions", name: "Active Sessions", color: "#6366f1", min: 0, max: 15 },
      { key: "load", name: "System Load", color: "#f43f5e", min: 10, max: 80 },
    ],
    intervalMs: 2500
  },
  {
    id: "triage_severity",
    type: "bar",
    title: "Triage Severity",
    description: "Incoming cases by risk classification.",
    metrics: [
      { key: "high", name: "High/Critical", color: "#f43f5e", min: 0, max: 5 },
      { key: "low", name: "Low/Med", color: "#0ea5e9", min: 2, max: 12 },
    ],
    intervalMs: 4000
  },
  {
    id: "resolution_time",
    type: "area",
    title: "Resolution Velocity",
    description: "Avg minutes to close active cases.",
    metrics: [
      { key: "time", name: "Avg Mins", color: "#8b5cf6", min: 15, max: 45 },
    ],
    intervalMs: 3000
  }
];

async function getCounselorData() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [kpiRes, studentsRes] = await Promise.all([
    supabase.from("counselor_kpis").select("*").eq("counselor_id", user.id).single(),
    supabase.from("profiles").select("*").eq("counselor_id", user.id).order("last_seen", { ascending: false })
  ]);

  return {
    kpi: kpiRes.data || { active_cases: 0, high_priority: 0, scheduled: 0 },
    students: studentsRes.data || []
  };
}

export default async function CounselorPage() {
  const data = await getCounselorData();
  if (!data) redirect("/auth/sign-in");

  return (
    <EnterpriseContainer className="py-12 space-y-12 pb-32">
      {/* Header Section */}
      <section>
        <EnterpriseHeading 
          title="Clinical Command Center" 
          subtitle="Governing active caseloads, institutional risk, and clinical intervention efficacy."
          badge="Live Status: Active"
        />
        
        <EnterpriseGrid cols={3}>
          {[
            { label: "Open Cases", val: data.kpi.active_cases, color: "indigo" },
            { label: "High Priority", val: data.kpi.high_priority, color: "rose" },
            { label: "Scheduled", val: data.kpi.scheduled, color: "emerald" }
          ].map(kpi => (
            <EnterpriseCard key={kpi.label} className="p-10 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{kpi.label}</div>
                <div className={cn(
                  "text-5xl font-black mb-4",
                  kpi.color === "indigo" && "text-indigo-600",
                  kpi.color === "rose" && "text-rose-600",
                  kpi.color === "emerald" && "text-emerald-600"
                )}>
                  {kpi.val}
                </div>
              </div>
              <p className="text-xs font-medium text-slate-500 italic">Updated real-time</p>
            </EnterpriseCard>
          ))}
        </EnterpriseGrid>
      </section>

      {/* Analytics Section */}
      <section>
        <EnterpriseCard className="p-10">
          <DynamicChartGrid 
            title="Operational Telemetry" 
            description="Monitoring real-time clinical health signals across the institutional node."
            charts={counselorCharts} 
          />
        </EnterpriseCard>
      </section>

      {/* Efficacy Mapping */}
      <section>
        <EnterpriseCard className="p-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
            <EnterpriseHeading 
              title="Intervention Efficacy" 
              subtitle="Parameter mapping of session volume vs clinical improvement delta."
              className="mb-0"
            />
            <Button variant="outline" className="h-12 px-8 rounded-xl font-black gap-3 border-slate-200 dark:border-slate-800" asChild>
              <a href="/wellness">
                <Activity className="size-5" />
                Wellness Library
              </a>
            </Button>
          </div>
          <div className="h-[400px]">
            <CounselorParameterChart />
          </div>
        </EnterpriseCard>
      </section>

      {/* Caseload Management */}
      <section className="space-y-8">
        <BurnoutKPI />
        
        <EnterpriseCard className="p-10">
           <EnterpriseHeading 
              title="Risk Queue" 
              subtitle="Prioritized institutional signals requiring immediate clinical triage."
              badge="Critical"
           />
           <RiskQueueTable />
        </EnterpriseCard>

        <div className="pt-8">
           <EnterpriseHeading 
              title="Assigned Caseload" 
              subtitle="Governing student progress and clinical severity across your active queue."
           />
           <div className="space-y-8">
              <CaseloadFilters />
              <EnterpriseCard className="p-0 overflow-hidden border-slate-100 dark:border-slate-800">
                 <StudentTable students={data.students} />
              </EnterpriseCard>
           </div>
        </div>
      </section>
    </EnterpriseContainer>
  );
}

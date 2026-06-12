import { Card } from "@/components/ui/card";
import { Stethoscope, AlertTriangle, ArrowUpRight, ArrowDownRight, Minus, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AssessmentsChart } from "@/components/dashboard/assessments-chart";
import { CounselorSeverityChart } from "@/components/dashboard/counselor-severity-chart";
import { CounselorReferralChart } from "@/components/dashboard/counselor-referral-chart";

const assessments = [
  {
    id: "a1",
    studentName: "Alex Chen",
    assessmentType: "PHQ-9",
    score: 18,
    maxScore: 27,
    severity: "Moderately Severe",
    date: "Today, 9:00 AM",
    trend: "worsening",
    scoreChange: "+4",
  },
  {
    id: "a2",
    studentName: "Sarah Jenkins",
    assessmentType: "GAD-7",
    score: 12,
    maxScore: 21,
    severity: "Moderate",
    date: "Yesterday, 2:30 PM",
    trend: "improving",
    scoreChange: "-3",
  },
  {
    id: "a3",
    studentName: "Michael Rodriguez",
    assessmentType: "PHQ-9",
    score: 4,
    maxScore: 27,
    severity: "Minimal",
    date: "Oct 24, 11:15 AM",
    trend: "stable",
    scoreChange: "0",
  },
  {
    id: "a4",
    studentName: "Emily Zhao",
    assessmentType: "PHQ-9",
    score: 21,
    maxScore: 27,
    severity: "Severe",
    date: "Oct 22, 4:00 PM",
    trend: "worsening",
    scoreChange: "+2",
  },
];

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case "Severe":
    case "Moderately Severe":
      return "bg-rose-100 text-rose-700 border-rose-200";
    case "Moderate":
      return "bg-amber-100 text-amber-700 border-amber-200";
    default:
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }
};

const getTrendIcon = (trend: string) => {
  switch (trend) {
    case "worsening":
      return <ArrowUpRight className="size-3 text-rose-600" />;
    case "improving":
      return <ArrowDownRight className="size-3 text-emerald-600" />;
    default:
      return <Minus className="size-3 text-slate-400" />;
  }
};

export default function AssessmentsPage() {
  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <Stethoscope className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Clinical Assessments</h1>
            <p className="text-sm text-[var(--muted)]">Review recent PHQ-9 and GAD-7 submissions</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted)]" />
            <input 
              type="text" 
              placeholder="Search students..." 
              className="h-10 w-full sm:w-64 rounded-full border border-[var(--border)] bg-white/50 pl-10 pr-4 text-sm outline-none focus:border-[var(--brand)]/50 focus:ring-1 focus:ring-[var(--brand)]/50 transition-all"
            />
          </div>
          <Button variant="secondary" size="sm" className="rounded-full h-10 gap-2 bg-white/50">
            <Filter className="size-4" />
            Filter
          </Button>
          <Button size="sm" className="rounded-full h-10">Send Assessment</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-5 border-l-4 border-l-rose-500">
          <div className="flex items-center gap-3">
            <AlertTriangle className="size-5 text-rose-500" />
            <h3 className="font-semibold">Action Required</h3>
          </div>
          <p className="mt-2 text-sm text-[var(--muted)]">2 students scored in the severe range this week.</p>
        </Card>
        <Card className="p-5">
          <h3 className="font-semibold text-[var(--muted)] text-sm">Average PHQ-9 (Caseload)</h3>
          <p className="mt-2 text-2xl font-semibold">11.4 <span className="text-sm font-normal text-[var(--muted)]">/ 27</span></p>
          <div className="mt-1 flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <ArrowDownRight className="size-3" /> 1.2 points from last month
          </div>
          <AssessmentsChart />
        </Card>
        <Card className="p-5">
          <h3 className="font-semibold text-[var(--muted)] text-sm">Completion Rate</h3>
          <p className="mt-2 text-2xl font-semibold">84%</p>
          <div className="mt-1 flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <ArrowUpRight className="size-3" /> 4% higher than average
          </div>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Caseload Severity Distribution</h3>
            <p className="text-sm text-[var(--muted)]">Current risk levels across assigned students</p>
          </div>
          <CounselorSeverityChart />
        </Card>

        <Card className="p-5">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">External Referral Outcomes</h3>
            <p className="text-sm text-[var(--muted)]">Success rates for specialized care transfers</p>
          </div>
          <CounselorReferralChart />
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-[var(--border)] px-6 py-4 bg-white/40">
          <h2 className="font-semibold text-[var(--foreground)]">Recent Submissions</h2>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {assessments.map((assessment) => (
            <div key={assessment.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 hover:bg-white/60 transition-colors">
              
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/10 text-sm font-bold text-[var(--brand)]">
                  {assessment.studentName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--foreground)]">{assessment.studentName}</h3>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{assessment.date}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                <div>
                  <p className="text-xs text-[var(--muted)] mb-1">Assessment</p>
                  <Badge className="font-medium bg-slate-50">{assessment.assessmentType}</Badge>
                </div>
                
                <div>
                  <p className="text-xs text-[var(--muted)] mb-1">Score</p>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">{assessment.score}</span>
                    <span className="text-xs text-[var(--muted)]">/ {assessment.maxScore}</span>
                    <div className="flex items-center gap-0.5 ml-1 bg-white border rounded-full px-1.5 py-0.5">
                      {getTrendIcon(assessment.trend)}
                      <span className="text-[10px] font-medium">{assessment.scoreChange}</span>
                    </div>
                  </div>
                </div>

                <div className="sm:w-32">
                  <p className="text-xs text-[var(--muted)] mb-1">Severity</p>
                  <Badge className={getSeverityColor(assessment.severity)}>{assessment.severity}</Badge>
                </div>

                <Button variant="secondary" size="sm" className="rounded-full mt-2 sm:mt-0">Review</Button>
              </div>

            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

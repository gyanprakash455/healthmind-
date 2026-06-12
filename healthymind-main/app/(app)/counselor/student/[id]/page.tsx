import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { User, Activity, AlertTriangle, CheckCircle2, MessageSquare, ClipboardEdit, PhoneForwarded, ShieldAlert } from "lucide-react";
import { mockStudents } from "@/lib/mock-data";
import { StudentStressLine } from "@/components/dashboard/student-stress-line";
import { StudentSkillsRadar } from "@/components/dashboard/student-skills-radar";
import { PatientTimeline } from "@/components/counselor/patient-timeline";
import { SecureNotes } from "@/components/counselor/secure-notes";
import { SmartSchedule } from "@/components/counselor/smart-schedule";
import { AutoFollowUp } from "@/components/counselor/auto-followup";
import { SessionTemplates } from "@/components/counselor/session-templates";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CounselorActionButtons } from "@/components/counselor/counselor-action-buttons";

import { assignExercisesToStudent } from "@/lib/wellness/actions";
import { TenantGuard } from "@/lib/security/tenant-guard";


export default async function StudentProfilePage({ params }: { params: { id: string } }) {
  const student = mockStudents.find(s => s.id === params.id);
  
  if (!student) {
    notFound();
  }

  // Simulated algorithm score
  let score = 50;
  if (student.severity === "Critical") score += 40;
  else if (student.severity === "High") score += 25;
  else if (student.severity === "Medium") score += 10;
  if (student.progress === "New") score += 5;
  score += (student.id.length % 5);
  score = Math.min(score, 99);

  const { tenantId } = await TenantGuard.fromSession();
  const handleAssign = assignExercisesToStudent.bind(null, student.id, tenantId ?? "");


  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-[var(--muted)]">
            <User className="size-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">{student.name}</h1>
            <p className="text-sm text-[var(--muted)]">ID: {student.id} • Assigned: Dr. Jenkins</p>
          </div>
        </div>
        <CounselorActionButtons studentId={student.id} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Left Column: Telemetry & Notes */}
        <div className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--muted)]">Risk Score</p>
                <p className={`mt-1 text-3xl font-bold ${score >= 80 ? 'text-red-600' : score >= 60 ? 'text-amber-600' : 'text-emerald-600'}`}>{score}</p>
              </div>
              <Activity className={`size-8 opacity-20 ${score >= 80 ? 'text-red-600' : score >= 60 ? 'text-amber-600' : 'text-emerald-600'}`} />
            </Card>
            <Card className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--muted)]">Status</p>
                <p className="mt-1 text-lg font-bold text-[var(--foreground)]">{student.progress}</p>
              </div>
              <CheckCircle2 className="size-8 text-slate-400 opacity-20" />
            </Card>
            <Card className="p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--muted)]">Last Active</p>
                <p className="mt-1 text-lg font-bold text-[var(--foreground)]">{student.lastUpdated}</p>
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Live Biometric & Stress Telemetry</h3>
            <div className="h-[250px] w-full">
              <StudentStressLine />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Clinical Intervention Notes (SOAP)</h3>
              <Button variant="ghost" size="sm" className="h-8 gap-2 text-[var(--brand)]">
                <ClipboardEdit className="size-4" /> Add Note
              </Button>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-xs font-semibold text-[var(--muted)]">Oct 24, 2026 • 2:15 PM</p>
                  <Badge className="bg-transparent text-[var(--foreground)] border-[var(--border)]">Follow-up</Badge>
                </div>
                <p className="text-sm leading-relaxed text-[var(--foreground)]">
                  <strong>S:</strong> Student reported feeling "overwhelmed" by upcoming midterms. Mentioned sleep disruption.<br/>
                  <strong>O:</strong> Telemetry indicates sustained stress spikes during evening hours.<br/>
                  <strong>A:</strong> Mild acute anxiety related to academic pressure. No immediate crisis flags.<br/>
                  <strong>P:</strong> Assigned CBT worksheet for test anxiety. Scheduled check-in for next Tuesday.
                </p>
              </div>
              
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-xs font-semibold text-amber-800/70">Oct 20, 2026 • 9:40 AM</p>
                  <Badge className="bg-amber-100 text-amber-700 border-amber-200">Initial Triage</Badge>
                </div>
                <p className="text-sm leading-relaxed text-amber-900/90">
                  Initial contact made after system flagged rapid succession of negative journal entries. Student agreed to a brief chat. Safety assessment completed; denied SI/HI.
                </p>
              </div>
            </div>
            <div className="mt-4">
              <SecureNotes />
            </div>
          </Card>
        </div>

        {/* Right Column: Traits & Escalation */}
        <div className="grid gap-6 content-start">
          <Card className="p-6 border-rose-200 bg-rose-50/50">
            <h3 className="font-semibold text-rose-900 mb-2 flex items-center gap-2">
              <AlertTriangle className="size-4" /> Current Situation
            </h3>
            <p className="text-sm text-rose-800/90 leading-relaxed">{student.situation}</p>
            <div className="mt-4 border-t border-rose-200 pt-3">
              <SmartSchedule />
              <AutoFollowUp />
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Patient Timeline</h3>
            <PatientTimeline />
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Resilience Profile</h3>
            <div className="h-[200px] w-full flex items-center justify-center">
              <StudentSkillsRadar />
            </div>
            <SessionTemplates />
          </Card>

          <Card className="p-6 bg-slate-900 text-slate-50 border-slate-800">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <ShieldAlert className="size-4 text-rose-500" /> Escalation Protocols
            </h3>
            <div className="space-y-3">
              <Button variant="secondary" className="w-full justify-start bg-slate-800 hover:bg-slate-700 text-slate-200 border-none">
                Dispatch Wellness Check
              </Button>
              <Button variant="secondary" className="w-full justify-start bg-slate-800 hover:bg-slate-700 text-slate-200 border-none">
                Notify Academic Dean
              </Button>
              <Button variant="secondary" className="w-full justify-start bg-slate-800 hover:bg-slate-700 text-slate-200 border-none">
                Send Crisis Hotline Text
              </Button>
            </div>
            <p className="text-xs text-slate-400 mt-4 leading-relaxed">
              Use these protocols only when immediate risk of harm is identified. All actions are logged to the audit trail.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

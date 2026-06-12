import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Flag, AlertTriangle, CheckCircle2 } from "lucide-react";

const flags = [
  { id: "f1", student: "Sam Peterson", type: "Safety Risk", trigger: "AI detected language indicating self-harm ideation during chat session.", severity: "Critical", raised: "15 mins ago", resolved: false },
  { id: "f2", student: "Alex Johnson", type: "Academic Crisis", trigger: "Student reported complete inability to attend classes for the past two weeks.", severity: "High", raised: "2 hours ago", resolved: false },
  { id: "f3", student: "Jordan Lee", type: "Financial Distress", trigger: "Student mentioned considering withdrawal from university due to financial pressure.", severity: "Medium", raised: "1 day ago", resolved: true },
];

const severityColors: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High: "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
};

export default function FlagsPage() {
  const activeFlags = flags.filter(f => !f.resolved);

  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50">
          <Flag className="size-5 text-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-[var(--foreground)]">Flag Review</h1>
          <p className="text-sm text-[var(--muted)]">Review safety and risk flags raised by the AI or students</p>
        </div>
      </div>

      {activeFlags.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
          <AlertTriangle className="size-5 text-red-500 shrink-0" />
          <p className="text-sm font-medium text-red-700">{activeFlags.length} unresolved flag{activeFlags.length > 1 ? "s" : ""} require your immediate attention.</p>
        </div>
      )}

      <div className="grid gap-4">
        {flags.map((flag) => (
          <Card key={flag.id} className={`p-6 ${flag.resolved ? "opacity-60" : ""}`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-[var(--foreground)]">{flag.student}</p>
                  {!flag.resolved && <Badge className={severityColors[flag.severity]}>{flag.severity}</Badge>}
                  <Badge className="bg-slate-100 text-slate-600 border-slate-200">{flag.type}</Badge>
                  {flag.resolved && (
                    <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                      <CheckCircle2 className="size-3" /> Resolved
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--muted)] italic">"{flag.trigger}"</p>
                <p className="text-xs text-[var(--muted)]">Raised: {flag.raised}</p>
              </div>
              {!flag.resolved && (
                <div className="flex gap-2 shrink-0">
                  <Button variant="secondary" size="sm" className="rounded-full text-xs h-8">Acknowledge</Button>
                  <Button size="sm" className="rounded-full text-xs h-8">Mark Resolved</Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShieldAlert, TrendingDown, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

interface AlertRow {
  id: string;
  user_id: string;
  severity: string;
  vector: string;
  reason: string;
  status: string;
  created_at: string;
}

const SEV_COLORS: Record<string, string> = {
  CRITICAL: "bg-red-100 text-red-700 border-red-200",
  HIGH: "bg-rose-100 text-rose-700 border-rose-200",
  MEDIUM: "bg-amber-100 text-amber-700 border-amber-200",
  LOW: "bg-slate-100 text-slate-600 border-slate-200",
};

const SEV_ORDER = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

export function RiskQueueTable() {
  const { success } = useToast();
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [ackingId, setAckingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/emotion/history?range=7d")
      .then(() => {})
      .catch(() => {});

    // Fetch open alerts from triage priority endpoint
    fetch("/api/triage/priority")
      .then(r => r.json())
      .then(d => {
        if (d.ok && d.queue) {
          const mapped = d.queue.map((q: any) => ({
            id: q.id,
            user_id: q.student_id,
            severity: q.severity?.toUpperCase() ?? "MEDIUM",
            vector: "triage",
            reason: `Score: ${q.priority_score?.toFixed(0) ?? "N/A"}`,
            status: q.status ?? "active",
            created_at: q.created_at,
          }));
          setAlerts(mapped);
        }
      })
      .catch(() => {
        // Fallback demo data
        setAlerts([
          { id: "demo-1", user_id: "u1", severity: "CRITICAL", vector: "checkin", reason: "Score 18, stress 92", status: "open", created_at: new Date().toISOString() },
          { id: "demo-2", user_id: "u2", severity: "HIGH", vector: "text_analysis", reason: "Crisis keywords detected", status: "open", created_at: new Date().toISOString() },
          { id: "demo-3", user_id: "u3", severity: "MEDIUM", vector: "checkin", reason: "Score 38, declining trend", status: "open", created_at: new Date().toISOString() },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAck = async (id: string) => {
    setAckingId(id);
    try {
      await fetch(`/api/emotion/alerts/${id}/ack`, { method: "PATCH" });
      setAlerts(prev => prev.filter(a => a.id !== id));
      success("Alert acknowledged");
    } catch {} finally { setAckingId(null); }
  };

  const sorted = [...alerts].sort((a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity));

  return (
    <Card className="p-5 mt-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
          <ShieldAlert className="size-4" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[var(--foreground)]">Emotion Risk Queue</h3>
          <p className="text-xs text-[var(--muted)]">Students flagged by the inference system</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />)}</div>
      ) : !sorted.length ? (
        <div className="rounded-xl border border-dashed p-6 text-center text-sm text-[var(--muted)]">
          <CheckCircle2 className="size-6 mx-auto mb-2 text-emerald-400" />
          No active risk alerts. All students are within safe thresholds.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-[var(--muted)] border-b">
                <th className="text-left py-2 pr-3 font-medium">Student</th>
                <th className="text-left py-2 pr-3 font-medium">Severity</th>
                <th className="text-left py-2 pr-3 font-medium">Source</th>
                <th className="text-left py-2 pr-3 font-medium">Reason</th>
                <th className="text-left py-2 pr-3 font-medium">Time</th>
                <th className="text-right py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sorted.map(alert => (
                <tr key={alert.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 pr-3 font-medium text-[var(--foreground)]">{alert.user_id.slice(0, 8)}…</td>
                  <td className="py-3 pr-3"><Badge className={SEV_COLORS[alert.severity]}>{alert.severity}</Badge></td>
                  <td className="py-3 pr-3 text-[var(--muted)]">{alert.vector}</td>
                  <td className="py-3 pr-3 text-[var(--muted)] max-w-[200px] truncate">{alert.reason}</td>
                  <td className="py-3 pr-3 text-[var(--muted)] text-xs">{new Date(alert.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                  <td className="py-3 text-right">
                    <Button size="sm" variant="outline" className="rounded-full text-xs h-7"
                      onClick={() => handleAck(alert.id)} disabled={ackingId === alert.id}>
                      {ackingId === alert.id ? <Loader2 className="size-3 animate-spin" /> : "Acknowledge"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

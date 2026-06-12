import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, ShieldAlert, Key, User, FileText } from "lucide-react";

export default function AuditLogsPage() {
  const logs = [
    { id: "log_1", action: "Exported Population CSV", actor: "Dr. A. Jenkins", role: "Clinical Director", time: "2 mins ago", ip: "192.168.1.14", severity: "medium", icon: FileText },
    { id: "log_2", action: "Failed Login Attempt (x5)", actor: "Unknown", role: "Unauthenticated", time: "14 mins ago", ip: "45.22.11.9", severity: "high", icon: ShieldAlert },
    { id: "log_3", action: "Generated API Key", actor: "S. Smith", role: "IT Admin", time: "1 hour ago", ip: "192.168.1.42", severity: "low", icon: Key },
    { id: "log_4", action: "Viewed Student Profile (Alex Johnson)", actor: "J. Carter", role: "Counselor", time: "3 hours ago", ip: "192.168.1.18", severity: "low", icon: User },
  ];

  return (
    <div className="max-w-6xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Security Audit Logs</h1>
          <p className="mt-2 text-[var(--muted)]">Immutable record of data access and system modifications.</p>
        </div>
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <Input className="pl-9 rounded-full bg-white border-slate-200" placeholder="Search logs by IP, Actor, or Action..." />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold">Event / Action</th>
                <th className="px-6 py-4 font-semibold">Actor</th>
                <th className="px-6 py-4 font-semibold">IP Address</th>
                <th className="px-6 py-4 font-semibold">Timestamp</th>
                <th className="px-6 py-4 font-semibold text-right">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-md ${log.severity === 'high' ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                        <log.icon className="size-4" />
                      </div>
                      <span className="font-medium text-slate-900">{log.action}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-900">{log.actor}</span>
                      <span className="text-xs text-slate-500">{log.role}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-500">{log.ip}</td>
                  <td className="px-6 py-4 text-slate-500">{log.time}</td>
                  <td className="px-6 py-4 text-right">
                    <Badge className={
                      log.severity === 'high' ? 'border-rose-200 bg-rose-50 text-rose-700' :
                      log.severity === 'medium' ? 'border-amber-200 bg-amber-50 text-amber-700' :
                      'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }>
                      {log.severity.toUpperCase()}
                    </Badge>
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

import { StudentCase } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AiSummaryButton } from "@/components/dashboard/ai-summary-button";
import Link from "next/link";

export function StudentTable({ students }: { students: StudentCase[] }) {
  const getSeverityBadge = (severity: StudentCase["severity"]) => {
    switch (severity) {
      case "Critical":
        return <Badge className="border-red-200 bg-red-100 text-red-700">Critical</Badge>;
      case "High":
        return <Badge className="border-orange-200 bg-orange-100 text-orange-700">High</Badge>;
      case "Medium":
        return <Badge className="border-amber-200 bg-amber-100 text-amber-700">Medium</Badge>;
      case "Low":
        return <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700">Low</Badge>;
      default:
        return <Badge>{severity}</Badge>;
    }
  };

  return (
    <div className="w-full min-w-0">
      <div className="grid gap-3 md:hidden">
        {students.map((student) => (
          <div key={student.id} className="surface rounded-[20px] border border-[var(--border)] p-4 shadow-[var(--shadow-soft)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-[var(--foreground)]">{student.name}</p>
                <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">{student.situation}</p>
                <AiSummaryButton studentName={student.name} situation={student.situation} />
              </div>
              <div className="shrink-0">{getSeverityBadge(student.severity)}</div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-[var(--muted)]">
              <div>
                <p className="font-semibold uppercase tracking-wider">Progress</p>
                <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{student.progress}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider">Updated</p>
                <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{student.lastUpdated}</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" className="mt-4 h-9 w-full rounded-full text-xs shadow-sm" asChild>
              <Link href={`/counselor/student/${student.id}` as any}>Review Case</Link>
            </Button>
          </div>
        ))}
      </div>

      <div className="surface hidden w-full overflow-hidden rounded-[24px] border border-[var(--border)] shadow-[var(--shadow-soft)] md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm text-[var(--foreground)]">
            <thead className="border-b border-[var(--border)] bg-slate-50/50 text-xs uppercase tracking-wider text-[var(--muted)]">
              <tr>
                <th className="px-6 py-4 font-semibold">Student Name</th>
                <th className="px-6 py-4 font-semibold">Situation</th>
                <th className="px-6 py-4 font-semibold">Severity</th>
                <th className="px-6 py-4 font-semibold">Progress</th>
                <th className="px-6 py-4 font-semibold">Last Updated</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] bg-white/50">
              {students.map((student) => (
                <tr key={student.id} className="transition-colors hover:bg-white/80">
                  <td className="whitespace-nowrap px-6 py-4 font-semibold text-[var(--foreground)]">{student.name}</td>
                  <td className="max-w-[250px] px-6 py-4 font-medium text-[var(--muted)]">
                    <p className="truncate">{student.situation}</p>
                    <AiSummaryButton studentName={student.name} situation={student.situation} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">{getSeverityBadge(student.severity)}</td>
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-[var(--muted)]">{student.progress}</td>
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-[var(--muted)]">{student.lastUpdated}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <Button variant="secondary" size="sm" className="h-8 rounded-full text-xs shadow-sm" asChild>
                      <Link href={`/counselor/student/${student.id}` as any}>Review Case</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

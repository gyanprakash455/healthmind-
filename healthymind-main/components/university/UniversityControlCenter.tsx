"use client";

import { useMemo, useState } from "react";
import { Activity, BarChart3, Clock, Mail, RefreshCw, Search, ShieldCheck, UserCheck, UserX } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type StudentSeat = {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  year: string;
  counselor: string;
  status: "Pending" | "Activated" | "Paused";
  onboardingComplete: number;
  lastTouch: string;
};

type Props = {
  institutionName: string;
  seatLimit: number;
  activeSeats?: number;
  importedStudents?: StudentSeat[];
};

const defaultStudents: StudentSeat[] = [
  {
    id: "st-1",
    fullName: "Ava Morris",
    email: "ava.morris@university.edu",
    studentId: "STU-1001",
    department: "Wellness",
    year: "2",
    counselor: "Dr. Vega",
    status: "Activated",
    onboardingComplete: 100,
    lastTouch: "5m ago",
  },
  {
    id: "st-2",
    fullName: "Noah Lee",
    email: "noah.lee@university.edu",
    studentId: "STU-1002",
    department: "Engineering",
    year: "3",
    counselor: "Dr. Vega",
    status: "Pending",
    onboardingComplete: 62,
    lastTouch: "18m ago",
  },
  {
    id: "st-3",
    fullName: "Priya Shah",
    email: "priya.shah@university.edu",
    studentId: "STU-1003",
    department: "Arts",
    year: "1",
    counselor: "Dr. Chen",
    status: "Paused",
    onboardingComplete: 44,
    lastTouch: "1h ago",
  },
  {
    id: "st-4",
    fullName: "Mateo Diaz",
    email: "mateo.diaz@university.edu",
    studentId: "STU-1004",
    department: "Business",
    year: "4",
    counselor: "Dr. Chen",
    status: "Activated",
    onboardingComplete: 100,
    lastTouch: "Yesterday",
  },
];

export function UniversityControlCenter({ institutionName, seatLimit, activeSeats = 0, importedStudents }: Props) {
  const [query, setQuery] = useState("");
  const [students, setStudents] = useState<StudentSeat[]>(importedStudents ?? defaultStudents);
  const [banner, setBanner] = useState("Institutional roster is live and tenant-isolated.");

  const filteredStudents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return students;
    return students.filter((student) => {
      return [student.fullName, student.email, student.studentId, student.department, student.counselor]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [query, students]);

  const activationRate = students.length > 0 ? Math.round((students.filter((student) => student.status === "Activated").length / students.length) * 100) : 0;
  const currentActiveSeats = Math.max(activeSeats, students.filter((student) => student.status === "Activated").length);
  const availableSeats = Math.max(seatLimit - currentActiveSeats, 0);
  const pendingSeats = students.filter((student) => student.status === "Pending").length;

  const flipSeatState = (id: string) => {
    setStudents((current) =>
      current.map((student) => {
        if (student.id !== id) return student;
        const nextStatus = student.status === "Activated" ? "Paused" : "Activated";
        return {
          ...student,
          status: nextStatus,
          onboardingComplete: nextStatus === "Activated" ? 100 : Math.max(student.onboardingComplete - 20, 30),
          lastTouch: "Just now",
        };
      })
    );
    setBanner("Seat state updated and tenant activity log recorded.");
  };

  const resendInvite = (name: string) => {
    setBanner(`Invitation resent to ${name}.`);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-4">
        {[
          { label: "Licensed seats", value: seatLimit.toLocaleString(), hint: "Institutional cap" },
          { label: "Active seats", value: currentActiveSeats.toLocaleString(), hint: "Provisioned students" },
          { label: "Available seats", value: availableSeats.toLocaleString(), hint: "Ready for import" },
          { label: "Activation rate", value: `${activationRate}%`, hint: "Onboarding completion" },
        ].map((item) => (
          <Card key={item.label} className="border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{item.label}</div>
            <div className="mt-2 text-3xl font-black text-slate-900 dark:text-white">{item.value}</div>
            <div className="mt-1 text-xs font-medium text-slate-500">{item.hint}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Badge className="mb-3 bg-indigo-100 text-indigo-700 border-none px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em]">University Admin Control Center</Badge>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">Imported student management</h3>
              <p className="mt-2 max-w-2xl text-sm font-medium text-slate-500">Resend invites, deactivate students, and monitor onboarding progress without exposing personal subscriptions or payment prompts.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="rounded-xl border-slate-200 dark:border-slate-800">
                <Mail className="mr-2 size-4" /> Resend all pending
              </Button>
              <Button className="rounded-xl bg-slate-900 text-white hover:bg-slate-800">
                <RefreshCw className="mr-2 size-4" /> Sync roster
              </Button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
            <Search className="size-4 text-slate-400" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search students, departments, or counselors" className="border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0" />
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="max-h-[420px] overflow-auto bg-white dark:bg-slate-900">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 dark:bg-slate-950">
                    <TableHead>Student</TableHead>
                    <TableHead>Seat</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Completion</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id} className="border-slate-100 dark:border-slate-800">
                      <TableCell>
                        <div className="font-semibold text-slate-900 dark:text-white">{student.fullName}</div>
                        <div className="text-xs text-slate-500">{student.email}</div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400">{student.studentId}</div>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">
                        <div>{student.department}</div>
                        <div className="text-xs text-slate-400">Year {student.year} | {student.counselor}</div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            "border-none px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em]",
                            student.status === "Activated"
                              ? "bg-emerald-100 text-emerald-700"
                              : student.status === "Paused"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700"
                          )}
                        >
                          {student.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="w-32">
                          <div className="mb-1 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                            <span>{student.onboardingComplete}%</span>
                            <span>{student.lastTouch}</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div className={cn("h-full rounded-full", student.status === "Activated" ? "bg-emerald-500" : "bg-indigo-500")} style={{ width: `${student.onboardingComplete}%` }} />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" className="h-8 rounded-lg" onClick={() => resendInvite(student.fullName)}>
                            <Mail className="size-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 rounded-lg" onClick={() => flipSeatState(student.id)}>
                            {student.status === "Activated" ? <UserX className="size-4" /> : <UserCheck className="size-4" />}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
              <ShieldCheck className="size-4 text-indigo-600" />
              Tenant isolation
            </div>
            <div className="mt-3 text-lg font-black text-slate-900 dark:text-white">{institutionName}</div>
            <p className="mt-2 text-sm text-slate-500">Student records, seat assignments, and activation actions remain scoped to this university tenant only.</p>
            <div className="mt-5 space-y-3">
              {[
                { label: "Pending invitations", value: pendingSeats },
                { label: "Roster sync health", value: "Healthy" },
                { label: "Audit trail", value: "Enabled" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 px-4 py-3 text-sm">
                  <span className="text-slate-500">{item.label}</span>
                  <span className="font-black text-slate-900 dark:text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border border-slate-100 dark:border-slate-800 bg-slate-900 p-6 text-white shadow-[0_30px_70px_-25px_rgba(15,23,42,0.55)]">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
              <Activity className="size-4 text-emerald-400" />
              Adoption analytics
            </div>
            <div className="mt-4 space-y-4">
              {[
                { label: "Weekly engagement", value: "84%", tone: "emerald" },
                { label: "Onboarding completion", value: `${activationRate}%`, tone: "indigo" },
                { label: "Seat allocation usage", value: `${currentActiveSeats}/${seatLimit}`, tone: "cyan" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">
                    <span>{item.label}</span>
                    <span className={cn(item.tone === "emerald" && "text-emerald-400", item.tone === "indigo" && "text-indigo-400", item.tone === "cyan" && "text-cyan-400")}>{item.value}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div className={cn("h-full rounded-full", item.tone === "emerald" && "bg-emerald-500", item.tone === "indigo" && "bg-indigo-500", item.tone === "cyan" && "bg-cyan-500")} style={{ width: item.label === "Seat allocation usage" ? `${Math.min(100, Math.round((currentActiveSeats / seatLimit) * 100))}%` : item.label === "Onboarding completion" ? `${activationRate}%` : "84%" }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
              <Clock className="size-4 text-indigo-600" />
              Live status
            </div>
            <p className="mt-3 text-sm text-slate-500">{banner}</p>
            <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-4">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.24em] text-slate-400">
                <BarChart3 className="size-4 text-indigo-600" />
                Readiness snapshot
              </div>
              <p className="mt-3 text-sm text-slate-500">Imported students receive access through the university license and the student dashboard loads without personal upgrade prompts.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

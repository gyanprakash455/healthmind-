"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Download, FileUp, ShieldCheck, Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { isConsumerEmailDomain } from "@/lib/validation";

type RosterRow = {
  full_name: string;
  email: string;
  student_id: string;
  password?: string;
  department?: string;
  year?: string;
  counselor?: string;
};

type FailedRow = RosterRow & {
  rowNumber: number;
  reasons: string[];
};

type ParsedRoster = {
  headers: string[];
  validRows: RosterRow[];
  failedRows: FailedRow[];
  summary: {
    total: number;
    valid: number;
    failed: number;
    duplicateCount: number;
    domainRejected: number;
    seatOverflow: boolean;
  };
};

type ImportResponse = {
  success?: boolean;
  message?: string;
  stats?: {
    success?: number;
    skipped?: number;
    failed?: number;
    activated?: number;
  };
  errorCsv?: string;
  onboardingLinks?: string[];
};

type Props = {
  institutionName: string;
  seatLimit: number;
  allowedDomains: string[];
  className?: string;
  /** Default: tenant admin import. Use `/api/for-universities/roster-import` on marketing intake. */
  importUrl?: string;
  onImported?: (response: ImportResponse) => void;
};

const REQUIRED_HEADERS = ["full_name", "email", "password"];
const OPTIONAL_HEADERS = ["student_id", "department", "year", "counselor"];

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "_").replace(/"/g, "");
}

function splitCsvLine(line: string) {
  return line.split(",").map((segment) => segment.trim().replace(/^"|"$/g, ""));
}

function escapeCsv(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function buildTemplate() {
  return [
    REQUIRED_HEADERS.concat(OPTIONAL_HEADERS).join(","),
    'Ava Morris,ava.morris@university.edu,SecurePass123!',
    'Noah Lee,noah.lee@university.edu,SecurePass456!',
  ].join("\n");
}

function generateStudentId(email: string, index: number) {
  const emailPrefix = email.split("@")[0]?.slice(0, 3).toUpperCase() || "STU";
  const timestamp = Date.now();
  return `STU-${emailPrefix}-${timestamp}-${index}`;
}

function buildErrorCsv(rows: FailedRow[]) {
  const lines = ["row_number,full_name,email,student_id,password,department,year,counselor,reasons"];
  for (const row of rows) {
    lines.push(
      [
        row.rowNumber,
        row.full_name,
        row.email,
        row.student_id,
        row.password ?? "",
        row.department ?? "",
        row.year ?? "",
        row.counselor ?? "",
        row.reasons.join("; "),
      ]
        .map((value) => escapeCsv(String(value)))
        .join(",")
    );
  }
  return lines.join("\n");
}

function parseRoster(text: string, allowedDomains: string[], seatLimit: number): ParsedRoster {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const headers = lines.length > 0 ? splitCsvLine(lines[0]).map(normalizeHeader) : [];
  const missingRequired = REQUIRED_HEADERS.filter((header) => !headers.includes(header));

  if (!lines.length) {
    return {
      headers: [],
      validRows: [],
      failedRows: [],
      summary: { total: 0, valid: 0, failed: 0, duplicateCount: 0, domainRejected: 0, seatOverflow: false },
    };
  }

  const seenEmails = new Set<string>();
  const seenStudentIds = new Set<string>();
  const validRows: RosterRow[] = [];
  const failedRows: FailedRow[] = [];
  let duplicateCount = 0;
  let domainRejected = 0;

  for (let index = 1; index < lines.length; index += 1) {
    const rowNumber = index + 1;
    const values = splitCsvLine(lines[index]);
    const row: Record<string, string> = {};

    headers.forEach((header, headerIndex) => {
      row[header] = values[headerIndex] ?? "";
    });

    const current: RosterRow = {
      full_name: row.full_name?.trim() ?? "",
      email: row.email?.trim().toLowerCase() ?? "",
      password: row.password?.trim() || undefined,
      student_id: row.student_id?.trim() || generateStudentId(row.email?.trim().toLowerCase() ?? "", index),
      department: row.department?.trim() || undefined,
      year: row.year?.trim() || undefined,
      counselor: row.counselor?.trim() || undefined,
    };

    const reasons: string[] = [];
    if (missingRequired.length > 0) {
      reasons.push(`Missing required column(s): ${missingRequired.join(", ")}`);
    }
    if (!current.full_name) reasons.push("Missing full name");
    if (!current.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email)) {
      reasons.push("Invalid email");
    }
    if (!current.password) reasons.push("Missing password");

    const emailDomain = current.email.split("@")[1] ?? "";
    const normalizedAllowedDomains = allowedDomains.map((domain) => domain.toLowerCase().trim()).filter(Boolean);
    const domainAllowed =
      normalizedAllowedDomains.length === 0
        ? true
        : isConsumerEmailDomain(emailDomain) ||
          normalizedAllowedDomains.some(
            (domain) => emailDomain === domain || emailDomain.endsWith(`.${domain}`) || emailDomain.endsWith(domain)
          );

    if (!domainAllowed) {
      reasons.push("Use an approved institutional email domain");
      domainRejected += 1;
    }

    if (seenEmails.has(current.email)) {
      reasons.push("Duplicate email in file");
      duplicateCount += 1;
    }
    if (seenStudentIds.has(current.student_id)) {
      reasons.push("Duplicate student ID in file");
      duplicateCount += 1;
    }

    if (reasons.length > 0) {
      failedRows.push({ ...current, rowNumber, reasons });
      continue;
    }

    seenEmails.add(current.email);
    seenStudentIds.add(current.student_id);
    validRows.push(current);
  }

  const seatOverflow = validRows.length > seatLimit;
  if (seatOverflow) {
    const overflowRows = validRows.splice(seatLimit);
    overflowRows.forEach((row, offset) => {
      failedRows.push({
        ...row,
        rowNumber: lines.length - overflowRows.length + offset,
        reasons: ["Seat limit overflow"],
      });
    });
  }

  return {
    headers,
    validRows,
    failedRows,
    summary: {
      total: Math.max(lines.length - 1, 0),
      valid: validRows.length,
      failed: failedRows.length,
      duplicateCount,
      domainRejected,
      seatOverflow,
    },
  };
}

export function UniversityRosterImport({
  institutionName,
  seatLimit,
  allowedDomains,
  className,
  importUrl = "/api/tenant/seats/import",
  onImported,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [draft, setDraft] = useState<ParsedRoster | null>(null);
  const [status, setStatus] = useState<"idle" | "preview" | "uploading" | "done" | "error">("idle");
  const [response, setResponse] = useState<ImportResponse | null>(null);
  const [message, setMessage] = useState<string>("");

  const allowedDomainLabel = useMemo(() => {
    if (allowedDomains.length === 0) return "Set an institutional domain to enable strict validation.";
    return allowedDomains.join(", ");
  }, [allowedDomains]);

  const handleFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setStatus("error");
      setMessage("Please upload a CSV roster.");
      return;
    }

    const text = await file.text();
    const parsed = parseRoster(text, allowedDomains, seatLimit);
    setSelectedFile(file);
    setDraft(parsed);
    setStatus("preview");
    setResponse(null);
    setMessage(
      parsed.summary.valid === 0
        ? "No valid rows found. Please fix the CSV and try again."
        : parsed.summary.failed > 0
        ? `${parsed.summary.valid} valid rows ready. ${parsed.summary.failed} rows flagged (will be skipped).`
        : "Roster validated and ready for provisioning."
    );
  };

  const handleImport = async () => {
    if (!selectedFile || !draft) return;
    if (draft.validRows.length === 0) {
      setStatus("error");
      setMessage("No valid rows to provision. Fix the flagged issues and try again.");
      return;
    }

    setStatus("uploading");
    setMessage("Provisioning student access and seat assignments...");

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("institutionName", institutionName);
    formData.append("seatLimit", String(seatLimit));
    formData.append("allowedDomains", allowedDomains.join(","));

    try {
      const res = await fetch(importUrl, {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as ImportResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || data.message || "Import failed");
      }

      setResponse(data);
      setStatus("done");
      setMessage(data.message || "Provisioning completed.");
      onImported?.(data);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Provisioning failed.");
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([buildTemplate()], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "university-student-roster-template.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const downloadErrors = () => {
    if (!draft?.failedRows.length) return;
    const blob = new Blob([buildErrorCsv(draft.failedRows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${institutionName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "university"}-import-errors.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className={cn("border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden", className)}>
      <div className="flex flex-col gap-4 border-b border-slate-100 dark:border-slate-800 p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge className="mb-3 bg-indigo-100 text-indigo-700 border-none px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em]">CSV Student Import</Badge>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">Upload students for {institutionName}</h3>
            <p className="mt-2 max-w-2xl text-sm font-medium text-slate-500 dark:text-slate-400">
              Drag and drop a roster, validate against institutional domains, then provision accounts, seat assignments, and onboarding links in one pass.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="h-10 rounded-xl border-slate-200 dark:border-slate-800" onClick={downloadTemplate}>
              <Download className="mr-2 size-4" /> CSV Template
            </Button>
            <Button className="h-10 rounded-xl bg-slate-900 text-white hover:bg-slate-800" onClick={handleImport} disabled={!draft || draft.validRows.length === 0 || status === "uploading"}>
              <Upload className="mr-2 size-4" /> Provision Students
            </Button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {[
            { label: "Seat Limit", value: `${seatLimit}`, hint: "Licensed seats available" },
            { label: "Allowed Domain(s)", value: allowedDomains.length > 0 ? `${allowedDomains.length}` : "0", hint: allowedDomainLabel },
            { label: "Access Source", value: `Provided by ${institutionName}`, hint: "No personal subscription prompts" },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-4">
              <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{item.label}</div>
              <div className="mt-2 text-lg font-black text-slate-900 dark:text-white">{item.value}</div>
              <div className="mt-1 text-xs font-medium text-slate-500">{item.hint}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[1.15fr_0.85fr] lg:p-8">
        <div className="space-y-6">
          <div
            className={cn(
              "rounded-[2rem] border-2 border-dashed p-8 text-center transition-colors",
              status === "preview" || status === "uploading" || status === "done"
                ? "border-indigo-200 bg-indigo-50/30 dark:border-indigo-500/30 dark:bg-indigo-950/10"
                : "border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/60"
            )}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const droppedFile = event.dataTransfer.files?.[0];
              if (droppedFile) {
                void handleFile(droppedFile);
              }
            }}
          >
            <FileUp className="mx-auto size-10 text-indigo-600" />
            <h4 className="mt-4 text-lg font-black text-slate-900 dark:text-white">Drop roster CSV here</h4>
            <p className="mt-2 text-sm text-slate-500">Required columns: full_name, email, password. Optional: student_id, department, year, counselor. Institutional domain checks apply when a domain is set.</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button variant="outline" className="rounded-xl border-slate-200 dark:border-slate-800" onClick={downloadTemplate}>
                Download template
              </Button>
              <Button className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700" onClick={() => fileInputRef.current?.click()}>
                Choose CSV file
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  void handleFile(file);
                }
              }}
            />
            {selectedFile ? <div className="mt-4 text-xs font-bold uppercase tracking-[0.24em] text-slate-400">{selectedFile.name}</div> : null}
          </div>

          {draft ? (
            <Card className="border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="size-4 text-indigo-600" />
                    <h4 className="text-sm font-black uppercase tracking-[0.24em] text-slate-500">Import preview</h4>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{draft.summary.valid} ready, {draft.summary.failed} flagged rows.</p>
                </div>
                <div className="flex gap-2">
                  <Badge className="bg-emerald-50 text-emerald-700 border-none px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em]">{draft.summary.valid} valid</Badge>
                  <Badge className="bg-rose-50 text-rose-700 border-none px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em]">{draft.summary.failed} failed</Badge>
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="max-h-[320px] overflow-auto bg-white dark:bg-slate-900">
                  <table className="min-w-full text-left text-sm">
                    <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Student ID</th>
                        <th className="px-4 py-3">Department</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {draft.validRows.slice(0, 5).map((row) => (
                        <tr key={`${row.student_id}-${row.email}`} className="border-t border-slate-100 dark:border-slate-800">
                          <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{row.full_name}</td>
                          <td className="px-4 py-3 text-slate-500">{row.email}</td>
                          <td className="px-4 py-3 text-slate-500">{row.student_id}</td>
                          <td className="px-4 py-3 text-slate-500">{row.department || "—"}</td>
                          <td className="px-4 py-3"><Badge className="bg-emerald-50 text-emerald-700 border-none">Ready</Badge></td>
                        </tr>
                      ))}
                      {draft.failedRows.slice(0, 3).map((row) => (
                        <tr key={`${row.student_id}-${row.rowNumber}`} className="border-t border-slate-100/70 bg-rose-50/50 dark:border-slate-800 dark:bg-rose-950/10">
                          <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{row.full_name || "—"}</td>
                          <td className="px-4 py-3 text-slate-500">{row.email || "—"}</td>
                          <td className="px-4 py-3 text-slate-500">{row.student_id || "—"}</td>
                          <td className="px-4 py-3 text-slate-500">{row.department || "—"}</td>
                          <td className="px-4 py-3"><Badge className="bg-rose-100 text-rose-700 border-none">Flagged</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>
          ) : null}
        </div>

        <div className="space-y-4">
          <Card className="border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/70 p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-indigo-600" />
              <h4 className="text-sm font-black uppercase tracking-[0.24em] text-slate-500">Validation engine</h4>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-white dark:bg-slate-900 px-4 py-3 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">University email domains</span>
                <span className="font-black text-slate-900 dark:text-white">{allowedDomains.length > 0 ? "Enforced" : "Pending"}</span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-white dark:bg-slate-900 px-4 py-3 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Duplicate detection</span>
                <span className="font-black text-slate-900 dark:text-white">File-level + seat-aware</span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-white dark:bg-slate-900 px-4 py-3 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Seat validation</span>
                <span className="font-black text-slate-900 dark:text-white">{seatLimit} max</span>
              </div>
            </div>
          </Card>

          <Card className="border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/70 p-6">
            <h4 className="text-sm font-black uppercase tracking-[0.24em] text-slate-500">Import summary</h4>
            <div className="mt-4 space-y-3 text-sm">
              {[
                { label: "Rows in file", value: draft?.summary.total ?? 0 },
                { label: "Valid rows", value: draft?.summary.valid ?? 0 },
                { label: "Failed rows", value: draft?.summary.failed ?? 0 },
                { label: "Duplicate hits", value: draft?.summary.duplicateCount ?? 0 },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800/70 pb-2 last:border-b-0 last:pb-0">
                  <span className="text-slate-500">{item.label}</span>
                  <span className="font-black text-slate-900 dark:text-white">{item.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.24em] text-slate-400">
                <AlertTriangle className="size-4 text-amber-500" />
                Compliance note
              </div>
              <p className="mt-3 text-sm text-slate-500">Imported students inherit university-provided access and do not see personal upgrade or payment prompts.</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" className="rounded-xl border-slate-200 dark:border-slate-800" onClick={() => fileInputRef.current?.click()}>
                Pick another file
              </Button>
              <Button variant="ghost" className="rounded-xl" onClick={downloadErrors} disabled={!draft?.failedRows.length}>
                Export error CSV
              </Button>
            </div>
          </Card>

          <Card className="border border-slate-100 dark:border-slate-800 bg-slate-900 p-6 text-white shadow-[0_30px_70px_-25px_rgba(15,23,42,0.55)]">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
              <CheckCircle2 className="size-4 text-emerald-400" />
              Secure provisioning
            </div>
            <p className="mt-4 text-sm text-slate-300">Each successful row creates a student account, assigns the seat to this tenant, and generates an onboarding link tied to the university license.</p>
            <div className="mt-6 space-y-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
              <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3">1. Account creation</div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3">2. Seat assignment + audit log</div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3">3. Student dashboard access</div>
            </div>
          </Card>

          {response ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/60 dark:bg-emerald-950/20 p-6">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-4" />
                  <h4 className="text-sm font-black uppercase tracking-[0.24em]">Provisioning complete</h4>
                </div>
                <p className="mt-3 text-sm text-emerald-900/80 dark:text-emerald-100/80">{response.message}</p>
                {response.onboardingLinks?.length ? (
                  <p className="mt-3 text-xs font-bold text-emerald-800/80 dark:text-emerald-200/80">{response.onboardingLinks.length} onboarding link(s) generated.</p>
                ) : null}
              </Card>
            </motion.div>
          ) : null}
        </div>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 p-6 lg:px-8 lg:py-5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold uppercase tracking-[0.24em] text-slate-400">
          <span>University-only provisioning flow</span>
          <span>{message}</span>
        </div>
      </div>
    </Card>
  );
}

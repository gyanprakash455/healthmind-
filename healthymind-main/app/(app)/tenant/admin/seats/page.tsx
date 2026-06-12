import { ShieldCheck } from "lucide-react";
import { UniversityControlCenter } from "@/components/university/UniversityControlCenter";
import { UniversityRosterImport } from "@/components/university/UniversityRosterImport";

export const metadata = {
  title: "Tenant Admin - University Seats",
};

export default function TenantAdminSeatsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-slate-950">
              <ShieldCheck className="size-5" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">University seat administration</h1>
            <p className="mt-2 max-w-2xl text-sm font-medium text-slate-500">Manage imported students, seat allocation, activation state, invitation resend, and institutional analytics inside the university tenant only.</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3 text-right dark:bg-slate-950">
            <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Workflow scope</div>
            <div className="mt-1 text-sm font-black text-slate-900 dark:text-white">University tenant only</div>
          </div>
        </div>
      </div>

      <UniversityControlCenter institutionName="Mumbai University" seatLimit={2400} activeSeats={1374} />

      <UniversityRosterImport institutionName="Mumbai University" seatLimit={2400} allowedDomains={["mumbaiuniversity.edu"]} />
    </div>
  );
}
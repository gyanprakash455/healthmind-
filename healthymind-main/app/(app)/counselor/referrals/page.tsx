import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GitMerge, User, Building } from "lucide-react";

const referrals = [
  { id: "r1", student: "Alex Johnson", from: "Student Self-Report", to: "External Therapist", reason: "Severe burnout requiring specialist intervention", date: "Today, 2:14 PM", status: "Pending" },
  { id: "r2", student: "Chris Evans", from: "Counselor: J. Carter", to: "Grief Counseling Group", reason: "Bereavement support needed after family loss", date: "Yesterday", status: "Accepted" },
  { id: "r3", student: "Sam Peterson", from: "Crisis Hotline", to: "On-campus Psychiatry", reason: "Panic attack follow-up, medication evaluation required", date: "2 days ago", status: "In Review" },
];

const statusColors: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700 border-amber-200",
  Accepted: "bg-emerald-100 text-emerald-700 border-emerald-200",
  "In Review": "bg-blue-100 text-blue-700 border-blue-200",
};

export default function ReferralsPage() {
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <GitMerge className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Context-Rich Referrals</h1>
            <p className="text-sm text-[var(--muted)]">Track and manage student referrals to internal and external support</p>
          </div>
        </div>
        <Button size="sm" className="rounded-full">New Referral</Button>
      </div>

      <div className="grid gap-4">
        {referrals.map((ref) => (
          <Card key={ref.id} className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="size-4 text-[var(--muted)]" />
                  <p className="font-semibold text-[var(--foreground)]">{ref.student}</p>
                  <Badge className={statusColors[ref.status]}>{ref.status}</Badge>
                </div>
                <p className="text-sm text-[var(--muted)] italic">"{ref.reason}"</p>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                  <Building className="size-3" />
                  <span>{ref.from} → {ref.to}</span>
                </div>
                <p className="text-xs text-[var(--muted)]">{ref.date}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="secondary" size="sm" className="rounded-full text-xs h-8">View Details</Button>
                <Button size="sm" className="rounded-full text-xs h-8">Update Status</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

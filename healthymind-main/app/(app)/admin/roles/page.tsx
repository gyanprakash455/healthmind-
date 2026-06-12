import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserCog, Plus, Mail } from "lucide-react";
import { SsoConfig } from "@/components/admin/sso-config";

const staff = [
  { id: "u1", name: "Dr. Janet Carter", email: "j.carter@northfield.edu", role: "Counselor", status: "Active", lastLogin: "Today" },
  { id: "u2", name: "Prof. Marcus Webb", email: "m.webb@northfield.edu", role: "Counselor", status: "Active", lastLogin: "Yesterday" },
  { id: "u3", name: "Sarah Admin", email: "s.admin@northfield.edu", role: "Admin", status: "Active", lastLogin: "Today" },
  { id: "u4", name: "Dr. Priya Nair", email: "p.nair@northfield.edu", role: "Counselor", status: "Inactive", lastLogin: "2 weeks ago" },
];

const roleColors: Record<string, string> = {
  Admin: "bg-blue-100 text-blue-700 border-blue-200",
  Counselor: "bg-purple-100 text-purple-700 border-purple-200",
};

export default function RolesPage() {
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <UserCog className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Role Management</h1>
            <p className="text-sm text-[var(--muted)]">Manage staff accounts, roles, and access permissions</p>
          </div>
        </div>
        <Button size="sm" className="rounded-full gap-2">
          <Plus className="size-4" />
          Invite Staff
        </Button>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-[var(--border)] px-6 py-4">
          <h2 className="font-semibold text-[var(--foreground)]">Staff Members</h2>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {staff.map((member) => (
            <div key={member.id} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-white/60 transition-colors">
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/10 text-sm font-bold text-[var(--brand)]">
                  {member.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--foreground)] truncate">{member.name}</p>
                  <p className="text-xs text-[var(--muted)] flex items-center gap-1 truncate">
                    <Mail className="size-3 shrink-0" />
                    {member.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Badge className={roleColors[member.role]}>{member.role}</Badge>
                <Badge className={member.status === "Active" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}>
                  {member.status}
                </Badge>
                <p className="text-xs text-[var(--muted)] hidden sm:block">{member.lastLogin}</p>
                <Button variant="secondary" size="sm" className="rounded-full text-xs h-8">Manage</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <div className="mt-4">
        <SsoConfig />
      </div>
    </div>
  );
}

"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCheck, Shield, Users } from "lucide-react";

export function RoleManagement() {
  const roles = [
    { name: "Clinical Director", count: 2, access: "Full Platform Access" },
    { name: "Counselor", count: 18, access: "Caseload & Analytics" },
    { name: "IT Administrator", count: 3, access: "Tenant Settings Only" },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <UserCheck className="size-5 text-indigo-500" />
          <h3 className="font-semibold text-slate-900">RBAC Configuration</h3>
        </div>
        <Button size="sm" variant="outline">Manage Roles</Button>
      </div>
      <div className="space-y-3">
        {roles.map((role, i) => (
          <div key={i} className="flex justify-between items-center p-3 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3">
              <Shield className="size-4 text-slate-400" />
              <div>
                <p className="text-sm font-semibold text-slate-900">{role.name}</p>
                <p className="text-xs text-slate-500">{role.access}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded-full">
              <Users className="size-3" /> {role.count}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

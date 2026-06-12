"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Webhook, Plus } from "lucide-react";

export function WebhookConfig() {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Webhook className="size-5 text-indigo-500" />
          <h3 className="font-semibold text-slate-900">Webhook Endpoints</h3>
        </div>
        <Button size="sm" variant="outline" className="h-8 gap-2"><Plus className="size-3" /> Add Endpoint</Button>
      </div>
      <div className="space-y-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-900">Student Sync (SIS)</span>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">Active</span>
          </div>
          <Input value="https://api.northfield.edu/webhooks/mindcampus/sync" readOnly className="h-8 text-xs font-mono bg-white text-slate-500" />
          <p className="text-xs text-slate-400 mt-2">Triggers on: student.created, student.updated</p>
        </div>
      </div>
    </Card>
  );
}

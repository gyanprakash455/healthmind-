"use client";

import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Flag } from "lucide-react";

export function FeatureFlags() {
  const flags = [
    { id: "ff_ai_memory", name: "Persistent AI Memory", desc: "Allow AI to remember past session context.", enabled: true },
    { id: "ff_beta_ui", name: "Beta Dashboard UI", desc: "Enable the new V2 student dashboard layout.", enabled: false },
    { id: "ff_clinical_triage", name: "Auto-Triage Queue", desc: "Algorithmically sort counselor queue by risk.", enabled: true },
    { id: "ff_gamification", name: "Mood Streaks", desc: "Show daily login streaks to students.", enabled: true },
    { id: "ff_action_layer", name: "Advanced Action Layer", desc: "Enable interactive triggers for admins and counselors.", enabled: true },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-6">
        <Flag className="size-5 text-indigo-500" />
        <h3 className="font-semibold text-slate-900">Feature Flags (Beta)</h3>
      </div>
      <div className="space-y-4">
        {flags.map((flag) => (
          <div key={flag.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
            <div>
              <p className="font-medium text-slate-900 text-sm">{flag.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{flag.desc}</p>
            </div>
            <Switch defaultChecked={flag.enabled} />
          </div>
        ))}
      </div>
    </Card>
  );
}

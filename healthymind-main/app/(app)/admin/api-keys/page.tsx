"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Key, Copy, Plus } from "lucide-react";
import { useState } from "react";

export default function ApiKeysPage() {
  const [keys, setKeys] = useState([
    { id: "key_1", name: "SIS Integration (Production)", prefix: "mc_live_8f92...", created: "Oct 12, 2026", lastUsed: "2 mins ago" },
    { id: "key_2", name: "LMS Webhook Testing", prefix: "mc_test_3a1b...", created: "Oct 15, 2026", lastUsed: "Never" },
  ]);

  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (id: string) => {
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">API Keys</h1>
          <p className="mt-2 text-[var(--muted)]">Manage secret keys for integrating MindCampus with your campus infrastructure.</p>
        </div>
        <Button className="rounded-full gap-2 bg-slate-900 hover:bg-slate-800 text-white">
          <Plus className="size-4" /> Generate New Key
        </Button>
      </div>

      <div className="grid gap-4">
        {keys.map((k) => (
          <Card key={k.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Key className="size-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{k.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-mono">{k.prefix}</code>
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-indigo-600" onClick={() => handleCopy(k.id)}>
                    {copied === k.id ? <span className="text-[10px] font-bold text-emerald-600">Copied!</span> : <Copy className="size-3" />}
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:items-end text-sm text-slate-500">
              <p>Created: {k.created}</p>
              <p>Last Used: {k.lastUsed}</p>
              <Button variant="link" className="text-rose-600 px-0 h-auto mt-2 sm:mt-1">Revoke Key</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

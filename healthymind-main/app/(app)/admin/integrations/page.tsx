"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Globe, 
  Video, 
  MessageSquare, 
  BookOpen, 
  Slack, 
  Webhook, 
  Plus, 
  Settings2,
  CheckCircle2
} from "lucide-react";

export default function IntegrationsHubPage() {
  const integrations = [
    { id: "google", name: "Google Workspace", type: "Identity & Docs", icon: <Globe className="size-5" />, status: "connected" },
    { id: "zoom", name: "Zoom", type: "Video Counseling", icon: <Video className="size-5" />, status: "connected" },
    { id: "teams", name: "Microsoft Teams", type: "Collaboration", icon: <Video className="size-5" />, status: "available" },
    { id: "moodle", name: "Moodle", type: "LMS Sync", icon: <BookOpen className="size-5" />, status: "available" },
    { id: "slack", name: "Slack", type: "Alerts & Chat", icon: <Slack className="size-5" />, status: "available" },
    { id: "webhook", name: "Generic Webhook", type: "Data Sync", icon: <Webhook className="size-5" />, status: "available" },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 shadow-sm">
            <Plus className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Integrations Hub</h1>
            <p className="text-[var(--muted)]">Connect MindCampus with your existing university ecosystem.</p>
          </div>
        </div>
        <Button className="rounded-full gap-2">
          <Plus className="size-4" /> Add Custom App
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {integrations.map((app) => (
          <Card key={app.id} className="p-6 flex flex-col justify-between hover:border-[var(--brand)]/30 transition-colors group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 group-hover:bg-[var(--brand)]/5 text-slate-600 group-hover:text-[var(--brand)] transition-colors">
                {app.icon}
              </div>
              <Badge className={app.status === 'connected' ? 'bg-emerald-100 text-emerald-700 border-none' : 'bg-slate-100 text-slate-500 border-none'}>
                {app.status === 'connected' ? 'Active' : 'Setup Required'}
              </Badge>
            </div>
            <div>
              <h3 className="font-bold text-lg">{app.name}</h3>
              <p className="text-xs text-[var(--muted)] mb-6">{app.type}</p>
            </div>
            <div className="flex items-center gap-2 mt-auto">
               {app.status === 'connected' ? (
                 <>
                   <Button variant="outline" size="sm" className="flex-1 rounded-xl gap-2">
                     <Settings2 className="size-3.5" /> Configure
                   </Button>
                   <div className="flex size-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="size-4" />
                   </div>
                 </>
               ) : (
                 <Button className="w-full rounded-xl gap-2">
                    Connect {app.name}
                 </Button>
               )}
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-8 bg-[linear-gradient(135deg,rgba(79,70,229,0.05),rgba(79,70,229,0.02))] border-dashed border-2 border-indigo-200 flex flex-col items-center justify-center text-center">
         <h3 className="text-xl font-bold mb-2">Need a custom integration?</h3>
         <p className="text-sm text-[var(--muted)] max-w-md mb-6">
            Our Enterprise tier supports custom SIS/LMS integrations and dedicated API endpoints for your institutional needs.
         </p>
         <Button variant="outline" className="rounded-full px-8">Contact Engineering</Button>
      </Card>
    </div>
  );
}

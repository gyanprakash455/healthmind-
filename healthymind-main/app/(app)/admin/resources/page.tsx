import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PackageOpen, ExternalLink, Plus } from "lucide-react";

const resources = [
  { id: "r1", title: "Crisis Hotline Guide", category: "Emergency", description: "Step-by-step protocol for connecting students to emergency support services.", status: "Published", lastUpdated: "Apr 15, 2026" },
  { id: "r2", title: "Anxiety Management Workbook", category: "Self-Help", description: "CBT-based techniques for managing day-to-day academic anxiety.", status: "Published", lastUpdated: "Apr 10, 2026" },
  { id: "r3", title: "Campus Mindfulness Sessions", category: "Event", description: "Weekly group mindfulness session held every Friday at 4 PM in the Wellness Center.", status: "Draft", lastUpdated: "Apr 18, 2026" },
  { id: "r4", title: "Financial Aid & Stress", category: "Financial", description: "Resources and referrals for students experiencing financial hardship.", status: "Published", lastUpdated: "Apr 1, 2026" },
];

const categoryColors: Record<string, string> = {
  Emergency: "bg-red-100 text-red-700 border-red-200",
  "Self-Help": "bg-blue-100 text-blue-700 border-blue-200",
  Event: "bg-purple-100 text-purple-700 border-purple-200",
  Financial: "bg-amber-100 text-amber-700 border-amber-200",
};

export default function ResourcesPage() {
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <PackageOpen className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Resource Management</h1>
            <p className="text-sm text-[var(--muted)]">Manage resources visible to students on your platform</p>
          </div>
        </div>
        <Button size="sm" className="rounded-full gap-2">
          <Plus className="size-4" />
          Add Resource
        </Button>
      </div>

      <div className="grid gap-4">
        {resources.map((resource) => (
          <Card key={resource.id} className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-[var(--foreground)]">{resource.title}</p>
                  <Badge className={categoryColors[resource.category]}>{resource.category}</Badge>
                  <Badge className={resource.status === "Published" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}>
                    {resource.status}
                  </Badge>
                </div>
                <p className="text-sm text-[var(--muted)]">{resource.description}</p>
                <p className="text-xs text-[var(--muted)]">Last updated: {resource.lastUpdated}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="secondary" size="sm" className="rounded-full text-xs h-8">Edit</Button>
                <Button variant="secondary" size="sm" className="rounded-full text-xs h-8 gap-1.5">
                  <ExternalLink className="size-3" />
                  Preview
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

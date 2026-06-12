import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Lock, MessageCircle } from "lucide-react";

export default function GroupsPage() {
  const groups = [
    { name: "First-Gen Student Support", members: 124, status: "Active Now" },
    { name: "Grad School Stress Management", members: 89, status: "Active Now" },
    { name: "Managing Social Anxiety", members: 210, status: "Quiet" },
    { name: "STEM Burnout Recovery", members: 56, status: "Active Now" },
  ];

  return (
    <div className="max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Peer Support Groups</h1>
        <p className="mt-2 text-[var(--muted)]">Anonymized, moderated spaces to connect with students facing similar challenges.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {groups.map((group, i) => (
          <Card key={i} className="p-6 flex flex-col justify-between hover:border-indigo-200 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50">
                  <Users className="size-5 text-indigo-600" />
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  <Lock className="size-3" /> Anonymous
                </div>
              </div>
              <h3 className="text-lg font-semibold text-[var(--foreground)]">{group.name}</h3>
              <p className="text-sm text-[var(--muted)] mt-1">{group.members} students • {group.status}</p>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="h-8 w-8 rounded-full border-2 border-white bg-slate-200" />
                ))}
              </div>
              <Button size="sm" className="rounded-full gap-2">
                <MessageCircle className="size-4" /> Join Chat
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

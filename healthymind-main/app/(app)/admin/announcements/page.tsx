"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Megaphone, Send, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

interface Announcement {
  id: string;
  title: string;
  body: string;
  target: string;
  priority: string;
  created_at: string;
}

const priorityColors: Record<string, string> = {
  high: "bg-rose-100 text-rose-700 border-rose-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function AnnouncementsPage() {
  const { success, error: toastError } = useToast();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [target, setTarget] = useState<"all" | "students" | "counselors">("all");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  useEffect(() => {
    fetch("/api/admin/announcements")
      .then(r => r.json())
      .then(d => { if (d.ok) setAnnouncements(d.announcements ?? []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) { toastError("Title and body are required."); return; }
    setSending(true);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, target, priority }),
      });
      const data = await res.json();
      if (data.ok) {
        success("Announcement sent!");
        setAnnouncements(prev => [data.announcement, ...prev]);
        setTitle("");
        setBody("");
      } else {
        toastError(data.error || "Failed to send.");
      }
    } catch {
      toastError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100">
          <Megaphone className="size-5 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Announcements</h1>
          <p className="mt-1 text-[var(--muted)]">Broadcast messages to students, counselors, or everyone.</p>
        </div>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Compose Announcement</h2>
        <div className="space-y-4">
          <Input placeholder="Announcement title..." value={title} onChange={e => setTitle(e.target.value)} />
          <Textarea placeholder="Write your message here..." value={body} onChange={e => setBody(e.target.value)} className="min-h-24" />
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Audience:</label>
              <select value={target} onChange={e => setTarget(e.target.value as typeof target)} className="text-sm border rounded-lg px-3 py-1.5 outline-none bg-white">
                <option value="all">Everyone</option>
                <option value="students">Students Only</option>
                <option value="counselors">Counselors Only</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Priority:</label>
              <select value={priority} onChange={e => setPriority(e.target.value as typeof priority)} className="text-sm border rounded-lg px-3 py-1.5 outline-none bg-white">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <Button onClick={handleSend} disabled={sending} className="gap-2">
            {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {sending ? "Sending..." : "Send Announcement"}
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />)}
        </div>
      ) : announcements.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-[var(--muted)]">
          <Megaphone className="size-8 mx-auto mb-3 opacity-30" />
          No announcements yet. Send the first one above!
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map(a => (
            <Card key={a.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-[var(--foreground)] truncate">{a.title}</h3>
                    <Badge className={priorityColors[a.priority]}>{a.priority.toUpperCase()}</Badge>
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200">{a.target}</Badge>
                  </div>
                  <p className="text-sm text-[var(--muted)] line-clamp-2">{a.body}</p>
                </div>
                <p className="text-xs text-[var(--muted)] shrink-0">{new Date(a.created_at).toLocaleDateString()}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

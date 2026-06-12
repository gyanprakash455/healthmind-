import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StickyNote, PenLine } from "lucide-react";

const notes = [
  { id: "n1", student: "Jordan Lee", date: "Apr 18, 2026", content: "Student expressed anxiety about finances but is open to discussing payment plan options through student services. Scheduled follow-up for next week. Recommended financial aid office visit.", pinned: true },
  { id: "n2", student: "Alex Johnson", date: "Apr 16, 2026", content: "Session focused on sleep hygiene and academic workload distribution. Student agreed to try a weekly schedule. Will check progress on next check-in.", pinned: false },
  { id: "n3", student: "Taylor Swift", date: "Apr 14, 2026", content: "Routine wellness check. Student reports feeling 7/10 overall. No immediate concerns flagged. Suggested attending the campus mindfulness workshop on Friday.", pinned: false },
];

export default function NotesPage() {
  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <StickyNote className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Follow-up Notes</h1>
            <p className="text-sm text-[var(--muted)]">Private session notes for tracking student progress over time</p>
          </div>
        </div>
        <Button size="sm" className="rounded-full gap-2">
          <PenLine className="size-4" />
          New Note
        </Button>
      </div>

      <div className="grid gap-4">
        {notes.map((note) => (
          <Card key={note.id} className={`p-6 ${note.pinned ? "border-[var(--brand)]/30 bg-blue-50/30" : ""}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1 flex-1">
                {note.pinned && (
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">Pinned</span>
                )}
                <p className="font-semibold text-[var(--foreground)]">{note.student}</p>
                <p className="text-xs text-[var(--muted)]">{note.date}</p>
                <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">{note.content}</p>
              </div>
              <Button variant="secondary" size="sm" className="rounded-full text-xs h-8 shrink-0">Edit</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

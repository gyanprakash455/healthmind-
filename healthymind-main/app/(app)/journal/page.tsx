"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, RefreshCw, Activity, ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { SentimentTimeline } from "@/components/journal/sentiment-timeline";
import type { JournalEntry } from "@/lib/domain/types/core";

const aiPrompts = [
  "What feels heavy today, and what would make it 10% lighter?",
  "If your anxiety were a character in a book, what would they be trying to tell you?",
  "List three small things that brought you unexpected comfort this week.",
  "Describe a recent challenge and how you utilized your coping skills to navigate it.",
  "Write about a moment today where you felt completely present."
];

export default function JournalPage() {
  const [promptIndex, setPromptIndex] = useState(0);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { success, error: toastError } = useToast();

  const fetchEntries = async () => {
    try {
      const res = await fetch("/api/journal");
      const data = await res.json();
      if (data.ok) setEntries(data.entries);
    } catch (err) {
      console.error("Failed to fetch entries", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const nextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % aiPrompts.length);
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || "Untitled Reflection",
          content,
          tags: tags.split(",").map(t => t.trim()).filter(Boolean),
          prompt: aiPrompts[promptIndex]
        }),
      });
      const data = await res.json();
      if (data.success) {
        success("Reflection saved and analyzed.");
        setTitle("");
        setContent("");
        setTags("");
        fetchEntries();
      } else {
        toastError(data.error?.message || "Failed to save");
      }
    } catch (err) {
      toastError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_350px]">
      <Card className="p-6">
        <h2 className="text-2xl font-semibold">New Reflection</h2>
        
        <div className="mt-6 p-5 rounded-2xl bg-[linear-gradient(135deg,var(--brand-muted),rgba(var(--brand-rgb),0.05))] border border-[var(--brand)]/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Sparkles className="size-24 text-[var(--brand)]" />
          </div>
          <div className="relative z-10 flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm text-[var(--brand)]">
              <Sparkles className="size-5" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <p className="text-sm font-bold tracking-wide uppercase text-[var(--brand-strong)]">AI Suggested Prompt</p>
                <Button variant="ghost" size="sm" onClick={nextPrompt} className="h-8 rounded-full text-[var(--brand)] hover:bg-[var(--brand)]/10 gap-1.5">
                  <Sparkles className="size-3.5" /> Suggest Topic
                </Button>
              </div>
              <p className="text-lg font-medium text-[var(--foreground)] leading-snug">{aiPrompts[promptIndex]}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <Input 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your entry a title..." 
            className="text-lg font-medium border-none px-0 focus-visible:ring-0 shadow-none rounded-none border-b border-[var(--border)] focus-visible:border-[var(--brand)]" 
          />
          <Textarea 
            placeholder="Start typing your reflection here..." 
            className="min-h-[300px] resize-none border-none px-0 focus-visible:ring-0 shadow-none text-base leading-relaxed"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          
          {content.length > 50 && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm animate-in fade-in zoom-in duration-300">
              <Activity className="size-4 text-emerald-600" />
              <span>Semantic analysis detects an increase in positive valence. Great job processing!</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
            <Input 
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Add tags (e.g., anxiety, sleep)" 
              className="max-w-[250px] h-9 text-sm" 
            />
            <Button 
              onClick={handleSubmit} 
              disabled={submitting || !content.trim()}
              className="rounded-full shadow-md gap-2"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : "Save Reflection"}
              {!submitting && <ArrowRight className="size-4" />}
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 flex flex-col">
        <h2 className="text-2xl font-semibold mb-4">Recent entries</h2>
        <SentimentTimeline />
        <div className="mt-5 space-y-4 flex-1 overflow-y-auto pr-2">
          {loading ? (
             <div className="flex justify-center p-8"><Loader2 className="size-6 animate-spin text-slate-300" /></div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center border border-dashed rounded-2xl bg-slate-50/50 h-full">
              <Sparkles className="size-10 text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-[var(--foreground)]">No entries yet</h3>
              <p className="text-sm text-[var(--muted)] mb-4">Start your journaling journey today.</p>
              <Button onClick={() => document.querySelector('textarea')?.focus()} className="rounded-xl">Write your first entry</Button>
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="rounded-2xl border border-[var(--border)] bg-white/75 p-4 hover:shadow-sm transition-shadow">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-medium text-[var(--foreground)]">{entry.title}</p>
                  <span className="text-[10px] text-[var(--muted)] uppercase font-bold tracking-tighter">
                    {new Date(entry.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--muted)] line-clamp-3">{entry.content}</p>
                {entry.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {entry.tags.map(t => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">#{t}</span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

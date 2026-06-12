"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { transitions, variants } from "@/lib/design-system/animations";
import { LifeBuoy, LoaderCircle, Sparkles, MoreVertical, ShieldAlert, Bot } from "lucide-react";
import { useToast } from "@/components/ui/toast";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { FeedbackOverlay } from "@/components/feedback/FeedbackOverlay";


type Message = {
  role: "user" | "assistant";
  content: string;
};

const initialMessages: Message[] = [
  {
    role: "assistant",
    content:
      "Hi, I'm MindCampus Guide. I can help with grounding, reflection, study stress, and finding support. I'm not emergency care, so if you're in immediate danger, please contact local emergency services or a crisis line now."
  }
];

export function ChatWindow({ className }: { className?: string }) {
  const { success } = useToast();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [crisis, setCrisis] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);


  const handleAction = (msg: string) => {
    success(msg);
    setMenuOpen(false);
  };

  async function send() {
    if (!input.trim() || loading || rateLimited) return;
    const userMessage = { role: "user" as const, content: input };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMessage] })
      });

      const data = await response.json();
      const replyContent = data.message ||
        (data.ok === false ? (data.error || "Something went wrong. Please try again.") : null) ||
        "I'm here with you. Take a small step today.";

      setMessages((current) => {
        const newMessages: Message[] = [...current, { role: "assistant" as const, content: replyContent }];
        if (newMessages.length % 4 === 0) setShowFeedback(true);
        return newMessages;
      });
      setCrisis(Boolean(data.crisis));
      setRateLimited(Boolean(data.rateLimited));

    } catch (err) {
      console.error("[Chat] fetch failed:", err);
      setMessages((current) => [
        ...current,
        { role: "assistant" as const, content: "Connection error. Please check your network and try again." }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className={cn("enterprise-card flex h-[70vh] flex-col overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.94),rgba(248,247,242,0.88))]", className)}>
      <div className="border-b border-[var(--border)] px-6 py-4 relative">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              MindCampus Guide
              {anonymous && <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">Anonymous</span>}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Supportive conversation, resource routing, and calmer next steps.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full bg-[var(--accent)]/30 px-3 py-2 text-xs text-[var(--brand-strong)] md:flex">
              <Sparkles className="size-3.5" />
              Emotional support with safety guardrails
            </div>
            <Button variant="ghost" size="icon" className="rounded-full relative" onClick={() => setMenuOpen(!menuOpen)}>
              <MoreVertical className="size-5 text-slate-500" />
            </Button>
          </div>
        </div>
        
        {menuOpen && (
          <div className="absolute right-6 top-16 z-10 w-48 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden py-1">
            <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2" onClick={() => handleAction("Counselor requested. They will review this chat.")}>
              <LifeBuoy className="size-4" /> Request Counselor
            </button>
            <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2" onClick={() => { setAnonymous(!anonymous); handleAction(anonymous ? "Anonymous mode disabled." : "Anonymous mode enabled."); }}>
              <Sparkles className="size-4" /> Toggle Anonymous
            </button>
            <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2" onClick={() => handleAction("Switched to AI assistance.")}>
              <Bot className="size-4" /> Switch to AI
            </button>
            <button className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2" onClick={() => handleAction("User reported to admins.")}>
              <ShieldAlert className="size-4" /> Report User
            </button>
          </div>
        )}
      </div>
      <AnimatePresence>
        {crisis ? (
          <motion.div
            initial="initial"
            animate="animate"
            exit="exit"
            variants={variants.fadeIn}
            transition={transitions.snappy}
            className="border-b border-[var(--border)] bg-[var(--danger)]/10 px-6 py-4 text-sm text-[var(--danger)]"
          >
            This conversation may involve urgent risk. Use the support actions now and contact emergency services or a crisis line if there is immediate danger.
          </motion.div>
        ) : null}
      </AnimatePresence>
      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {messages.map((message, index) => (
          <motion.div
            key={index}
            initial="initial"
            animate="animate"
            variants={variants.fadeIn}
            transition={transitions.calm}
            className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
          >
            <div className="flex flex-col gap-2 max-w-[85%]">
              <div
                className={
                  message.role === "user"
                    ? "rounded-[24px] bg-[var(--brand)] px-4 py-3 text-sm text-white shadow-lg shadow-[rgba(46,111,104,0.18)]"
                    : "rounded-[24px] bg-white px-4 py-3 text-sm text-[var(--foreground)] shadow-sm"
                }
              >
                {message.content}
              </div>
              {message.role === "assistant" && index === messages.length - 1 && showFeedback && (
                <div className="mt-2 self-start">
                  <FeedbackOverlay 
                    context="chat" 
                    metadata={{ messageCount: messages.length }} 
                    onClose={() => setShowFeedback(false)} 
                  />
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {loading ? (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-[24px] bg-white px-4 py-3 text-sm text-[var(--muted)] shadow-sm">
              <div className="flex gap-1 items-center justify-center">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
              <span className="ml-1">MindCampus Guide is typing...</span>
            </div>
          </div>
        ) : null}
      </div>
      <div className="border-t border-[var(--border)] px-6 py-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {["Start breathing exercise", "Find campus resources", "Reframe career anxiety", "Request counselor support"].map((action) => (
            <button key={action} type="button" className="rounded-full bg-[var(--accent)]/35 px-3 py-1 text-xs text-[var(--brand-strong)] transition hover:-translate-y-0.5 hover:bg-[var(--accent)]/55">
              {action}
            </button>
          ))}
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white/80 px-3 py-1 text-xs text-[var(--muted)]">
            <LifeBuoy className="size-3.5" />
            Need urgent help?
          </span>
        </div>
        <div className="flex gap-3">
          {rateLimited ? (
            <div className="flex-1 flex flex-col items-center justify-center py-2 text-center bg-indigo-50 border border-indigo-100 rounded-[20px]">
              <p className="text-sm font-semibold text-indigo-700 mb-2">You've reached your free limit.</p>
              <Button asChild className="rounded-full bg-indigo-600 hover:bg-indigo-700 h-8 text-xs px-6">
                <a href="/pricing">Upgrade to Premium</a>
              </Button>
            </div>
          ) : (
            <>
              <Textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Share what's feeling heavy right now..." className="min-h-20 flex-1 bg-white/85" />
              <div className="flex flex-col gap-2 items-end">
                <Button onClick={send} type="button" disabled={loading}>
                  Send
                </Button>
                <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">2/3 Free Messages</span>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

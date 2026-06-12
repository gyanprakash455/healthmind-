"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, Info, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "alert" | "reminder" | "system" | "goal" | "billing";
  priority: "low" | "medium" | "high" | "critical";
  read: boolean;
  created_at: string;
}

export function NotificationCenter() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (data.ok) setItems(data.notifications || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) fetchNotifications();
  }, [open]);

  const unreadCount = useMemo(() => items.filter((item) => !item.read).length, [items]);

  const markAsRead = async (ids: string[]) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if ((await res.json()).ok) {
        setItems((prev) => prev.map((item) => ids.includes(item.id) ? { ...item, read: true } : item));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const priorityColors = {
    low: "bg-slate-100 text-slate-600",
    medium: "bg-blue-100 text-blue-600",
    high: "bg-amber-100 text-amber-600",
    critical: "bg-rose-100 text-rose-600 animate-pulse",
  };

  const typeIcons = {
    alert: <AlertTriangle className="size-3.5" />,
    reminder: <Clock className="size-3.5" />,
    system: <Info className="size-3.5" />,
    goal: <CheckCircle2 className="size-3.5" />,
    billing: <Info className="size-3.5" />,
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border)] bg-white/80 shadow-sm transition-all hover:bg-white active:scale-95"
        aria-label="Notifications"
      >
        <Bell className="size-5 text-[var(--muted)]" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-3 w-[320px] rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[0_20px_50px_rgba(0,0,0,0.15)] animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[var(--foreground)] uppercase tracking-wider">Notifications</h3>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" className="h-7 text-[10px] uppercase font-bold text-[var(--brand)] hover:bg-[var(--brand)]/5" onClick={() => markAsRead(items.filter(i => !i.read).map(i => i.id))}>
                Mark all as read
              </Button>
            )}
          </div>

          <div className="max-h-[380px] overflow-y-auto pr-1 space-y-2">
            {loading ? (
              <div className="py-8 text-center text-xs text-[var(--muted)] animate-pulse">Loading updates...</div>
            ) : items.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--muted)]">No notifications yet.</div>
            ) : (
              items.map((item) => (
                <div 
                  key={item.id} 
                  className={`p-3 rounded-xl border transition-colors cursor-pointer ${item.read ? 'bg-slate-50/50 border-slate-100' : 'bg-white border-[var(--brand)]/20 shadow-sm hover:border-[var(--brand)]/40'}`}
                  onClick={() => {
                    if (!item.read) markAsRead([item.id]);
                    setOpen(false);
                    if (item.type === 'alert') router.push('/chat');
                    else if (item.type === 'goal') router.push('/student/goals');
                    else router.push('/dashboard');
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.read ? 'bg-slate-200 text-slate-500' : priorityColors[item.priority]}`}>
                      {typeIcons[item.type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <p className={`text-sm font-semibold truncate ${item.read ? 'text-slate-500' : 'text-[var(--foreground)]'}`}>{item.title}</p>
                        {!item.read && <Badge className={`${priorityColors[item.priority]} border-none text-[8px] h-3 px-1.5 uppercase font-black`}>{item.priority}</Badge>}
                      </div>
                      <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">{item.message}</p>
                      <p className="text-[10px] text-slate-400 mt-1.5 font-medium">{new Date(item.created_at).toLocaleDateString()} • {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <Button variant="outline" className="w-full mt-4 h-10 rounded-xl text-xs font-bold text-[var(--muted)] hover:text-[var(--foreground)]">
            View All History
          </Button>
        </div>
      )}
    </div>
  );
}

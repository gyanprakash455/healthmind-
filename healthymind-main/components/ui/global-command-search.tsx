"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { Search } from "lucide-react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

type NavItem = { href: string; label: string };

const deepLinks: NavItem[] = [
  { href: "/journal", label: "New Journal Entry" },
  { href: "/student/habits", label: "Create Habit" },
  { href: "/chat", label: "Talk to Counselor" },
  { href: "/student/goals", label: "View Goals" },
  { href: "/support/rooms", label: "Join Anonymous Room" }
];

export function GlobalCommandSearch({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query, 180);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((v) => !v);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const allItems = useMemo(() => [...items, ...deepLinks], [items]);

  const filtered = useMemo(() => {
    const q = debounced.toLowerCase().trim();
    if (!q) return allItems.slice(0, 8);
    return allItems.filter((item) => item.label.toLowerCase().includes(q) || item.href.toLowerCase().includes(q)).slice(0, 8);
  }, [debounced, allItems]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-white/80 px-3 py-1.5 text-xs text-[var(--muted)] shadow-sm md:flex"
        aria-label="Open global search"
      >
        <Search className="size-3.5" />
        <span>Search</span>
        <kbd className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">Ctrl+K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/30 p-4" onClick={() => setOpen(false)}>
          <div className="mx-auto mt-20 w-full max-w-xl rounded-xl border border-[var(--border)] bg-white p-3 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search routes..."
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm outline-none"
            />
            <div className="mt-3 space-y-1">
              {filtered.map((item) => (
                <Link key={item.label} href={item.href as Route} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                  {item.label} <span className="text-xs text-[var(--muted)]">{item.href}</span>
                </Link>
              ))}
              {filtered.length === 0 && <p className="px-3 py-2 text-sm text-[var(--muted)]">No results</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

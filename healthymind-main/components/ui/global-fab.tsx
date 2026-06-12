"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, BookOpen, Target, MessageSquareHeart, Mic, SmilePlus } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { DailyCheckinModal } from "@/components/dashboard/daily-checkin-modal";

const actions = [
  { icon: Mic, label: "Voice Journal", href: "/journal/voice", color: "text-purple-500", bg: "bg-purple-100" },
  { icon: BookOpen, label: "Journal", href: "/journal", color: "text-blue-500", bg: "bg-blue-100" },
  { icon: Target, label: "Goals", href: "/student/goals", color: "text-emerald-500", bg: "bg-emerald-100" },
  { icon: MessageSquareHeart, label: "Chat", href: "/chat", color: "text-rose-500", bg: "bg-rose-100" },
];

export function GlobalFab() {
  const [open, setOpen] = useState(false);
  const [showCheckin, setShowCheckin] = useState(false);

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-3 items-end mb-2"
            >
              {actions.map((action, i) => (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={action.href as Route}
                    className="flex items-center gap-3 group"
                    onClick={() => setOpen(false)}
                  >
                    <span className="px-3 py-1.5 rounded-lg bg-white shadow-sm text-sm font-medium text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                      {action.label}
                    </span>
                    <div className={`h-12 w-12 rounded-full shadow-lg flex items-center justify-center bg-white border border-slate-100 hover:scale-110 transition-transform ${action.color}`}>
                      <action.icon className="size-5" />
                    </div>
                  </Link>
                </motion.div>
              ))}
              
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: actions.length * 0.05 }}
                onClick={() => {
                  setOpen(false);
                  setShowCheckin(true);
                }}
                className="flex items-center gap-3 group"
              >
                <span className="px-3 py-1.5 rounded-lg bg-white shadow-sm text-sm font-medium text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                  Mood Check-in
                </span>
                <div className="h-12 w-12 rounded-full shadow-lg flex items-center justify-center bg-white border border-slate-100 hover:scale-110 transition-transform text-amber-500">
                  <SmilePlus className="size-5" />
                </div>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setOpen(!open)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="h-14 w-14 rounded-full bg-[var(--brand)] text-white shadow-xl flex items-center justify-center border-2 border-white/20"
        >
          <motion.div
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Plus className="size-6" />
          </motion.div>
        </motion.button>
      </div>

      {showCheckin && (
        <DailyCheckinModal
          onDismiss={() => setShowCheckin(false)}
          onComplete={() => setShowCheckin(false)}
        />
      )}
    </>
  );
}

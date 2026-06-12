"use client";

import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

import React from "react";

export function MetricCard({ label, value, detail, icon }: { label: string; value: string; detail: string | React.ReactNode; icon?: React.ReactNode }) {
  return (
    <motion.div className="min-w-0" whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300 }}>
      <Card className="h-full min-w-0 p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5 lg:p-6">
        <div className="flex items-center gap-2">
          {icon && <span className="text-[var(--brand)]">{icon}</span>}
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] sm:text-sm sm:normal-case sm:tracking-normal">{label}</p>
        </div>
        <p className="mt-2 text-2xl font-semibold sm:mt-3 sm:text-3xl">{value}</p>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)] sm:mt-3 sm:leading-7">{detail}</p>
      </Card>
    </motion.div>
  );
}

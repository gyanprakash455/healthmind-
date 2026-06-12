"use client";

import dynamic from "next/dynamic";

const DynamicBackground = dynamic(
  () => import("@/components/ui/subtle-3d-background").then((m) => m.Subtle3DBackground),
  { ssr: false }
);

export function ClientBackground() {
  return <DynamicBackground />;
}

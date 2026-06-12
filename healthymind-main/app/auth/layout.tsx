import React from "react";
import { Subtle3DBackground } from "@/components/ui/subtle-3d-background";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen">
      <Subtle3DBackground />
      {children}
    </main>
  );
}

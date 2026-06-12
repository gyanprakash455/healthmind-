"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function BreathingCircle() {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<"Breathe In" | "Hold" | "Breathe Out">("Breathe In");

  useEffect(() => {
    if (!isActive) return;

    let timeout: NodeJS.Timeout;
    
    if (phase === "Breathe In") {
      timeout = setTimeout(() => setPhase("Hold"), 4000);
    } else if (phase === "Hold") {
      timeout = setTimeout(() => setPhase("Breathe Out"), 4000);
    } else if (phase === "Breathe Out") {
      timeout = setTimeout(() => setPhase("Breathe In"), 4000);
    }

    return () => clearTimeout(timeout);
  }, [isActive, phase]);

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-50/50 rounded-2xl border border-slate-100 h-64">
      {isActive ? (
        <div className="relative flex items-center justify-center w-full h-full">
          <motion.div
            className="absolute rounded-full bg-teal-500/20"
            animate={{
              scale: phase === "Breathe In" ? 2.5 : phase === "Hold" ? 2.5 : 1,
            }}
            transition={{ duration: 4, ease: "easeInOut" }}
            style={{ width: "80px", height: "80px" }}
          />
          <motion.div
            className="absolute rounded-full bg-teal-500/40"
            animate={{
              scale: phase === "Breathe In" ? 1.5 : phase === "Hold" ? 1.5 : 1,
            }}
            transition={{ duration: 4, ease: "easeInOut" }}
            style={{ width: "80px", height: "80px" }}
          />
          <div className="z-10 text-teal-800 font-semibold text-sm bg-white/80 px-4 py-2 rounded-full backdrop-blur-sm shadow-sm">
            {phase}
          </div>
        </div>
      ) : (
        <div className="text-center">
          <p className="text-sm text-slate-500 mb-4">Box breathing can instantly lower your heart rate.</p>
          <Button onClick={() => setIsActive(true)} variant="outline" className="rounded-full border-teal-200 text-teal-700 hover:bg-teal-50">
            Start 1-Minute Reset
          </Button>
        </div>
      )}
      
      {isActive && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setIsActive(false)} 
          className="mt-4 text-xs text-slate-400 hover:text-slate-600 rounded-full"
        >
          Stop Exercise
        </Button>
      )}
    </div>
  );
}

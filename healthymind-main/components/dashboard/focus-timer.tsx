"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";

export function FocusTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(25 * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-bl-full pointer-events-none" />
      <div className="flex items-center gap-2 text-indigo-400 mb-2 font-medium">
        <Timer className="size-4" /> Exam Mode Focus
      </div>
      <div className="text-5xl font-bold tracking-tighter tabular-nums mb-6">
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>
      <div className="flex items-center gap-3">
        <Button 
          variant={isActive ? "secondary" : "default"} 
          className="rounded-full w-24 bg-white/10 text-white hover:bg-white/20 border-0"
          onClick={toggleTimer}
        >
          {isActive ? <><Pause className="size-4 mr-2" /> Pause</> : <><Play className="size-4 mr-2" /> Start</>}
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full text-slate-400 hover:text-white" onClick={resetTimer}>
          <RotateCcw className="size-4" />
        </Button>
      </div>
    </div>
  );
}

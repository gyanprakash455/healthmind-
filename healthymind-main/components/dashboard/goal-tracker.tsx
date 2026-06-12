"use client";

import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

export function GoalTracker() {
  const [goals, setGoals] = useState([
    { id: 1, text: "Drink 2L of water", done: true },
    { id: 2, text: "10 mins mindfulness", done: false },
    { id: 3, text: "Read 1 chapter", done: false },
  ]);

  const toggleGoal = (id: number) => {
    setGoals(goals.map(g => g.id === id ? { ...g, done: !g.done } : g));
  };

  return (
    <div className="bg-white/80 p-4 rounded-2xl border border-slate-200 mt-4">
      <h4 className="text-sm font-semibold text-slate-900 mb-3">Daily Micro-Goals</h4>
      <div className="space-y-2">
        {goals.map((goal) => (
          <div 
            key={goal.id} 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => toggleGoal(goal.id)}
          >
            {goal.done ? (
              <CheckCircle2 className="size-4 text-emerald-500" />
            ) : (
              <Circle className="size-4 text-slate-300 group-hover:text-slate-400" />
            )}
            <span className={`text-sm ${goal.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
              {goal.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

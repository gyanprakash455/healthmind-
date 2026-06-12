"use client";

import { Activity, MessageSquare, AlertTriangle, FileText } from "lucide-react";

export function PatientTimeline() {
  const events = [
    { type: "crisis", date: "Today, 10:45 AM", title: "Triggered Panic Mode", desc: "Texted crisis line.", icon: AlertTriangle, color: "text-rose-500", bg: "bg-rose-100" },
    { type: "note", date: "Yesterday", title: "Counselor Note", desc: "Patient expressed academic burnout.", icon: FileText, color: "text-indigo-500", bg: "bg-indigo-100" },
    { type: "journal", date: "Oct 12", title: "Journal Entry: 'Feeling overwhelmed'", desc: "Semantic sentiment dropped 15%.", icon: MessageSquare, color: "text-amber-500", bg: "bg-amber-100" },
    { type: "checkin", date: "Oct 10", title: "Routine Check-in", desc: "Mood rated 6/10.", icon: Activity, color: "text-emerald-500", bg: "bg-emerald-100" },
  ];

  return (
    <div className="relative border-l border-slate-200 ml-3 pl-6 space-y-6">
      {events.map((event, i) => (
        <div key={i} className="relative">
          <div className={`absolute -left-[35px] mt-1 flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white ${event.bg}`}>
            <event.icon className={`size-3.5 ${event.color}`} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500">{event.date}</span>
            <h4 className="text-sm font-semibold text-slate-900">{event.title}</h4>
            <p className="text-sm text-slate-600 mt-0.5">{event.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

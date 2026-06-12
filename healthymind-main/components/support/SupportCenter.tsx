"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  HelpCircle, 
  LifeBuoy, 
  MessageCircle, 
  BookOpen, 
  ShieldAlert,
  ArrowRight,
  Clock,
  Mail,
  ExternalLink
} from "lucide-react";
import { cn } from "@/lib/utils";

export function SupportCenter() {
  const [activeTab, setActiveTab] = useState<"platform" | "counseling">("platform");

  return (
    <Card className="overflow-hidden border-indigo-100 shadow-lg">
      <div className="bg-indigo-900 p-6 text-white">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <LifeBuoy className="size-6 text-indigo-300" />
          MindCampus Support
        </h2>
        <p className="mt-2 text-indigo-100 text-sm opacity-80">
          How can we help you stay focused and well today?
        </p>
      </div>

      <div className="flex border-b">
        <button
          onClick={() => setActiveTab("platform")}
          className={cn(
            "flex-1 py-4 text-sm font-bold transition-all border-b-2",
            activeTab === "platform" 
              ? "border-indigo-600 text-indigo-600 bg-indigo-50/30" 
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          Platform Support
        </button>
        <button
          onClick={() => setActiveTab("counseling")}
          className={cn(
            "flex-1 py-4 text-sm font-bold transition-all border-b-2",
            activeTab === "counseling" 
              ? "border-rose-600 text-rose-600 bg-rose-50/30" 
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          Counseling Request
        </button>
      </div>

      <div className="p-6">
        {activeTab === "platform" ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="grid grid-cols-2 gap-3">
              <SupportOption 
                icon={<BookOpen className="size-5" />} 
                title="Help Center" 
                detail="Browse guides & FAQs" 
                color="bg-blue-50 text-blue-600"
              />
              <SupportOption 
                icon={<MessageCircle className="size-5" />} 
                title="Live Chat" 
                detail="Speak to our team" 
                color="bg-emerald-50 text-emerald-600"
              />
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">SLA & Response Times</h4>
              <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <Clock className="size-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">Priority Tickets</span>
                </div>
                <Badge variant="outline" className="text-indigo-600 border-indigo-200 bg-white">Under 2 Hours</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <Mail className="size-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">General Inquiry</span>
                </div>
                <Badge variant="outline" className="text-slate-500 bg-white">Under 24 Hours</Badge>
              </div>
            </div>

            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2">
              Create Support Ticket
              <ArrowRight className="size-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
            <div className="p-4 border border-rose-100 bg-rose-50/50 rounded-2xl flex items-start gap-3">
              <ShieldAlert className="size-5 text-rose-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-rose-900">Immediate Danger?</h4>
                <p className="text-xs text-rose-800/80 leading-relaxed">
                  If you are in immediate crisis, please call <strong>988</strong> or your local emergency services. MindCampus is not a crisis management tool.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Escalation Process</h4>
              <ol className="space-y-2">
                {[
                  "Submit request via dashboard",
                  "AI Triage & Severity Assignment",
                  "Counselor review within 4-12 hours",
                  "Appointment scheduled"
                ].map((step, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-600">
                    <span className="flex size-5 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-500">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <Button className="w-full bg-rose-600 hover:bg-rose-700 gap-2">
              Request Counselor Now
              <ExternalLink className="size-4" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

function SupportOption({ icon, title, detail, color }: { icon: React.ReactNode, title: string, detail: string, color: string }) {
  return (
    <button className="flex flex-col items-start gap-2 p-4 border rounded-2xl transition-all hover:border-indigo-200 hover:shadow-sm text-left group">
      <div className={cn("p-2 rounded-xl group-hover:scale-110 transition-transform", color)}>
        {icon}
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-slate-900">{title}</h4>
        <p className="text-[10px] text-slate-500 font-medium">{detail}</p>
      </div>
    </button>
  );
}

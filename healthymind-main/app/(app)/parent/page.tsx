"use client";

import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { 
  Users, 
  ShieldCheck, 
  Calendar, 
  MessageSquare, 
  Activity,
  Heart,
  AlertTriangle,
  Info,
  Clock,
  ArrowUpRight
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export default function ParentPortalPage() {
  const [summary, setSummary] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumRes, alertRes] = await Promise.all([
          fetch("/api/v1/parent/summary"),
          fetch("/api/v1/parent/alerts")
        ]);
        const sumData = await sumRes.json();
        const alertData = await alertRes.json();
        
        if (sumData.success) setSummary(sumData.data);
        if (alertData.success) setAlerts(alertData.data);
      } catch (error) {
        console.error("Failed to fetch parent data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Use fetched data or fall back to baseline if loading/error
  const studentSummary = {
    name: summary?.studentName || "Alex Johnson",
    attendance: summary?.attendance || 94,
    wellness_status: summary?.overallWellness || "Stable",
    risk_level: summary?.overallWellness === "STABLE" ? "LOW" : "HIGH",
    last_checkin: summary?.lastActivity || "2 hours ago",
    alerts: alerts.length > 0 ? alerts : [
      { id: "a1", type: "Platform Activity", message: "Student logged into dashboard", date: "Today" }
    ],
    next_session: "Wednesday, 2:00 PM"
  };

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center font-bold text-slate-400">Syncing with clinical engine...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <Users className="size-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Parent Portal</h1>
            <p className="text-slate-500 font-medium">Secured wellness overview for {studentSummary.name}.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-full border-slate-200 h-12 px-6">
            <Info className="size-4 mr-2" /> Privacy Policy
          </Button>
          <Button className="rounded-full bg-indigo-600 hover:bg-indigo-700 h-12 px-8 shadow-md">
            <MessageSquare className="size-4 mr-2" /> Contact Counselor
          </Button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Attendance" value={`${studentSummary.attendance}%`} detail="Lecture & Lab presence." icon={<Calendar className="size-4 text-blue-500" />} />
        <MetricCard 
          label="Wellness Status" 
          value={studentSummary.wellness_status} 
          detail={
            <div className="flex items-center gap-1.5">
              <Badge className="bg-emerald-100 text-emerald-700 border-none text-[10px] px-1.5 py-0">STABLE</Badge>
              <span className="text-[10px] text-slate-400 font-medium">LATEST SCORE</span>
            </div>
          } 
          icon={<Heart className="size-4 text-rose-500" />} 
        />
        <MetricCard 
          label="Risk Assessment" 
          value={studentSummary.risk_level} 
          detail="Calculated by RiskEngine." 
          icon={<ShieldCheck className="size-4 text-indigo-500" />} 
        />
        <MetricCard label="Next Check-in" value="Wednesday" detail={studentSummary.next_session} icon={<Clock className="size-4 text-emerald-500" />} />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-8 rounded-[32px] border-slate-100 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-6">
              <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100">DATA ANONYMIZED</Badge>
            </div>
            
            <h3 className="text-xl font-bold text-slate-900 mb-2">Wellness & Engagement Summary</h3>
            <p className="text-slate-500 text-sm mb-8 max-w-lg">
              MindCampus uses a clinical processing layer to provide you with insights without compromising {studentSummary.name}'s therapeutic confidentiality.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: "Emotional Stability", status: "Positive", color: "bg-emerald-500" },
                { label: "Academic Confidence", status: "High", color: "bg-blue-500" },
                { label: "Social Integration", status: "Active", color: "bg-indigo-500" },
                { label: "Sleep Hygiene", status: "Fair", color: "bg-amber-500" },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-5 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-indigo-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`size-2.5 rounded-full ${item.color} shadow-sm`} />
                    <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{item.status}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-8 rounded-[32px] border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-900">Platform Activity</h3>
              <Button variant="ghost" size="sm" className="text-indigo-600">View History <ArrowUpRight className="size-3 ml-1" /></Button>
            </div>
            <div className="space-y-4">
              <div className="flex gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className="size-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                  <Activity className="size-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">Self-Checkin Completed</div>
                  <p className="text-xs text-slate-500">Alex logged a mood update and stress levels today.</p>
                </div>
                <div className="ml-auto text-[10px] font-bold text-slate-400 uppercase">10:42 AM</div>
              </div>
              <div className="flex gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className="size-10 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                  <ShieldCheck className="size-5 text-emerald-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">Resource Engagement</div>
                  <p className="text-xs text-slate-500">Alex accessed 'Time Management for Finals' guide.</p>
                </div>
                <div className="ml-auto text-[10px] font-bold text-slate-400 uppercase">YESTERDAY</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-8">
          <Card className="p-8 rounded-[32px] border-rose-100 bg-rose-50/30">
            <h3 className="text-lg font-bold text-rose-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="size-5 text-rose-600" /> Risk Alerts
            </h3>
            <div className="space-y-3">
              {studentSummary.alerts.map((alert) => (
                <div key={alert.id} className="p-4 bg-white rounded-2xl border border-rose-100 shadow-sm">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-extrabold text-rose-600 uppercase tracking-widest">{alert.type}</span>
                    <span className="text-[10px] font-bold text-slate-400">{alert.date}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">{alert.message}</p>
                </div>
              ))}
              {studentSummary.alerts.length === 0 && (
                <p className="text-sm text-slate-500 italic">No active alerts at this time.</p>
              )}
            </div>
            <Button className="w-full mt-6 rounded-2xl bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-100 h-12">
              Triage Protocols
            </Button>
          </Card>

          <Card className="p-8 rounded-[32px] border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Support Team</h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="size-12 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=counselor" alt="Counselor" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Dr. Sarah Miller</div>
                <p className="text-xs text-slate-500 font-medium text-emerald-600">Assigned Counselor</p>
              </div>
            </div>
            <Button variant="outline" className="w-full rounded-2xl border-slate-200 h-12 font-bold text-slate-700">
              Schedule Sync
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

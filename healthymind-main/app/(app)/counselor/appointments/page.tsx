"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, Clock, Video, MapPin, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

const initialAppointments = [
  { id: "a1", student: "Taylor Swift", type: "In-Person", date: "Today", time: "3:00 PM", duration: "50 min", status: "Confirmed", location: "Room 204, Wellness Center" },
  { id: "a2", student: "Alex Johnson", type: "Video Call", date: "Tomorrow", time: "10:00 AM", duration: "30 min", status: "Pending Confirmation", location: "Zoom Link" },
  { id: "a3", student: "Jordan Lee", type: "In-Person", date: "Apr 21, 2026", time: "2:30 PM", duration: "50 min", status: "Confirmed", location: "Room 204, Wellness Center" },
  { id: "a4", student: "Chris Evans", type: "Video Call", date: "Apr 22, 2026", time: "11:00 AM", duration: "50 min", status: "Confirmed", location: "Zoom Link" },
];

const statusColors: Record<string, string> = {
  Confirmed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  "Pending Confirmation": "bg-amber-100 text-amber-700 border-amber-200",
  Completed: "bg-blue-100 text-blue-700 border-blue-200",
  Cancelled: "bg-slate-100 text-slate-500 border-slate-200",
};

export default function AppointmentsPage() {
  const { success, error: toastError } = useToast();
  const [appointments, setAppointments] = useState(initialAppointments);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleConfirm = async (id: string) => {
    setLoadingId(id);
    try {
      await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "confirmed" }),
      });
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: "Confirmed" } : a));
      success("Appointment confirmed!");
    } catch {
      toastError("Could not confirm. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleCancel = async (id: string) => {
    setLoadingId(id);
    try {
      await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "cancelled" }),
      });
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: "Cancelled" } : a));
      success("Appointment cancelled.");
    } catch {
      toastError("Could not cancel. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <CalendarCheck className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Appointment Workflow</h1>
            <p className="text-sm text-[var(--muted)]">Schedule and manage student counseling sessions</p>
          </div>
        </div>
        <Button size="sm" className="rounded-full gap-2">
          <CalendarCheck className="size-4" />
          New Appointment
        </Button>
      </div>

      {appointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-[var(--muted)]">
          <CalendarCheck className="size-8 mx-auto mb-3 opacity-30" />
          No upcoming appointments. Schedule one to get started.
        </div>
      ) : (
        <div className="grid gap-4">
          {appointments.map((apt) => (
            <Card key={apt.id} className="p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-[var(--foreground)]">{apt.student}</p>
                    <Badge className={statusColors[apt.status] || statusColors["Confirmed"]}>{apt.status}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-[var(--muted)] flex-wrap">
                    <span className="flex items-center gap-1.5">
                      <CalendarCheck className="size-3.5" />
                      {apt.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      {apt.time} · {apt.duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                      {apt.type === "Video Call" ? <Video className="size-3.5" /> : <MapPin className="size-3.5" />}
                      {apt.location}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  {apt.status !== "Cancelled" && apt.status !== "Completed" && (
                    <Button variant="secondary" size="sm" className="rounded-full text-xs h-8" onClick={() => handleCancel(apt.id)} disabled={loadingId === apt.id}>
                      {loadingId === apt.id ? <Loader2 className="size-3 animate-spin" /> : "Cancel"}
                    </Button>
                  )}
                  {apt.status === "Pending Confirmation" && (
                    <Button size="sm" className="rounded-full text-xs h-8" onClick={() => handleConfirm(apt.id)} disabled={loadingId === apt.id}>
                      {loadingId === apt.id ? <Loader2 className="size-3 animate-spin" /> : "Confirm"}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

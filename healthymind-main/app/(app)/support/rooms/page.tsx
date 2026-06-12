"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Lock, MessageSquare, ShieldCheck, Search, Plus, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function SupportRoomsPage() {
  const rooms = [
    { id: 1, title: "Stress Relief Circle", members: 12, category: "Academic", active: true },
    { id: 2, title: "Night Owls Support", members: 8, category: "Sleep", active: true },
    { id: 3, title: "First-Year Connections", members: 25, category: "Social", active: false },
    { id: 4, title: "Mindful Breathing Group", members: 5, category: "Meditation", active: true },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 shadow-sm">
            <Lock className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Anonymous Support Rooms</h1>
            <p className="text-[var(--muted)]">Safe, private spaces to connect with peers who understand.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-full gap-2 border-rose-200 text-rose-700 bg-rose-50/50 hover:bg-rose-50">
            <Plus className="size-4" /> Create Room
          </Button>
          <Button className="rounded-full gap-2">
            <MessageSquare className="size-4" /> Join Random Room
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4 flex items-center gap-4 bg-emerald-50/30 border-emerald-100">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-900">Verified Safe</p>
            <p className="text-xs text-emerald-800/70">Moderated by AI and staff</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4 bg-blue-50/30 border-blue-100">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Users className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-blue-900">Total Privacy</p>
            <p className="text-xs text-blue-800/70">Your identity is never shown</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4 bg-indigo-50/30 border-indigo-100">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <MessageSquare className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-indigo-900">Live Support</p>
            <p className="text-xs text-indigo-800/70">Real-time peer conversations</p>
          </div>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--muted)]" />
          <Input placeholder="Search for rooms by topic..." className="pl-10 rounded-2xl h-12" />
        </div>
        <Button variant="outline" className="rounded-2xl h-12 gap-2">
          <Filter className="size-4" /> Filter
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rooms.map((room) => (
          <Card key={room.id} className="p-6 flex flex-col justify-between transition-all hover:shadow-lg hover:-translate-y-1 group border-slate-100">
            <div>
              <div className="flex items-center justify-between mb-4">
                <Badge className={`rounded-full px-2 py-0.5 text-[10px] uppercase font-bold ${room.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {room.active ? 'Live Now' : 'Scheduled'}
                </Badge>
                <Users className="size-4 text-[var(--muted)]" />
              </div>
              <h3 className="text-lg font-bold group-hover:text-[var(--brand)] transition-colors">{room.title}</h3>
              <p className="text-xs text-[var(--muted)] mt-1">{room.category} Support • {room.members} members</p>
            </div>
            <div className="mt-6">
              <Button className="w-full rounded-xl h-10 bg-slate-900 hover:bg-slate-800">
                Join Room
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 text-center p-8 border-2 border-dashed rounded-[32px] border-slate-200">
        <p className="text-[var(--muted)] mb-4">Don't see a room for your topic?</p>
        <Button variant="outline" className="rounded-2xl gap-2">
          <Plus className="size-4" /> Start a New Anonymous Discussion
        </Button>
      </div>
    </div>
  );
}

"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Users, Plus, Search, Filter, MoreVertical, Send, Smile, Paperclip, ShieldAlert, Ban } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function CampusConnectChatPage() {
  const groups = [
    { id: 1, name: "Engineering 2026", lastMsg: "Has anyone seen the assignment?", time: "2m ago", unread: 3 },
    { id: 2, name: "Mindfulness Hub", lastMsg: "Next session is at 5 PM.", time: "15m ago", unread: 0 },
    { id: 3, name: "Campus Events", lastMsg: "Don't forget the job fair!", time: "1h ago", unread: 12 },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out h-[calc(100vh-12rem)] min-h-[600px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 shadow-sm">
            <Users className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Campus Connect</h1>
            <p className="text-[var(--muted)]">Connect with your peers, groups, and anonymous rooms.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="rounded-full gap-2 border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50" asChild>
            <a href="/support/rooms">Anonymous Room</a>
          </Button>
          <Button variant="outline" className="rounded-full gap-2 border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50">
            Join Room
          </Button>
          <Button variant="outline" className="rounded-full gap-2 border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50">
            <MessageSquare className="size-4" /> New Chat
          </Button>
          <Button className="rounded-full gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-md">
            <Plus className="size-4" /> Create Room
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-full overflow-hidden">
        {/* Sidebar */}
        <Card className="col-span-12 md:col-span-4 lg:col-span-3 flex flex-col overflow-hidden border-slate-100">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--muted)]" />
              <Input placeholder="Search chats..." className="pl-10 rounded-xl h-10 border-slate-100" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {groups.map((group) => (
              <div key={group.id} className="p-4 flex items-start gap-3 hover:bg-slate-50 cursor-pointer transition-colors border-b border-slate-50 relative group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 font-bold">
                  {group.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <h4 className="font-semibold text-sm truncate">{group.name}</h4>
                    <span className="text-[10px] text-[var(--muted)]">{group.time}</span>
                  </div>
                  <p className="text-xs text-[var(--muted)] truncate">{group.lastMsg}</p>
                </div>
                {group.unread > 0 && (
                  <Badge className="absolute right-4 bottom-4 bg-indigo-600 text-white rounded-full px-1.5 h-4 min-w-[16px] flex items-center justify-center text-[10px] border-none">
                    {group.unread}
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Chat Window */}
        <Card className="col-span-12 md:col-span-8 lg:col-span-9 flex flex-col overflow-hidden border-slate-100">
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold">
                  EN
               </div>
               <div>
                  <h3 className="font-bold text-sm">Engineering 2026</h3>
                  <p className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                     <span className="size-1.5 rounded-full bg-emerald-500" /> 14 students online
                  </p>
               </div>
            </div>
            <div className="flex items-center gap-1">
               <Button variant="ghost" size="icon" className="rounded-xl text-rose-500 hover:text-rose-600 hover:bg-rose-50" title="Report Group">
                  <ShieldAlert className="size-5" />
               </Button>
               <Button variant="ghost" size="icon" className="rounded-xl text-slate-400 hover:text-slate-600" title="Block Group">
                  <Ban className="size-5" />
               </Button>
               <Button variant="ghost" size="icon" className="rounded-xl text-slate-400">
                  <MoreVertical className="size-5" />
               </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 p-6 overflow-y-auto bg-slate-50/20 space-y-4">
             <div className="flex justify-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)] bg-white px-3 py-1 rounded-full border border-slate-100">Today</span>
             </div>
             
             <div className="flex items-end gap-3">
                <div className="size-8 rounded-lg bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600">JD</div>
                <div className="max-w-[70%] bg-white p-3 rounded-2xl rounded-bl-none shadow-sm border border-slate-100">
                   <p className="text-sm">Has anyone seen the updated schedule for the Psychology finals? I heard there's a change.</p>
                   <p className="text-[9px] text-[var(--muted)] text-right mt-1">10:42 AM</p>
                </div>
             </div>

             <div className="flex items-end gap-3 justify-end">
                <div className="max-w-[70%] bg-indigo-600 p-3 rounded-2xl rounded-br-none shadow-md text-white">
                   <p className="text-sm">Check the "Reports" section, they just uploaded the semester audit which includes the final dates.</p>
                   <p className="text-[9px] text-indigo-200 text-right mt-1">10:45 AM</p>
                </div>
             </div>
          </div>

          {/* Input */}
          <div className="p-4 border-t">
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
               <Button variant="ghost" size="icon" className="rounded-xl text-slate-400">
                  <Smile className="size-5" />
               </Button>
               <Button variant="ghost" size="icon" className="rounded-xl text-slate-400">
                  <Paperclip className="size-5" />
               </Button>
               <Input placeholder="Type your message..." className="border-none bg-transparent shadow-none focus-visible:ring-0 h-10" />
               <Button className="rounded-xl h-10 w-10 p-0 shadow-md">
                  <Send className="size-4" />
               </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

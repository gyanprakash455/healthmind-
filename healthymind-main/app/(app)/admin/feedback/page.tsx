"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  Filter, 
  Search,
  Calendar,
  MoreHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";

// Mock feedback data derived from what would be in audit_logs
const mockFeedback = [
  {
    id: "f1",
    user: "Maya Patel",
    rating: 5,
    comment: "The AI grounding exercise really helped me calm down before my exam. Thank you!",
    context: "chat",
    date: "20 mins ago",
    status: "new"
  },
  {
    id: "f2",
    user: "Alex Johnson",
    rating: 2,
    comment: "I wish the mood tracker had more options for specific emotions like 'grief'.",
    context: "mood_tracker",
    date: "2 hours ago",
    status: "reviewed"
  },
  {
    id: "f3",
    user: "Sam Peterson",
    rating: 4,
    comment: "Dashboard is great, but loading the charts takes a bit too long on mobile.",
    context: "dashboard",
    date: "1 day ago",
    status: "new"
  }
];

export default function FeedbackAdminPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Feedback</h1>
          <p className="text-slate-500">Monitor student satisfaction and feature requests.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Filter className="size-4" /> Filter
          </Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
            Export CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <Card className="p-6">
          <p className="text-sm font-medium text-slate-500">Avg. Satisfaction</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-slate-900">4.8</h3>
            <span className="text-sm text-emerald-600 font-medium">↑ 0.2 this week</span>
          </div>
          <div className="mt-4 flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className={cn("size-4", s <= 4 ? "text-amber-400 fill-amber-400" : "text-slate-200")} />
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-slate-500">Positive Sentiment</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-slate-900">92%</h3>
            <span className="text-sm text-emerald-600 font-medium">Excellent</span>
          </div>
          <div className="mt-4 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: "92%" }} />
          </div>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-slate-500">Response Rate</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-slate-900">15%</h3>
            <span className="text-sm text-slate-500">Target: 20%</span>
          </div>
          <div className="mt-4 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500" style={{ width: "75%" }} />
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b bg-slate-50/50 flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input 
              placeholder="Search feedback..." 
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />
          </div>
          <div className="ml-auto flex gap-2">
            <Badge variant="outline" className="bg-white">All Channels</Badge>
            <Badge variant="outline" className="bg-white text-indigo-600 border-indigo-200">New</Badge>
          </div>
        </div>
        <div className="divide-y">
          {mockFeedback.map((item) => (
            <div key={item.id} className="p-6 hover:bg-slate-50/30 transition-colors flex gap-4">
              <div className="flex flex-col items-center gap-1 shrink-0">
                <div className={cn(
                  "p-2 rounded-xl",
                  item.rating >= 4 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                )}>
                  {item.rating >= 4 ? <ThumbsUp className="size-5" /> : <ThumbsDown className="size-5" />}
                </div>
                <span className="text-xs font-bold text-slate-600">{item.rating}/5</span>
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{item.user}</span>
                    <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider">
                      {item.context.replace('_', ' ')}
                    </Badge>
                  </div>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="size-3" />
                    {item.date}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed italic">
                  "{item.comment}"
                </p>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="h-8 text-xs">Flag for Dev</Button>
                  <Button variant="outline" size="sm" className="h-8 text-xs">Mark as Reviewed</Button>
                </div>
              </div>
              <button className="text-slate-400 hover:text-slate-600 self-start">
                <MoreHorizontal className="size-5" />
              </button>
            </div>
          ))}
        </div>
        <div className="p-4 border-t bg-slate-50/30 text-center">
          <Button variant="ghost" size="sm" className="text-slate-500 font-medium">Load More Feedback</Button>
        </div>
      </Card>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

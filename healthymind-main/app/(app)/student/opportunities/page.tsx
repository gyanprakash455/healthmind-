"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LifeBuoy, Sparkles, Briefcase, GraduationCap, Users, ArrowUpRight, Bookmark, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function OpportunityRecommenderPage() {
  const opportunities = [
    { id: 1, title: "Mental Health Peer Mentor", organization: "Campus Wellness", type: "Volunteer", location: "On-Campus", match: 98 },
    { id: 2, title: "UX Design Internship", organization: "TechCorp Solutions", type: "Paid", location: "Hybrid", match: 92 },
    { id: 3, title: "Psychology Research Asst.", organization: "Behavioral Lab", type: "Academic", location: "Remote", match: 85 },
    { id: 4, title: "Startup Weekend", organization: "Innovation Hub", type: "Event", location: "Downtown", match: 78 },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 shadow-sm">
            <LifeBuoy className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Opportunity Recommender</h1>
            <p className="text-[var(--muted)]">Personalized growth opportunities tailored to your skills and wellness.</p>
          </div>
        </div>
        <Button variant="outline" className="rounded-full gap-2 border-sky-200 text-sky-700 bg-sky-50/50 hover:bg-sky-50">
          <Sparkles className="size-4" /> Refresh Matches
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1 space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Filter by Type</h3>
            <div className="space-y-2">
              {['Internships', 'Volunteering', 'Research', 'Campus Events', 'Workshops'].map(type => (
                <label key={type} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                  <input type="checkbox" className="size-4 rounded border-slate-300 text-[var(--brand)]" />
                  <span className="text-sm">{type}</span>
                </label>
              ))}
            </div>
          </Card>
          <Card className="p-6 bg-slate-900 text-white">
            <h3 className="font-semibold mb-2">Resume Score</h3>
            <div className="text-3xl font-bold mb-4">84/100</div>
            <p className="text-xs text-slate-400 leading-relaxed">Your resume matches 92% of the keywords in the Tech & Design categories.</p>
            <Button variant="outline" className="w-full mt-4 rounded-xl border-slate-700 text-white hover:bg-slate-800">Analyze Resume</Button>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-4">
          {opportunities.map((opp) => (
            <Card key={opp.id} className="p-6 flex flex-col sm:flex-row gap-6 transition-all hover:shadow-lg border-slate-100">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 group-hover:bg-sky-50 group-hover:text-sky-600 transition-colors">
                {opp.type === 'Volunteer' ? <Users className="size-8" /> : opp.type === 'Paid' ? <Briefcase className="size-8" /> : <GraduationCap className="size-8" />}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="text-xl font-bold text-[var(--foreground)]">{opp.title}</h3>
                  <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-200 border-none rounded-full px-3">
                    {opp.match}% Match
                  </Badge>
                </div>
                <p className="text-sm font-medium text-[var(--muted)]">{opp.organization}</p>
                <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-[var(--muted)] font-medium">
                  <span className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-full"><MapPin className="size-3" /> {opp.location}</span>
                  <span className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-full">{opp.type}</span>
                </div>
              </div>
              <div className="flex flex-row sm:flex-col items-center justify-end gap-2">
                <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 border border-slate-100 hover:bg-slate-50">
                  <Bookmark className="size-5" />
                </Button>
                <Button className="rounded-xl h-12 px-6 gap-2">
                  Apply Now <ArrowUpRight className="size-4" />
                </Button>
              </div>
            </Card>
          ))}
          <Button variant="ghost" className="w-full h-14 rounded-2xl border-2 border-dashed border-slate-200 text-[var(--muted)] hover:text-[var(--foreground)] font-medium">
            View More Recommendations
          </Button>
        </div>
      </div>
    </div>
  );
}

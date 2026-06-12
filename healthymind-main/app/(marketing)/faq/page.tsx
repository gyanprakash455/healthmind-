"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { faqItems as staticFaqItems } from "@/content/marketing";
import { Badge } from "@/components/ui/badge";
import { TrendingUp } from "lucide-react";

export default function FaqPage() {
  const [items, setItems] = useState(staticFaqItems);
  const [rankings, setRankings] = useState<Record<string, number>>({});

  useEffect(() => {
    // Simulate fetching dynamic rankings from Redis/Analytics
    // In production, this would be a fetch to /api/marketing/faq/rankings
    const mockRankings: Record<string, number> = {
      "How do we handle student privacy?": 150,
      "What is the average response time for counseling?": 120,
      "How do I create a student account?": 95,
      "Is the AI accurate?": 200,
    };
    
    setRankings(mockRankings);
    
    const sorted = [...staticFaqItems].sort((a, b) => {
      const rankA = mockRankings[a.question] || 0;
      const rankB = mockRankings[b.question] || 0;
      return rankB - rankA;
    });
    
    setItems(sorted);
  }, []);

  const trackClick = async (question: string) => {
    console.log(`Tracking FAQ engagement: ${question}`);
    // await fetch('/api/analytics/faq', { method: 'POST', body: JSON.stringify({ question }) });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading 
        eyebrow="Help Center" 
        title="Intelligent Support Hub" 
        description="Our most frequently asked questions, dynamically ranked by campus engagement." 
      />
      <div className="mt-10 grid gap-6">
        {items.map((item, idx) => {
          const isTrending = (rankings[item.question] || 0) > 100;
          return (
            <Card 
              key={item.question} 
              className="p-8 transition-all hover:shadow-lg hover:border-indigo-100 group cursor-pointer border-slate-100"
              onClick={() => trackClick(item.question)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded">0{idx + 1}</span>
                    <h2 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{item.question}</h2>
                  </div>
                  <p className="text-base leading-7 text-slate-600 font-medium">{item.answer}</p>
                </div>
                {isTrending && (
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 flex items-center gap-1 shrink-0">
                    <TrendingUp className="size-3" /> Trending
                  </Badge>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

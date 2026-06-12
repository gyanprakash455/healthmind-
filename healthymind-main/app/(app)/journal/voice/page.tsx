"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Square, Play, Trash2, Save, BookOpenText, Clock, Volume2, Sparkles, Wand2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function VoiceJournalPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [recorded, setRecorded] = useState(false);

  const previousEntries = [
    { id: 1, title: "Thoughts after finals", date: "2 days ago", duration: "1:45" },
    { id: 2, title: "Morning reflection", date: "4 days ago", duration: "0:52" },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 shadow-sm">
          <Mic className="size-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Voice Journal</h1>
          <p className="text-[var(--muted)]">Speak your mind. We'll transcribe and analyze your sentiment.</p>
        </div>
      </div>

      <Card className="p-8 flex flex-col items-center justify-center text-center bg-[linear-gradient(135deg,rgba(139,92,246,0.05),rgba(139,92,246,0.02))] border-violet-100 min-h-[400px]">
        {!recorded ? (
          <>
            <div className={`relative mb-8 flex h-32 w-32 items-center justify-center rounded-full bg-violet-100 text-violet-600 transition-all duration-500 ${isRecording ? 'scale-110 shadow-[0_0_40px_rgba(139,92,246,0.3)]' : ''}`}>
              {isRecording ? (
                <div className="absolute inset-0 rounded-full border-4 border-violet-400/30 animate-ping" />
              ) : null}
              <Mic className={`size-12 ${isRecording ? 'animate-pulse' : ''}`} />
            </div>
            <h2 className="text-xl font-bold mb-2">{isRecording ? "Listening..." : "Ready to talk?"}</h2>
            <p className="text-[var(--muted)] mb-8 max-w-sm">Tap the button to start recording your thoughts. We'll handle the rest.</p>
            <Button 
              size="lg" 
              className={`rounded-full h-16 px-8 gap-3 text-lg font-bold transition-all shadow-lg ${isRecording ? 'bg-rose-600 hover:bg-rose-700' : 'bg-violet-600 hover:bg-violet-700'}`}
              onClick={() => {
                if (isRecording) setRecorded(true);
                setIsRecording(!isRecording);
              }}
            >
              {isRecording ? <><Square className="size-5" /> Stop Recording</> : <><Mic className="size-5" /> Start Journaling</>}
            </Button>
          </>
        ) : (
          <div className="w-full max-w-lg">
            <div className="mb-8 flex items-center justify-center gap-4">
               <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-slate-100 text-slate-600">
                 <Play className="size-6" />
               </Button>
               <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden relative">
                 <div className="absolute inset-0 bg-violet-500 w-1/3 rounded-full" />
               </div>
               <span className="text-sm font-bold text-slate-500">0:45 / 1:30</span>
            </div>
            
            <Card className="p-4 bg-white/50 border-slate-100 text-left mb-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-violet-600 mb-2 flex items-center gap-1.5">
                <Wand2 className="size-3" /> AI Transcription Preview
              </h3>
              <p className="text-sm italic text-slate-600">
                "...really stressed about the upcoming engineering project, but talking about it helps. I think I'll start the documentation today instead of waiting until Friday..."
              </p>
            </Card>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button variant="outline" className="rounded-full gap-2 px-6 h-12" onClick={() => setRecorded(false)}>
                <Trash2 className="size-4" /> Discard
              </Button>
              <Button className="rounded-full gap-2 px-8 h-12 bg-violet-600 hover:bg-violet-700">
                <Save className="size-4" /> Save Entry
              </Button>
            </div>
          </div>
        )}
      </Card>

      <div className="grid gap-6">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <BookOpenText className="size-5 text-[var(--muted)]" /> Recent Audio Reflections
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {previousEntries.map((entry) => (
            <Card key={entry.id} className="p-4 flex items-center justify-between transition-all hover:bg-slate-50 border-slate-100 cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <Volume2 className="size-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">{entry.title}</h4>
                  <p className="text-[10px] text-[var(--muted)]">{entry.date} • {entry.duration}</p>
                </div>
              </div>
              <Badge variant="outline" className="rounded-full bg-violet-50 text-violet-600 border-violet-100 text-[10px]">Analyzed</Badge>
            </Card>
          ))}
        </div>
      </div>

      <Card className="p-6 border-violet-100 bg-violet-50/20">
         <div className="flex items-start gap-4">
           <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
             <Sparkles className="size-4" />
           </div>
           <div>
             <h4 className="font-semibold text-violet-900">Voice Sentiment Analysis</h4>
             <p className="text-sm text-violet-800/70 mt-1">
               Our AI detects emotional nuances in your voice to provide deeper insights into your stress levels and mental wellbeing. All processing is encrypted and private.
             </p>
           </div>
         </div>
      </Card>
    </div>
  );
}

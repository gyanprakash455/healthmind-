"use client";

import { Gift, Copy, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ReferralCard() {
  const [copied, setCopied] = useState(false);
  const inviteLink = "mindcampus.edu/invite/user-dem-1";

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="p-5 sm:p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-bl-full pointer-events-none" />
      
      <div className="relative">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Gift className="size-5" />
          </div>
          <h3 className="text-lg font-semibold text-indigo-900">Invite a Friend</h3>
        </div>
        
        <p className="text-sm text-indigo-800/80 mb-4">
          Know someone who could use a little extra support? Share MindCampus and you both unlock an extra premium AI session.
        </p>

        <div className="flex items-center gap-2 bg-white rounded-full p-1 pl-4 border border-indigo-200 shadow-sm">
          <span className="text-xs font-medium text-slate-500 truncate flex-1">{inviteLink}</span>
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={handleCopy} 
            className="rounded-full h-8 px-4 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 shrink-0"
          >
            {copied ? <CheckCircle2 className="size-3.5 mr-1.5" /> : <Copy className="size-3.5 mr-1.5" />}
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

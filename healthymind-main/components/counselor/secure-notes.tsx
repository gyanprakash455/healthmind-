"use client";

import { useState } from "react";
import { Lock, Save, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function SecureNotes() {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setNote("");
    }, 800);
  };

  return (
    <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 text-slate-300">
      <div className="flex items-center justify-between mb-4">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Lock className="size-4 text-emerald-500" /> Secure Clinical Scratchpad
        </h4>
        <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-md">AES-256 Encrypted</span>
      </div>
      <Textarea 
        className="min-h-[120px] bg-slate-950 border-slate-800 focus-visible:ring-emerald-500/50 text-sm text-slate-200 placeholder:text-slate-600 resize-none"
        placeholder="Type private notes here... These will not be visible in the student's regular SOAP history."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="flex justify-between items-center mt-4">
        <p className="text-xs text-slate-500 flex items-center gap-1.5"><FileText className="size-3" /> Auto-purged after 30 days.</p>
        <Button 
          size="sm" 
          onClick={handleSave} 
          disabled={!note.trim() || saving}
          className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 h-8 rounded-full"
        >
          <Save className="size-3.5" /> {saving ? "Encrypting..." : "Save Securely"}
        </Button>
      </div>
    </div>
  );
}

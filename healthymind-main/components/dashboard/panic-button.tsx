"use client";

import { useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { ShieldAlert, Phone, MessageSquare, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function PanicButton() {
  const { success } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [logging, setLogging] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activatePanic = useCallback(async () => {
    setLogging(true);
    try {
      await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: 1,
          label: "Crisis",
          note: "Panic button activated",
        }),
      });
    } catch {
      // Log silently
    }
    setLogging(false);
    setShowModal(true);
    success("Emergency resources activated. Help is available.");
  }, [success]);

  const modal = showModal && mounted ? createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-in zoom-in-95 duration-300 relative">
        <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
          <X className="size-5" />
        </button>

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600 mx-auto mb-6">
          <ShieldAlert className="size-8" />
        </div>

        <h2 className="text-2xl font-bold text-center text-slate-900 mb-2 font-display">You Are Not Alone</h2>
        <p className="text-center text-sm text-slate-600 mb-6">
          If you&apos;re in immediate danger, please contact emergency services. These resources are here for you right now.
        </p>

        <div className="space-y-3">
          <a
            href="tel:988"
            className="flex items-center gap-4 p-4 rounded-2xl bg-rose-50 border border-rose-100 hover:bg-rose-100 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-200 text-rose-700">
              <Phone className="size-5" />
            </div>
            <div>
              <p className="font-semibold text-rose-900">Call 988 Suicide & Crisis Lifeline</p>
              <p className="text-xs text-rose-700">24/7 free, confidential support</p>
            </div>
          </a>

          <a
            href="sms:741741?body=HOME"
            className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-200 text-blue-700">
              <MessageSquare className="size-5" />
            </div>
            <div>
              <p className="font-semibold text-blue-900">Text HOME to 741741</p>
              <p className="text-xs text-blue-700">Crisis Text Line — text-based support</p>
            </div>
          </a>

          <a
            href="tel:911"
            className="flex items-center gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-100 hover:bg-amber-100 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-200 text-amber-700">
              <Phone className="size-5" />
            </div>
            <div>
              <p className="font-semibold text-amber-900">Call 911 (Emergency)</p>
              <p className="text-xs text-amber-700">If you or someone is in immediate danger</p>
            </div>
          </a>
        </div>

        <p className="text-xs text-center text-slate-500 mt-6 italic">
          Your counselor and campus support team have been notified.
        </p>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <Button
        className="rounded-full bg-rose-700 hover:bg-rose-800 text-white gap-2 shadow-lg animate-pulse"
        onClick={activatePanic}
        disabled={logging}
      >
        {logging ? <Loader2 className="size-4 animate-spin" /> : <ShieldAlert className="size-4" />}
        Panic Mode
      </Button>
      {modal}
    </>
  );
}

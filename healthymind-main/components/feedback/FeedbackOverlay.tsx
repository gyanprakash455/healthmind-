"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThumbsUp, ThumbsDown, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface FeedbackOverlayProps {
  context: string;
  metadata?: Record<string, any>;
  onClose?: () => void;
}

export function FeedbackOverlay({ context, metadata, onClose }: FeedbackOverlayProps) {
  const [step, setStep] = useState<"rating" | "comment" | "success">("rating");
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const submitFeedback = async (finalRating: number, finalComment?: string) => {
    setLoading(true);
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: finalRating,
          comment: finalComment || "",
          context,
          metadata
        })
      });
      setStep("success");
      if (onClose) setTimeout(onClose, 2000);
    } catch (error) {
      console.error("Feedback submission failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl p-4 shadow-xl max-w-xs w-full"
    >
      <AnimatePresence mode="wait">
        {step === "rating" && (
          <motion.div
            key="rating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center space-y-3"
          >
            <p className="text-sm font-semibold text-slate-800">Was this helpful?</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => { setRating(5); setStep("comment"); }}
                className="p-3 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
              >
                <ThumbsUp className="size-6" />
              </button>
              <button
                onClick={() => { setRating(1); setStep("comment"); }}
                className="p-3 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
              >
                <ThumbsDown className="size-6" />
              </button>
            </div>
          </motion.div>
        )}

        {step === "comment" && (
          <motion.div
            key="comment"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-3"
          >
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Anything else we should know?</p>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us more..."
              className="text-sm min-h-[80px]"
            />
            <div className="flex justify-end gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => submitFeedback(rating!)}
                disabled={loading}
              >
                Skip
              </Button>
              <Button 
                size="sm" 
                className="bg-indigo-600 hover:bg-indigo-700 gap-2"
                onClick={() => submitFeedback(rating!, comment)}
                disabled={loading}
              >
                {loading ? "Sending..." : "Submit"}
                <Send className="size-3" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-4 space-y-2"
          >
            <div className="flex justify-center">
              <CheckCircle2 className="size-10 text-emerald-500" />
            </div>
            <p className="text-sm font-bold text-slate-900">Thank you!</p>
            <p className="text-xs text-slate-500">Your feedback helps us improve.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

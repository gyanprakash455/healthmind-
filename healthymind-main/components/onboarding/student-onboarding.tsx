"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Heart, ShieldCheck, CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things?",
  "Feeling down, depressed, or hopeless?",
  "Trouble falling or staying asleep, or sleeping too much?",
  "Feeling tired or having little energy?",
  "Poor appetite or overeating?",
  "Feeling bad about yourself — or that you are a failure?",
  "Trouble concentrating on things, such as reading the newspaper?",
  "Moving or speaking so slowly that other people could have noticed?",
  "Thoughts that you would be better off dead or of hurting yourself?",
];

const OPTIONS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 },
];

export function StudentOnboarding() {
  const [step, setStep] = useState(1);
  const [scores, setScores] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);

  const handleScore = (qIndex: number, value: number) => {
    setScores(prev => ({ ...prev, [qIndex]: value }));
  };

  const handleNext = () => {
    if (step === 2 && Object.keys(scores).length < PHQ9_QUESTIONS.length) {
      toast({
        title: "Incomplete Assessment",
        description: "Please answer all questions to help us provide the best support.",
        variant: "destructive",
      });
      return;
    }
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/onboarding/assessment", {
        method: "POST",
        body: JSON.stringify({ phq9: totalScore, scores }),
      });

      if (response.ok) {
        toast({ title: "Welcome to MindCampus", description: "Your profile is now set up." });
        router.push("/dashboard" as any);
      }
    } catch (error) {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome to MindCampus</h1>
          <p className="text-slate-500 text-sm">Let's set up your wellness baseline.</p>
        </div>
        <div className="text-sm font-medium text-slate-400">Step {step} of 3</div>
      </div>

      <Card className="p-8 shadow-xl border-slate-200/60 overflow-hidden min-h-[500px] flex flex-col">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6 flex-1">
              <div className="h-16 w-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
                <ShieldCheck className="size-8 text-indigo-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Your Privacy Matters</h2>
              <div className="space-y-4 text-slate-600">
                <p>We use clinical-grade assessments (PHQ-9) to understand your current well-being and provide tailored support.</p>
                <ul className="space-y-3">
                  <li className="flex gap-3 text-sm">
                    <CheckCircle2 className="size-5 text-emerald-500 shrink-0" />
                    <span>Your data is encrypted and HIPAA-compliant.</span>
                  </li>
                  <li className="flex gap-3 text-sm">
                    <CheckCircle2 className="size-5 text-emerald-500 shrink-0" />
                    <span>Counselors only see what they need to help you.</span>
                  </li>
                  <li className="flex gap-3 text-sm">
                    <CheckCircle2 className="size-5 text-emerald-500 shrink-0" />
                    <span>You can delete your data at any time.</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Heart className="size-5 text-rose-500" />
                <h2 className="text-lg font-bold text-slate-900">Wellness Assessment (PHQ-9)</h2>
              </div>
              <p className="text-sm text-slate-500 mb-6 italic">Over the last 2 weeks, how often have you been bothered by any of the following problems?</p>
              
              <div className="space-y-10 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                {PHQ9_QUESTIONS.map((q, i) => (
                  <div key={i} className="space-y-4">
                    <Label className="text-base font-medium leading-tight block">{i + 1}. {q}</Label>
                    <RadioGroup onValueChange={(v: string) => handleScore(i, parseInt(v))} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {OPTIONS.map((opt) => (
                        <div key={opt.value}>
                          <RadioGroupItem value={opt.value.toString()} id={`q${i}-v${opt.value}`} className="peer sr-only" />
                          <Label
                            htmlFor={`q${i}-v${opt.value}`}
                            className="flex h-12 items-center justify-center rounded-lg border-2 border-slate-100 bg-white px-3 text-xs font-medium transition-all peer-data-[state=checked]:border-indigo-600 peer-data-[state=checked]:bg-indigo-50 peer-data-[state=checked]:text-indigo-600 hover:bg-slate-50 cursor-pointer"
                          >
                            {opt.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6 flex-1 flex flex-col items-center justify-center text-center">
              <div className="h-20 w-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="size-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Assessment Complete</h2>
              <p className="text-slate-600 max-w-sm">
                Thank you for your honesty. We've calculated your baseline. You're now ready to explore MindCampus.
              </p>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 w-full mt-4">
                <div className="text-sm text-slate-500 uppercase tracking-wider font-semibold mb-1">Baseline Confidence</div>
                <div className="text-3xl font-bold text-indigo-600">High</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-auto pt-8 border-t border-slate-100 flex justify-between items-center">
          <Button variant="ghost" onClick={() => setStep(step - 1)} disabled={step === 1 || isSubmitting} className="gap-2">
            <ChevronLeft className="size-4" /> Back
          </Button>
          {step < 3 ? (
            <Button onClick={handleNext} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 gap-2 group">
              Continue <ChevronRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700 text-white px-10">
              {isSubmitting ? "Setting up..." : "Enter Dashboard"}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

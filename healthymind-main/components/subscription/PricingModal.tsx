'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Check, X, Zap, Star, ShieldCheck } from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';
import { INDIVIDUAL_PLANS } from '@/config/pricing';
import { CheckoutButton } from '@/components/marketing/checkout-button';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PricingModal({ isOpen, onClose }: PricingModalProps) {
  const { track } = useAnalytics();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      track('modal_opened', { type: 'pricing_modal' });
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, track]);

  if (!mounted) return null;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] bg-white border shadow-2xl z-50 p-8 sm:p-12 scrollbar-hide"
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-50 transition-colors z-10"
            >
              <X className="h-6 w-6 text-slate-400" />
            </button>

            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Upgrade Your Experience</h2>
              <p className="text-slate-500 mt-3 text-lg">Choose a plan that fits your student life and wellness goals.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {INDIVIDUAL_PLANS.map((plan) => (
                <motion.div
                  key={plan.slug}
                  whileHover={{ y: -4 }}
                  className={`relative border-2 rounded-3xl p-6 flex flex-col transition-all duration-300 ${
                    plan.highlighted 
                      ? "border-indigo-500 shadow-xl shadow-indigo-100 bg-white" 
                      : "border-slate-100 hover:border-slate-200 bg-slate-50/50"
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-full shadow-lg">
                      Recommended
                    </div>
                  )}

                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg ${
                      plan.slug === "starter" ? "bg-slate-200 text-slate-600" :
                      plan.slug === "pro" ? "bg-indigo-100 text-indigo-600" :
                      "bg-amber-100 text-amber-600"
                    }`}>
                      {plan.slug === "starter" ? <Zap className="size-4" /> :
                       plan.slug === "pro" ? <Star className="size-4" /> :
                       <ShieldCheck className="size-4" />}
                    </div>
                    <h3 className="font-bold text-slate-900">{plan.name}</h3>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-slate-900">{plan.price}</span>
                      <span className="text-xs text-slate-500 font-medium">/mo</span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs">
                        <Check className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${plan.highlighted ? "text-indigo-500" : "text-slate-400"}`} />
                        <span className="text-slate-600">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <CheckoutButton 
                    planSlug={plan.slug}
                    label={plan.ctaText}
                    variant={plan.highlighted ? "default" : "outline"}
                    className={plan.highlighted ? "h-10 mt-4" : "h-10 mt-4 border-slate-200"}
                  />
                </motion.div>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-6">
              <div className="text-sm text-slate-500 text-center sm:text-left flex items-center gap-2">
                <ShieldCheck className="size-4 text-emerald-500" />
                University partner program members get Pro access for free.
              </div>
              <div className="flex gap-4">
                <Button variant="ghost" className="text-slate-400 font-bold hover:bg-slate-50" onClick={onClose}>
                  Maybe Later
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}

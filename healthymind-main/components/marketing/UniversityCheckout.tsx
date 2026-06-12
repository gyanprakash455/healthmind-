'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Building, CreditCard, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export function UniversityCheckout() {
  const [step, setStep] = useState(1);
  const [seats, setSeats] = useState(100);

  const total = seats * 49; // $49/seat/year

  const handleCheckout = () => {
    alert(`Initiating Stripe Checkout for ${seats} seats ($${total.toLocaleString()})`);
  };

  return (
    <div className="max-w-2xl mx-auto bg-card border shadow-xl rounded-2xl overflow-hidden mt-12">
      <div className="bg-primary/5 p-6 border-b flex justify-between items-center">
        <h2 className="text-2xl font-bold flex items-center"><Building className="mr-3 text-primary"/> Express Campus Provisioning</h2>
        <span className="text-sm font-medium text-muted-foreground">Self-Serve (Up to 500 seats)</span>
      </div>

      <div className="p-8">
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div>
              <label className="block text-sm font-bold mb-4">How many student licenses?</label>
              <input 
                type="range" 
                min="50" max="500" step="10"
                value={seats} 
                onChange={(e) => setSeats(parseInt(e.target.value))}
                className="w-full accent-primary mb-4"
              />
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">50</span>
                <span className="font-bold text-lg text-primary">{seats} Seats</span>
                <span className="text-muted-foreground">500</span>
              </div>
            </div>

            <div className="bg-muted p-4 rounded-xl flex justify-between items-center">
              <span>Annual Subscription ($49/seat)</span>
              <span className="font-bold">${total.toLocaleString()}</span>
            </div>

            <Button size="lg" className="w-full mt-4" onClick={() => setStep(2)}>
              Continue to Billing <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="bg-muted p-4 rounded-xl mb-6">
              <h4 className="font-bold text-lg mb-2">Order Summary</h4>
              <div className="flex justify-between text-sm mb-1">
                <span>MindCampus Premium x {seats}</span>
                <span>${total.toLocaleString()}/yr</span>
              </div>
              <div className="flex justify-between text-sm text-green-600 font-medium">
                <span>Edu Discount</span>
                <span>Applied</span>
              </div>
            </div>

            <div className="space-y-4">
              <input className="w-full border rounded-md p-3 text-sm" placeholder="Institution Legal Name" />
              <input className="w-full border rounded-md p-3 text-sm" placeholder="Billing Email" />
            </div>

            <Button size="lg" className="w-full" onClick={handleCheckout}>
              <CreditCard className="mr-2 h-5 w-5" /> Pay & Provision Tenant
            </Button>
            <Button variant="ghost" className="w-full mt-2" onClick={() => setStep(1)}>
              Back
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

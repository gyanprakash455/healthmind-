'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, ShieldCheck, Building2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EnterpriseLanding() {
  const [seatCount, setSeatCount] = useState(1000);

  // Simple ICP Scoring & ROI Calculator
  const estimatedSavings = seatCount * 45; // $45 savings per student per year vs b2c

  const handleProposalRequest = () => {
    // Drop lead into CRM + generate PDF
    alert('Proposal sent to CRM and PDF generating...');
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground">
          Empower Your Campus with <span className="text-primary">MindCampus Enterprise</span>
        </h1>
        <p className="mt-6 text-xl text-muted-foreground">
          Deploy world-class mental health support to thousands of students instantly. With SAML SSO, automated SCIM provisioning, and full HIPAA/FERPA compliance.
        </p>
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* ROI Calculator / Form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-card border rounded-3xl p-8 shadow-xl"
        >
          <h3 className="text-2xl font-bold mb-6 flex items-center"><Building2 className="mr-3 h-6 w-6 text-primary"/> ROI Calculator</h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">How many students need coverage?</label>
              <input 
                type="range" 
                min="100" max="10000" step="100"
                value={seatCount} 
                onChange={(e) => setSeatCount(parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="text-right font-bold text-lg text-primary">{seatCount.toLocaleString()} Seats</div>
            </div>

            <div className="bg-primary/5 p-6 rounded-xl border border-primary/20">
              <div className="flex justify-between items-center mb-2">
                <span className="text-muted-foreground">Estimated Annual Savings</span>
                <span className="text-2xl font-extrabold text-green-600">${estimatedSavings.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground">Compared to individual student subscriptions. Includes dedicated account management.</p>
            </div>

            <Button size="lg" className="w-full text-lg" onClick={handleProposalRequest}>
              Get Instant Proposal PDF
            </Button>
          </div>
        </motion.div>

        {/* Features List */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="flex">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-6 w-6" />
              </div>
            </div>
            <div className="ml-4">
              <h4 className="text-xl font-bold">Enterprise Identity & Security</h4>
              <p className="mt-2 text-muted-foreground">Connect your university directory instantly via SAML, Google Workspace, or Microsoft Entra ID. Fully SCIM compliant for automated student off-boarding.</p>
            </div>
          </div>

          <div className="flex">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary">
                <Users className="h-6 w-6" />
              </div>
            </div>
            <div className="ml-4">
              <h4 className="text-xl font-bold">CSV & Domain Auto-Claim</h4>
              <p className="mt-2 text-muted-foreground">Claim your `@university.edu` domain so students get automatic premium upgrades, or batch upload student rosters via CSV in our Admin portal.</p>
            </div>
          </div>

          <div className="flex">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary">
                <CheckCircle className="h-6 w-6" />
              </div>
            </div>
            <div className="ml-4">
              <h4 className="text-xl font-bold">Actionable ROI Analytics</h4>
              <p className="mt-2 text-muted-foreground">Track seat utilization, weekly active users, and overall wellness impact across your campus with zero PII exposure.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

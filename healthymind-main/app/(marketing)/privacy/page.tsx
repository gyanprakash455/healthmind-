"use client";

import { Card } from "@/components/ui/card";
import { ShieldCheck, Lock, Eye, FileText } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto py-20 px-6">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-black mb-4">Privacy Policy</h1>
        <p className="text-slate-500">Effective Date: October 2026. Last Updated: October 2026.</p>
      </div>

      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-3 mb-4">
             <ShieldCheck className="size-6 text-indigo-600" />
             <h2 className="text-2xl font-bold">Our Commitment</h2>
          </div>
          <p className="text-slate-600 leading-relaxed">
            MindCampus is committed to protecting the privacy of our users, particularly in the sensitive context of mental health and student wellness. We adhere to FERPA, HIPAA, and GDPR standards to ensure your data remains secure and private.
          </p>
        </section>

        <Card className="p-8 bg-slate-50 border-none">
           <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><Eye className="size-5 text-indigo-600" /> Data We Collect</h3>
           <ul className="space-y-4 text-sm text-slate-600">
              <li className="flex gap-3">
                 <span className="font-bold text-slate-900">•</span>
                 <span><strong>Aggregated Wellness Signals:</strong> Mood trends, habit completion, and engagement metrics.</span>
              </li>
              <li className="flex gap-3">
                 <span className="font-bold text-slate-900">•</span>
                 <span><strong>Clinical Interaction Data:</strong> Appointment logs and counselor notes (encrypted and RBAC protected).</span>
              </li>
              <li className="flex gap-3">
                 <span className="font-bold text-slate-900">•</span>
                 <span><strong>Institutional Data:</strong> Roster information provided by your university for multi-tenant isolation.</span>
              </li>
           </ul>
        </Card>

        <section>
          <div className="flex items-center gap-3 mb-4">
             <Lock className="size-6 text-indigo-600" />
             <h2 className="text-2xl font-bold">Data Security</h2>
          </div>
          <p className="text-slate-600 leading-relaxed">
            All data is encrypted at rest and in transit using industry-standard protocols. We utilize Supabase for secure data storage with strict Row Level Security (RLS) policies.
          </p>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
             <FileText className="size-6 text-indigo-600" />
             <h2 className="text-2xl font-bold">Your Rights</h2>
          </div>
          <p className="text-slate-600 leading-relaxed mb-6">
            You have the right to access, export, or request deletion of your personal wellness data at any time. For institutional data, requests should be coordinated through your campus administrator.
          </p>
          <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-indigo-700 text-sm font-medium">
             Need to export your data? Visit your **Student 360 Profile** and click "Export Data".
          </div>
        </section>
      </div>
    </div>
  );
}

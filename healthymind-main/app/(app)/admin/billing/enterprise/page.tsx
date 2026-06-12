"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Download, 
  CreditCard, 
  Calendar, 
  Building, 
  ShieldCheck, 
  History, 
  ArrowUpRight,
  Plus,
  AlertCircle,
  TrendingUp,
  Briefcase
} from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";

const MOCK_INVOICES = [
  { id: "INV-2026-001", date: "Jan 12, 2026", amount: "₹14,99,999", status: "Paid", type: "Annual Platform Fee" },
  { id: "INV-2026-042", date: "Mar 05, 2026", amount: "₹45,000", status: "Paid", type: "Seat Expansion (500)" },
  { id: "INV-2027-PRE", date: "Jan 12, 2027", amount: "₹14,99,999", status: "Pending", type: "Renewal Quote" }
];

export default function EnterpriseBillingPage() {
  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Enterprise <span className="text-indigo-600">Procurement</span></h1>
          <p className="text-slate-500 mt-1 font-medium">Manage institutional contracts, invoices, and compliance docs.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="font-bold border-2 h-11">
            <Plus className="size-4 mr-2" /> Add Billing Contact
          </Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-11 shadow-lg shadow-indigo-100">
            Request Custom Quote
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Billing Card */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-8 border-slate-100 shadow-xl rounded-[2.5rem] bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-1/3 h-full bg-indigo-50/30 -skew-x-12 transform translate-x-12" />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-12">
                <div>
                  <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none mb-4 uppercase text-[10px] font-black tracking-widest">Active Institution</Badge>
                  <h2 className="text-3xl font-black text-slate-900">Mumbai Institute of Technology</h2>
                  <p className="text-slate-500 font-medium">Plan: Growth Campus (Annual)</p>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Next Renewal</div>
                  <div className="text-xl font-black text-slate-900">Jan 12, 2027</div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Total Contract Value</div>
                  <div className="text-2xl font-black text-slate-900">₹45,00,000</div>
                  <div className="text-[10px] text-slate-400 font-bold mt-1">3 Year Multi-year deal</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Seats Provisioned</div>
                  <div className="text-2xl font-black text-slate-900">12,500 / 15,000</div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-indigo-600" style={{ width: '83%' }} />
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Payment Method</div>
                  <div className="flex items-center gap-2">
                    <Building className="size-4 text-slate-400" />
                    <span className="text-sm font-bold text-slate-900">ACH / Wire Transfer</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-bold mt-1">Net-30 Terms</div>
                </div>
              </div>
            </div>
          </Card>

          {/* Invoice History */}
          <Card className="border-slate-100 shadow-sm overflow-hidden rounded-[1.5rem]">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <History className="size-4 text-slate-400" />
                Invoice & Billing History
              </h3>
              <Button variant="ghost" size="sm" className="text-xs font-bold text-indigo-600">Download All</Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="p-4">Invoice ID</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {MOCK_INVOICES.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 text-sm font-bold text-slate-900">{inv.id}</td>
                      <td className="p-4 text-sm text-slate-500 font-medium">{inv.date}</td>
                      <td className="p-4 text-sm text-slate-900 font-medium">{inv.type}</td>
                      <td className="p-4 text-sm font-black text-slate-900">{inv.amount}</td>
                      <td className="p-4">
                        <Badge className={
                          inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-50 border-none' : 'bg-amber-50 text-amber-600 hover:bg-amber-50 border-none'
                        }>
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Download className="size-4 text-slate-400" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <Card className="p-8 border-slate-100 shadow-sm bg-white">
            <h3 className="font-black text-slate-900 mb-6 flex items-center gap-2">
              <FileText className="size-5 text-indigo-600" />
              Procurement Documents
            </h3>
            <div className="space-y-4">
              {[
                { title: "Master Service Agreement", date: "Updated Jan 2026", size: "1.2 MB" },
                { title: "Data Processing Addendum", date: "Updated Dec 2025", size: "0.8 MB" },
                { title: "Security Whitepaper", date: "Updated Feb 2026", size: "2.4 MB" },
                { title: "FERPA Compliance Cert", date: "Active 2026", size: "0.4 MB" }
              ].map((doc) => (
                <div key={doc.title} className="p-4 border border-slate-50 rounded-2xl bg-slate-50/30 flex items-center justify-between hover:border-indigo-200 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-colors">
                      <FileText className="size-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{doc.title}</div>
                      <div className="text-[10px] text-slate-400 font-medium">{doc.date}</div>
                    </div>
                  </div>
                  <Download className="size-4 text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-8 bg-slate-900 text-white border-none shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <ShieldCheck className="size-32" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-4">Contract Support</h3>
              <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                Need to modify your contract or add seats via procurement? Our dedicated accounts team is here to help.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <Briefcase className="size-4 text-indigo-400" />
                  <span className="text-sm font-bold">Dedicated Account Manager</span>
                </div>
                <div className="flex items-center gap-3">
                  <AlertCircle className="size-4 text-indigo-400" />
                  <span className="text-sm font-bold">24-Hour Procurement Response</span>
                </div>
              </div>
              <Button className="w-full bg-indigo-600 font-bold h-12 shadow-lg shadow-indigo-500/20">Contact Billing Support</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2, History, ArrowRight } from "lucide-react";
import { InvoiceDownloadButton } from "@/components/admin/invoice-download-button";

export default function SubscriptionBillingPage() {
  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <CreditCard className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Subscription & Billing</h1>
            <p className="text-sm text-[var(--muted)]">Manage your institution's SaaS plan and billing history</p>
          </div>
        </div>
        <Button variant="secondary" className="rounded-full h-10">Manage Payment Methods</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Current Plan */}
        <Card className="p-6 lg:col-span-2 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-bl-full pointer-events-none" />
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 mb-4">
              <CheckCircle2 className="size-3.5" />
              Active Subscription
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">Enterprise Growth Plan</h2>
            <p className="text-[var(--muted)] text-sm mt-1">Billed annually on Aug 15, 2026</p>
            
            <div className="grid gap-4 sm:grid-cols-2 mt-8">
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">Included Seats</p>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-2xl font-bold">4,281</span>
                  <span className="text-sm text-[var(--muted)] mb-1">/ 5,000 active</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-[var(--brand)] rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">Counselor Licenses</p>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-2xl font-bold">14</span>
                  <span className="text-sm text-[var(--muted)] mb-1">/ 20 assigned</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: '70%' }}></div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 flex gap-3">
            <Button className="rounded-full">Upgrade Capacity</Button>
            <Button variant="outline" className="rounded-full">View Details</Button>
          </div>
        </Card>

        {/* Invoice Summary */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <History className="size-5 text-[var(--muted)]" />
            <h3 className="font-semibold text-[var(--foreground)]">Recent Invoices</h3>
          </div>
          <div className="space-y-4">
            {[
              { id: "INV-2025", date: "Aug 15, 2025", amount: "$15,000", status: "Paid" },
              { id: "INV-2024", date: "Aug 15, 2024", amount: "$15,000", status: "Paid" },
              { id: "INV-2023", date: "Aug 15, 2023", amount: "$12,500", status: "Paid" },
            ].map((invoice, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors group">
                <div>
                  <p className="font-medium text-sm text-[var(--foreground)]">{invoice.amount}</p>
                  <p className="text-xs text-[var(--muted)]">{invoice.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">{invoice.status}</span>
                  <InvoiceDownloadButton id={invoice.id} date={invoice.date} />
                </div>
              </div>
            ))}
          </div>
          <Button variant="ghost" className="w-full mt-4 text-sm rounded-full text-[var(--brand)]">View Full History</Button>
        </Card>
      </div>
    </div>
  );
}

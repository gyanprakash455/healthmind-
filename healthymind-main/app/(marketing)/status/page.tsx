import { Card } from "@/components/ui/card";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function StatusPage() {
  const services = [
    { name: "API Gateway", status: "Operational", uptime: "99.99%" },
    { name: "Counselor Dashboard", status: "Operational", uptime: "99.95%" },
    { name: "AI Journaling Engine", status: "Degraded", uptime: "98.50%" },
    { name: "Real-time Chat", status: "Operational", uptime: "99.99%" },
    { name: "Database & Storage", status: "Operational", uptime: "100%" },
  ];

  return (
    <div className="max-w-4xl mx-auto py-20 px-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-4">System Status</h1>
        <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full font-medium border border-emerald-200 shadow-sm">
          <CheckCircle2 className="size-5" /> All systems operational (mostly)
        </div>
      </div>

      <div className="space-y-4">
        {services.map((service) => (
          <Card key={service.name} className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {service.status === "Operational" ? (
                <CheckCircle2 className="size-6 text-emerald-500" />
              ) : (
                <AlertCircle className="size-6 text-amber-500" />
              )}
              <div>
                <h3 className="font-semibold text-lg text-slate-900">{service.name}</h3>
                <p className="text-sm text-slate-500">Uptime: {service.uptime}</p>
              </div>
            </div>
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${
              service.status === 'Operational' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {service.status}
            </span>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center text-sm text-slate-500">
        <p>Last updated: Just now</p>
      </div>
    </div>
  );
}

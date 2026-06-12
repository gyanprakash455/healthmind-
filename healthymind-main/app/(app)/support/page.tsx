import { demoSupportRequests } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function SupportPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card className="p-6">
        <h2 className="text-2xl font-semibold">Request counselor support</h2>
        <div className="mt-5 space-y-4">
          <Input placeholder="Issue type" />
          <select className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-sm">
            <option>low</option>
            <option>medium</option>
            <option>high</option>
            <option>urgent</option>
          </select>
          <Input placeholder="Preferred time" />
          <Textarea placeholder="Notes" />
          <Button>Submit request</Button>
        </div>
      </Card>
      <Card className="p-6">
        <h2 className="text-2xl font-semibold">Current requests</h2>
        <div className="mt-5 space-y-4">
          {demoSupportRequests.map((request) => (
            <div key={request.id} className="rounded-2xl border border-[var(--border)] bg-white/75 p-4 text-sm">
              <p className="font-medium">{request.issue_type}</p>
              <p className="mt-2 text-[var(--muted)]">Urgency: {request.urgency}</p>
              <p className="text-[var(--muted)]">Status: {request.status}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

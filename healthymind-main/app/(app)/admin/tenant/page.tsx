import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings2, Building, Palette, Globe } from "lucide-react";
import { FeatureFlags } from "@/components/admin/feature-flags";
import { WebhookConfig } from "@/components/admin/webhook-config";

export default function TenantSettingsPage() {
  return (
    <div className="grid gap-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
          <Settings2 className="size-5 text-[var(--brand)]" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-[var(--foreground)]">Tenant Settings</h1>
          <p className="text-sm text-[var(--muted)]">Configure your institution's profile and platform settings</p>
        </div>
      </div>

      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
          <Building className="size-5 text-[var(--muted)]" />
          <h2 className="font-semibold text-[var(--foreground)]">Institution Profile</h2>
        </div>
        <div className="grid gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--foreground)]">Institution Name</label>
            <Input defaultValue="Northfield University" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--foreground)]">Primary Contact Email</label>
            <Input type="email" defaultValue="admin@northfield.edu" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--foreground)]">Crisis Helpline Number</label>
            <Input defaultValue="1-800-555-0199" />
          </div>
        </div>
        <Button className="rounded-full">Save Profile</Button>
      </Card>

      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
          <Palette className="size-5 text-[var(--muted)]" />
          <h2 className="font-semibold text-[var(--foreground)]">Branding</h2>
        </div>
        <div className="grid gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--foreground)]">Brand Color (Hex)</label>
            <Input defaultValue="#2563EB" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--foreground)]">Platform Welcome Message</label>
            <Input defaultValue="Welcome to your mental health support hub." />
          </div>
        </div>
        <Button className="rounded-full">Save Branding</Button>
      </Card>

      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
          <Globe className="size-5 text-[var(--muted)]" />
          <h2 className="font-semibold text-[var(--foreground)]">Policy & Compliance</h2>
        </div>
        <div className="grid gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--foreground)]">Privacy Policy URL</label>
            <Input defaultValue="https://northfield.edu/privacy" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--foreground)]">Terms of Service URL</label>
            <Input defaultValue="https://northfield.edu/terms" />
          </div>
        </div>
        <Button className="rounded-full">Save Policy Links</Button>
      </Card>

      <FeatureFlags />
      <WebhookConfig />

      <Card className="p-6 bg-[linear-gradient(135deg,rgba(46,111,104,0.05),rgba(46,111,104,0.15))] border-[var(--brand)]/30">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-[var(--foreground)]">Subscription & Billing</h2>
            <p className="text-sm text-[var(--muted)] mt-1">Manage your active SaaS plan, capacity limits, and view invoice history.</p>
          </div>
          <Button variant="secondary" className="rounded-full" asChild>
            <a href="/admin/billing">Manage Billing</a>
          </Button>
        </div>
      </Card>
    </div>
  );
}

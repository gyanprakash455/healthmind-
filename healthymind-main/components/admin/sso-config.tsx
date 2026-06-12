"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KeyRound, ShieldCheck } from "lucide-react";

export function SsoConfig() {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <KeyRound className="size-5 text-indigo-500" />
        <h3 className="font-semibold text-slate-900">SSO / Identity Provider</h3>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-sm">
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck className="size-4" /> Active Identity Provider
          </div>
          <span className="font-bold">Azure AD (SAML 2.0)</span>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 mb-1 block">Entity ID / Issuer</label>
          <Input defaultValue="https://sts.windows.net/31337-1337/" readOnly className="text-slate-500 font-mono text-xs" />
        </div>
        <Button variant="outline" className="w-full text-xs h-8">Rotate x509 Certificate</Button>
      </div>
    </Card>
  );
}

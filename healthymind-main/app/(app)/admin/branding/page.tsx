"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Palette, Upload, Settings, Loader2, Check } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export default function BrandingConfigPage() {
  const { success, error: toastError } = useToast();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [primaryColor, setPrimaryColor] = useState("#4f46e5");
  const [accentColor, setAccentColor] = useState("#10b981");
  const [platformName, setPlatformName] = useState("MindCampus");
  const [crisisHotline, setCrisisHotline] = useState("741741");

  useEffect(() => {
    fetch("/api/admin/branding")
      .then(r => r.json())
      .then(d => {
        if (d.ok && d.branding) {
          if (d.branding.primary_color) setPrimaryColor(d.branding.primary_color);
          if (d.branding.accent_color) setAccentColor(d.branding.accent_color);
          if (d.branding.platform_name) setPlatformName(d.branding.platform_name);
          if (d.branding.crisis_hotline) setCrisisHotline(d.branding.crisis_hotline);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/branding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          primary_color: primaryColor,
          accent_color: accentColor,
          platform_name: platformName,
          crisis_hotline: crisisHotline,
        }),
      });
      const data = await res.json();
      if (data.ok) success("Branding saved successfully!");
      else toastError(data.error || "Failed to save.");
    } catch {
      toastError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl animate-in fade-in duration-500">
        <div className="space-y-6">
          {[1, 2, 3].map(i => <div key={i} className="h-32 rounded-2xl bg-slate-100 animate-pulse" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100">
          <Palette className="size-5 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">White-Label Configuration</h1>
          <p className="mt-2 text-[var(--muted)]">Customize the platform appearance to match your university&apos;s brand guidelines.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Palette className="size-4" /> Brand Colors</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Primary Brand Color</Label>
                <div className="flex gap-2">
                  <Input type="color" className="w-12 h-10 p-1 cursor-pointer" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} />
                  <Input type="text" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Secondary/Accent Color</Label>
                <div className="flex gap-2">
                  <Input type="color" className="w-12 h-10 p-1 cursor-pointer" value={accentColor} onChange={e => setAccentColor(e.target.value)} />
                  <Input type="text" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="font-mono" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Upload className="size-4" /> University Logos</h3>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer">
                <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                  <Upload className="size-5 text-slate-500" />
                </div>
                <p className="font-medium text-slate-700">Upload Primary Logo (Light Theme)</p>
                <p className="text-xs text-slate-500 mt-1">PNG or SVG, max 2MB. Recommended ratio 3:1</p>
              </div>
              <div className="border-2 border-dashed border-slate-800 bg-slate-900 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer">
                <div className="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center mb-3">
                  <Upload className="size-5 text-slate-400" />
                </div>
                <p className="font-medium text-slate-200">Upload Secondary Logo (Dark Theme)</p>
                <p className="text-xs text-slate-500 mt-1">PNG with transparent background</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6 content-start">
          <Card className="p-6 bg-slate-50">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Settings className="size-4" /> Platform Copy</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Platform Name</Label>
                <Input value={platformName} onChange={e => setPlatformName(e.target.value)} />
                <p className="text-xs text-slate-500">Replaces &apos;MindCampus&apos; across emails and UI.</p>
              </div>
              <div className="space-y-2">
                <Label>Crisis Hotline Override</Label>
                <Input value={crisisHotline} onChange={e => setCrisisHotline(e.target.value)} />
              </div>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

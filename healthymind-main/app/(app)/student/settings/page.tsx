import { Card } from "@/components/ui/card";
import { DataDeletion } from "@/components/student/data-deletion";

export default function StudentSettingsPage() {
  return (
    <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] mb-6">Account Settings</h1>
      
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Notification Preferences</h2>
        <p className="text-sm text-slate-500 mb-4">Manage how MindCampus contacts you.</p>
        <div className="space-y-4 text-sm text-slate-900">
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span>Daily Nudge & Quote SMS</span>
            <input type="checkbox" defaultChecked className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
          </div>
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span>Counselor Appointment Reminders</span>
            <input type="checkbox" defaultChecked className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4 text-rose-700">Danger Zone</h2>
        <p className="text-sm text-slate-500 mb-4">Manage your data rights and privacy.</p>
        <DataDeletion />
      </Card>
    </div>
  );
}

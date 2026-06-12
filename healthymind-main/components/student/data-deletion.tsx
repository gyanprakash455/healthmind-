"use client";

import { useState } from "react";
import { Trash2, AlertOctagon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DataDeletion() {
  const [requested, setRequested] = useState(false);

  return (
    <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <AlertOctagon className="size-5" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-rose-900">GDPR / Right to be Forgotten</h4>
          <p className="text-xs text-rose-800/80 leading-relaxed max-w-md mt-1">
            Request permanent deletion of your account and all associated health data. This action is irreversible and takes 30 days to fully process.
          </p>
        </div>
      </div>
      <Button 
        variant="danger" 
        className="shrink-0"
        onClick={() => setRequested(true)}
        disabled={requested}
      >
        <Trash2 className="size-4 mr-2" />
        {requested ? "Request Pending" : "Delete My Data"}
      </Button>
    </div>
  );
}

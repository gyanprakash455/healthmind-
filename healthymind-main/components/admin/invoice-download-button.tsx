"use client";

import { useState } from "react";
import { Download, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function InvoiceDownloadButton({ id, date }: { id: string; date: string }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setDownloading(true);
    // Simulate PDF generation delay
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setDownloading(false);
    alert(`Downloaded Invoice PDF for ${date}`);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDownload}
      disabled={downloading}
      className="h-7 w-7 p-0 rounded-full text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
    >
      {downloading ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Download className="size-3.5" />
      )}
      <span className="sr-only">Download Invoice</span>
    </Button>
  );
}

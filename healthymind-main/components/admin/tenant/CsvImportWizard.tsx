'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { FileUp, CheckCircle, AlertTriangle, Eye, X } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

type Row = Record<string, string>;

const REQUIRED_COLS = ['full_name', 'email', 'password'];
const OPTIONAL_COLS = ['student_id', 'department'];

function parseCSV(text: string): { headers: string[]; rows: Row[]; errors: string[] } {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const errors: string[] = [];

  if (!lines.length) return { headers: [], rows: [], errors: ['File is empty'] };

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));

  const missingRequired = REQUIRED_COLS.filter(r => !headers.includes(r));
  if (missingRequired.length) {
    errors.push(`Missing required column(s): ${missingRequired.join(', ')}`);
  }

  const rows = lines.slice(1).map((line, idx) => {
    const vals = line.split(',').map(v => v.trim().replace(/"/g, ''));
    const row: Row = {};
    headers.forEach((h, i) => { row[h] = vals[i] ?? ''; });

    // Validate email
    const email = row['email'];
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push(`Row ${idx + 2}: Invalid email "${email}"`);
    }
    if (email && !email.endsWith('@gmail.com')) {
      errors.push(`Row ${idx + 2}: Gmail addresses only (${email} - must end with @gmail.com)`);
    }

    // Validate password strength
    const password = row['password'];
    if (password) {
      if (password.length < 8) {
        errors.push(`Row ${idx + 2}: Password must be at least 8 characters`);
      }
      if (!/[^a-zA-Z]/.test(password)) {
        errors.push(`Row ${idx + 2}: Password must contain numbers or special characters`);
      }
    }

    return row;
  }).filter(r => Object.values(r).some(v => v));

  return { headers, rows, errors };
}

export function CsvImportWizard() {
  const { success, error: toastError } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<{ headers: string[]; rows: Row[]; errors: string[] } | null>(null);
  const [status, setStatus] = useState<'idle' | 'preview' | 'uploading' | 'processing' | 'done'>('idle');

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.name.endsWith('.csv')) { toastError('Please upload a .csv file'); return; }
    setFile(f);
    const text = await f.text();
    const parsed = parseCSV(text);
    setPreview(parsed);
    setStatus('preview');
  }, [toastError]);

  const handleUpload = async () => {
    if (!file || !preview) return;
    if (preview.errors.length) { toastError('Fix validation errors before importing'); return; }

    setStatus('uploading');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/tenant/seats/import', { method: 'POST', body: formData });
      const data = await res.json();
      setStatus('processing');
      setTimeout(() => {
        setStatus('done');
        success(data.message ?? 'Import completed');
      }, 1500);
    } catch {
      toastError('Upload failed. Please try again.');
      setStatus('preview');
    }
  };

  const reset = () => { setFile(null); setPreview(null); setStatus('idle'); };

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6 mt-6">
      <h2 className="text-xl font-bold mb-2">Bulk CSV Import</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Upload a CSV with <code className="bg-muted px-1 rounded text-xs">full_name, email, password</code> to bulk provision students.
      </p>

      {status === 'idle' && (
        <div className="border-2 border-dashed rounded-xl p-8 text-center bg-muted/30">
          <FileUp className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
          />
        </div>
      )}

      {status === 'preview' && preview && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="size-4 text-indigo-500" />
              <h3 className="font-semibold">Preview ({preview.rows.length} rows)</h3>
            </div>
            <button onClick={reset} className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1">
              <X className="size-3" /> Reset
            </button>
          </div>

          {preview.errors.length > 0 && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 space-y-1">
              <p className="text-sm font-semibold text-rose-700 flex items-center gap-2">
                <AlertTriangle className="size-4" /> {preview.errors.length} validation error(s)
              </p>
              {preview.errors.map((e, i) => (
                <p key={i} className="text-xs text-rose-600 pl-6">{e}</p>
              ))}
            </div>
          )}

          {preview.rows.length > 0 && (
            <div className="rounded-lg border overflow-hidden">
              <div className="overflow-x-auto max-h-48">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold">
                    <tr>{preview.headers.map(h => <th key={h} className="px-3 py-2 text-left">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y">
                    {preview.rows.slice(0, 5).map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        {preview.headers.map(h => <td key={h} className="px-3 py-2 text-slate-700">{row[h] || '—'}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {preview.rows.length > 5 && (
                <p className="text-xs text-center text-slate-400 py-2 bg-slate-50 border-t">
                  +{preview.rows.length - 5} more rows not shown
                </p>
              )}
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={preview.errors.length > 0 || !preview.rows.length}
            className="w-full"
          >
            Import {preview.rows.length} Records
          </Button>
        </div>
      )}

      {status === 'uploading' && (
        <div className="text-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="font-medium">Uploading securely...</p>
        </div>
      )}

      {status === 'processing' && (
        <div className="text-center p-8 text-amber-600 bg-amber-50 rounded-xl">
          <AlertTriangle className="h-8 w-8 mx-auto mb-4" />
          <p className="font-medium">Job Queued. Processing in background.</p>
          <p className="text-sm mt-2 opacity-80">You can close this window. We'll email you when done.</p>
        </div>
      )}

      {status === 'done' && (
        <div className="text-center p-8 text-green-600 bg-green-50 rounded-xl">
          <CheckCircle className="h-8 w-8 mx-auto mb-4" />
          <p className="font-bold text-lg">Import Successful</p>
          <Button variant="outline" className="mt-6" onClick={reset}>Upload Another</Button>
        </div>
      )}
    </div>
  );
}

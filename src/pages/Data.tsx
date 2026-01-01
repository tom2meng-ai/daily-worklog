import { useRef, useState } from 'react';
import { clearAllData, exportAllData, importAllData } from '../services/data';

const downloadJson = (payload: unknown) => {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `logops-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

export function DataPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleExport = async () => {
    setError('');
    const payload = await exportAllData();
    downloadJson(payload);
    setStatus('Exported backup.');
  };

  const handleImportClick = () => {
    setStatus('');
    setError('');
    fileInputRef.current?.click();
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const confirmOverwrite = window.confirm(
      'Import will overwrite all existing data. Have you exported a backup?',
    );
    if (!confirmOverwrite) {
      return;
    }

    const secondConfirm = window.confirm('Confirm overwrite import? This cannot be undone.');
    if (!secondConfirm) {
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      await importAllData(parsed);
      setStatus('Import completed. Refresh to view data.');
    } catch (err) {
      console.error(err);
      setError('Import failed. Please check the JSON file.');
    } finally {
      event.target.value = '';
    }
  };

  const handleClear = async () => {
    const confirmExport = window.confirm('Clear all data? We recommend exporting a backup first.');
    if (!confirmExport) {
      return;
    }
    const confirmClear = window.confirm('Final confirmation: clear ALL local data?');
    if (!confirmClear) {
      return;
    }

    await clearAllData();
    setStatus('All data cleared. Refresh to reinitialize defaults.');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Data</h1>
        <p className="mt-2 text-sm text-slate-600">Backup, restore, or clear your local data.</p>
      </div>

      {error && <div className="text-sm text-rose-600">{error}</div>}
      {status && <div className="text-sm text-emerald-600">{status}</div>}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          onClick={handleExport}
        >
          Export JSON
        </button>
        <button
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
          onClick={handleImportClick}
        >
          Import JSON (overwrite)
        </button>
        <button
          className="rounded-md border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600"
          onClick={handleClear}
        >
          Clear Local Data
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleImportFile}
      />

      <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        Export includes projects, entries, settings, and achievements. Import will overwrite all local data.
      </div>
    </div>
  );
}

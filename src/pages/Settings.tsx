import { useEffect, useState } from 'react';
import { settingsRepo } from '../repo';
import type { AppSettings } from '../types';

export function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    settingsRepo
      .get()
      .then((data) => setSettings(data))
      .catch((err) => {
        console.error(err);
        setError('Failed to load settings.');
      });
  }, []);

  const toggleAchievements = async () => {
    if (!settings) {
      return;
    }
    const next = { ...settings, achievementsEnabled: !settings.achievementsEnabled };
    setSettings(next);
    await settingsRepo.set(next);
    setStatus('Settings saved.');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-2 text-sm text-slate-600">Basic preferences for LogOps.</p>
      </div>

      {error && <div className="text-sm text-rose-600">{error}</div>}
      {status && <div className="text-sm text-emerald-600">{status}</div>}

      {settings && (
        <div className="space-y-3">
          <label className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3">
            <span className="text-sm text-slate-700">Achievements enabled</span>
            <input
              type="checkbox"
              checked={settings.achievementsEnabled}
              onChange={toggleAchievements}
            />
          </label>
          <div className="text-sm text-slate-500">Current project: {settings.currentProjectId}</div>
        </div>
      )}
    </div>
  );
}

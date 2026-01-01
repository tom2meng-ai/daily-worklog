import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { entryRepo, projectRepo, settingsRepo } from '../repo';
import type { DailyEntry, Project } from '../types';

export function LogsPage() {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      const settings = await settingsRepo.get();
      const currentProject = await projectRepo.get(settings.currentProjectId);
      setProject(currentProject ?? null);

      if (!settings.currentProjectId) {
        setEntries([]);
        return;
      }

      const list = await entryRepo.listRecent(settings.currentProjectId, 50);
      setEntries(list);
    };

    load().catch((err) => {
      console.error(err);
      setError('Failed to load logs.');
    });
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Logs</h1>
        <p className="mt-2 text-sm text-slate-600">
          {project ? `Project: ${project.name}` : 'Select a project in Today.'}
        </p>
      </div>

      {error && <div className="text-sm text-rose-600">{error}</div>}

      <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
        {entries.length === 0 && (
          <div className="p-4 text-sm text-slate-500">No entries yet.</div>
        )}
        {entries.map((entry) => (
          <Link
            key={entry.id}
            to={`/logs/${entry.date}`}
            className="block p-4 transition hover:bg-slate-50"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">{entry.date}</div>
                <div className="text-xs text-slate-500">
                  {entry.keyDeliverable || 'No key deliverable'}
                </div>
              </div>
              <div className="text-xs text-slate-400">Edit</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

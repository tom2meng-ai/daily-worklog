import { useEffect, useMemo, useState } from 'react';
import { MetricsFields, type MetricsState } from '../components/today/MetricsFields';
import { ProjectPicker } from '../components/today/ProjectPicker';
import { entryRepo, projectRepo, settingsRepo } from '../repo';
import type { AppSettings, DailyEntry, Project } from '../types';
import { recordAchievementEvent } from '../services/achievements';
import { todayISO } from '../utils/date';

const buildMetricsState = (
  project?: Project,
  existing?: Record<string, Record<string, number | string>>,
): MetricsState => {
  if (!project) {
    return {};
  }

  const next: MetricsState = {};
  Object.entries(project.metricsSchema).forEach(([channelId, items]) => {
    next[channelId] = {};
    items.forEach((metric) => {
      const existingValue = existing?.[channelId]?.[metric.key];
      if (existingValue !== undefined) {
        next[channelId][metric.key] = existingValue;
      }
    });
  });
  return next;
};

const sanitizeMetrics = (state: MetricsState): Record<string, Record<string, number | string>> => {
  const cleaned: Record<string, Record<string, number | string>> = {};
  Object.entries(state).forEach(([channelId, values]) => {
    Object.entries(values).forEach(([key, value]) => {
      if (value === '' || value === undefined || value === null) {
        return;
      }
      if (typeof value === 'number' && Number.isNaN(value)) {
        return;
      }
      if (!cleaned[channelId]) {
        cleaned[channelId] = {};
      }
      cleaned[channelId][key] = value;
    });
  });
  return cleaned;
};

const findRevenueMetric = (
  project: Project | undefined,
  metrics: Record<string, Record<string, number | string>>,
): number => {
  if (!project) {
    return 0;
  }

  for (const [channelId, items] of Object.entries(project.metricsSchema)) {
    const revenueMetric = items.find((metric) => metric.key === 'revenue');
    if (!revenueMetric) {
      continue;
    }
    const raw = metrics[channelId]?.[revenueMetric.key];
    if (typeof raw === 'number') {
      return raw;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export function TodayPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [currentProjectId, setCurrentProjectId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [mode, setMode] = useState<'simple' | 'standard'>('simple');
  const [keyDeliverable, setKeyDeliverable] = useState('');
  const [metrics, setMetrics] = useState<MetricsState>({});
  const [stageNote, setStageNote] = useState('');
  const [blockers, setBlockers] = useState('');
  const [focusScore, setFocusScore] = useState<number | ''>('');
  const [tomorrowKeyDeliverable, setTomorrowKeyDeliverable] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const currentProject = useMemo(
    () => projects.find((project) => project.id === currentProjectId),
    [projects, currentProjectId],
  );

  useEffect(() => {
    const load = async () => {
      const [loadedProjects, loadedSettings] = await Promise.all([
        projectRepo.list(),
        settingsRepo.get(),
      ]);
      setProjects(loadedProjects);
      setSettings(loadedSettings);
      setCurrentProjectId(loadedSettings.currentProjectId || loadedProjects[0]?.id || '');
      setMode(loadedSettings.defaultMode);
    };

    load().catch((err) => {
      console.error(err);
      setError('Failed to load settings.');
    });
  }, []);

  useEffect(() => {
    if (!currentProjectId) {
      return;
    }
    const loadEntry = async () => {
      const entry = await entryRepo.getByDate(currentProjectId, date);
      if (entry) {
        setKeyDeliverable(entry.keyDeliverable ?? '');
        setStageNote(entry.stageNote ?? '');
        setBlockers(entry.blockers ?? '');
        setFocusScore(entry.focusScore ?? '');
        setTomorrowKeyDeliverable(entry.tomorrowKeyDeliverable ?? '');
        setMetrics(buildMetricsState(currentProject, entry.metrics));
      } else {
        setKeyDeliverable('');
        setStageNote('');
        setBlockers('');
        setFocusScore('');
        setTomorrowKeyDeliverable('');
        setMetrics(buildMetricsState(currentProject));
      }
    };

    loadEntry().catch((err) => {
      console.error(err);
      setError('Failed to load entry.');
    });
  }, [currentProjectId, currentProject, date]);

  const handleProjectChange = async (nextId: string) => {
    setCurrentProjectId(nextId);
    if (settings) {
      const nextSettings: AppSettings = { ...settings, currentProjectId: nextId };
      setSettings(nextSettings);
      await settingsRepo.set(nextSettings);
    }
  };

  const handleMetricChange = (channelId: string, metricKey: string, value: number | string) => {
    setMetrics((prev) => ({
      ...prev,
      [channelId]: {
        ...prev[channelId],
        [metricKey]: value,
      },
    }));
  };

  const handleSave = async () => {
    setError('');
    setStatus('');

    if (!currentProjectId) {
      setError('Please select a project.');
      return;
    }

    if (settings?.forceKeyDeliverable && !keyDeliverable.trim()) {
      setError('Key deliverable is required.');
      return;
    }

    const cleanedMetrics = sanitizeMetrics(metrics);
    const entry: DailyEntry = {
      id: `${currentProjectId}:${date}`,
      projectId: currentProjectId,
      date,
      keyDeliverable: keyDeliverable.trim() || undefined,
      metrics: cleanedMetrics,
      stageNote: stageNote.trim() || undefined,
      blockers: blockers.trim() || undefined,
      focusScore: focusScore === '' ? undefined : Number(focusScore),
      tomorrowKeyDeliverable: tomorrowKeyDeliverable.trim() || undefined,
      idx_deepMin: 0,
      idx_focusScore: focusScore === '' ? 0 : Number(focusScore),
      idx_revenue: findRevenueMetric(currentProject, cleanedMetrics),
    };

    await entryRepo.upsert(entry);
    await recordAchievementEvent(
      {
        type: 'ENTRY_SAVED',
        scope: `project:${currentProjectId}`,
        createdAt: new Date().toISOString(),
        payload: { date, keyDeliverable: keyDeliverable.trim() || null },
      },
      { projectId: currentProjectId, date, keyDeliverable: keyDeliverable.trim() },
    );
    setStatus('Saved.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Today</h1>
        <p className="mt-2 text-sm text-slate-600">Track the essentials and save fast.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">Date</span>
          <input
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <ProjectPicker projects={projects} value={currentProjectId} onChange={handleProjectChange} />
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">Mode</span>
          <select
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={mode}
            onChange={(event) => setMode(event.target.value as 'simple' | 'standard')}
          >
            <option value="simple">Simple</option>
            <option value="standard">Standard</option>
          </select>
        </label>
      </div>

      <div className="space-y-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">
            Key deliverable{settings?.forceKeyDeliverable ? ' *' : ''}
          </span>
          <input
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={keyDeliverable}
            onChange={(event) => setKeyDeliverable(event.target.value)}
            placeholder="What must be delivered today?"
          />
        </label>

        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <div className="text-sm font-semibold text-slate-700">Metrics</div>
          <div className="mt-3">
            <MetricsFields project={currentProject} metrics={metrics} onChange={handleMetricChange} />
          </div>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">Six-stage note</span>
          <textarea
            className="min-h-[90px] rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={stageNote}
            onChange={(event) => setStageNote(event.target.value)}
            placeholder="需求 / 验证 / MVP / 流量 / 反馈 / 迭代"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">Blockers</span>
          <input
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={blockers}
            onChange={(event) => setBlockers(event.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">Focus score (0-10)</span>
          <input
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            type="number"
            min={0}
            max={10}
            value={focusScore}
            onChange={(event) =>
              setFocusScore(event.target.value === '' ? '' : Number(event.target.value))
            }
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">Tomorrow key deliverable</span>
          <input
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={tomorrowKeyDeliverable}
            onChange={(event) => setTomorrowKeyDeliverable(event.target.value)}
          />
        </label>

        {mode === 'standard' && (
          <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
            Standard mode blocks (Top3, deliverables, experiments, signals, focus time, energy score, tags) will
            be added next.
          </div>
        )}
      </div>

      {error && <div className="text-sm text-rose-600">{error}</div>}
      {status && <div className="text-sm text-emerald-600">{status}</div>}

      <button
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        onClick={handleSave}
      >
        Save
      </button>
    </div>
  );
}

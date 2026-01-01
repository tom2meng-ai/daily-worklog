import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MetricsFields, type MetricsState } from '../components/today/MetricsFields';
import { entryRepo, projectRepo, settingsRepo } from '../repo';
import { recordAchievementEvent } from '../services/achievements';
import type { AppSettings, DailyEntry, Project } from '../types';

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

export function LogDetailPage() {
  const { date } = useParams();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [keyDeliverable, setKeyDeliverable] = useState('');
  const [metrics, setMetrics] = useState<MetricsState>({});
  const [stageNote, setStageNote] = useState('');
  const [blockers, setBlockers] = useState('');
  const [focusScore, setFocusScore] = useState<number | ''>('');
  const [tomorrowKeyDeliverable, setTomorrowKeyDeliverable] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const projectId = settings?.currentProjectId ?? '';

  const header = useMemo(() => {
    if (!date) {
      return 'Missing date';
    }
    return `Edit ${date}`;
  }, [date]);

  useEffect(() => {
    const load = async () => {
      const currentSettings = await settingsRepo.get();
      setSettings(currentSettings);
      if (!currentSettings.currentProjectId) {
        setProject(null);
        return;
      }
      const currentProject = await projectRepo.get(currentSettings.currentProjectId);
      setProject(currentProject ?? null);
    };

    load().catch((err) => {
      console.error(err);
      setError('Failed to load settings.');
    });
  }, []);

  useEffect(() => {
    if (!date || !projectId) {
      return;
    }

    const loadEntry = async () => {
      const entry = await entryRepo.getByDate(projectId, date);
      if (entry) {
        setKeyDeliverable(entry.keyDeliverable ?? '');
        setStageNote(entry.stageNote ?? '');
        setBlockers(entry.blockers ?? '');
        setFocusScore(entry.focusScore ?? '');
        setTomorrowKeyDeliverable(entry.tomorrowKeyDeliverable ?? '');
        setMetrics(buildMetricsState(project ?? undefined, entry.metrics));
      } else {
        setKeyDeliverable('');
        setStageNote('');
        setBlockers('');
        setFocusScore('');
        setTomorrowKeyDeliverable('');
        setMetrics(buildMetricsState(project ?? undefined));
      }
    };

    loadEntry().catch((err) => {
      console.error(err);
      setError('Failed to load entry.');
    });
  }, [date, projectId, project]);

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
    if (!date || !projectId) {
      setError('Missing date or project.');
      return;
    }

    if (settings?.forceKeyDeliverable && !keyDeliverable.trim()) {
      setError('Key deliverable is required.');
      return;
    }

    setError('');
    setStatus('');

    const cleanedMetrics = sanitizeMetrics(metrics);

    const entry: DailyEntry = {
      id: `${projectId}:${date}`,
      projectId,
      date,
      keyDeliverable: keyDeliverable.trim() || undefined,
      metrics: cleanedMetrics,
      stageNote: stageNote.trim() || undefined,
      blockers: blockers.trim() || undefined,
      focusScore: focusScore === '' ? undefined : Number(focusScore),
      tomorrowKeyDeliverable: tomorrowKeyDeliverable.trim() || undefined,
      idx_deepMin: 0,
      idx_focusScore: focusScore === '' ? 0 : Number(focusScore),
      idx_revenue: findRevenueMetric(project ?? undefined, cleanedMetrics),
    };

    await entryRepo.upsert(entry);
    await recordAchievementEvent(
      {
        type: 'ENTRY_SAVED',
        scope: `project:${projectId}`,
        createdAt: new Date().toISOString(),
        payload: { date, keyDeliverable: keyDeliverable.trim() || null },
      },
      { projectId, date, keyDeliverable: keyDeliverable.trim() },
    );
    setStatus('Saved.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{header}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {project ? `Project: ${project.name}` : 'No project selected.'}
        </p>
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
          />
        </label>

        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <div className="text-sm font-semibold text-slate-700">Metrics</div>
          <div className="mt-3">
            <MetricsFields project={project ?? undefined} metrics={metrics} onChange={handleMetricChange} />
          </div>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">Six-stage note</span>
          <textarea
            className="min-h-[90px] rounded-md border border-slate-300 px-3 py-2 text-sm"
            value={stageNote}
            onChange={(event) => setStageNote(event.target.value)}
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

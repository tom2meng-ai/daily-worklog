import { useEffect, useMemo, useState } from 'react';
import { entryRepo, projectRepo, settingsRepo } from '../repo';
import { recordAchievementEvent } from '../services/achievements';
import { buildMetricSummaries, buildWeeklyMarkdown, type MetricSummary } from '../services/review';
import type { Project } from '../types';
import { getWeekRange } from '../utils/date';

const formatValue = (summary: MetricSummary): string => {
  if (summary.aggregate === 'avg') {
    return summary.value.toFixed(2);
  }
  return Number.isInteger(summary.value) ? String(summary.value) : summary.value.toFixed(2);
};

export function ReviewPage() {
  const [project, setProject] = useState<Project | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [summaries, setSummaries] = useState<MetricSummary[]>([]);
  const [markdown, setMarkdown] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const weekLabel = useMemo(() => {
    if (!startDate || !endDate) {
      return '';
    }
    return `${startDate} to ${endDate}`;
  }, [startDate, endDate]);

  useEffect(() => {
    const load = async () => {
      const { startDate: start, endDate: end } = getWeekRange(new Date());
      setStartDate(start);
      setEndDate(end);

      const settings = await settingsRepo.get();
      if (!settings.currentProjectId) {
        setError('No project selected.');
        return;
      }

      const currentProject = await projectRepo.get(settings.currentProjectId);
      if (!currentProject) {
        setError('Project not found.');
        return;
      }

      setProject(currentProject);
      const entries = await entryRepo.listRange(settings.currentProjectId, start, end);
      const nextSummaries = buildMetricSummaries(entries, currentProject);
      setSummaries(nextSummaries);
      setMarkdown(
        buildWeeklyMarkdown({
          projectName: currentProject.name,
          startDate: start,
          endDate: end,
          summaries: nextSummaries,
        }),
      );
    };

    load().catch((err) => {
      console.error(err);
      setError('Failed to load review data.');
    });
  }, []);

  const handleCopy = async () => {
    if (!markdown) {
      setError('No markdown to copy.');
      return;
    }

    setError('');
    setStatus('');

    try {
      await navigator.clipboard.writeText(markdown);
      if (project) {
        await recordAchievementEvent({
          type: 'REVIEW_GENERATED',
          scope: `project:${project.id}`,
          createdAt: new Date().toISOString(),
          payload: { startDate, endDate },
        });
      }
      setStatus('Copied to clipboard.');
    } catch (err) {
      console.error(err);
      setError('Copy failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Review</h1>
        <p className="mt-2 text-sm text-slate-600">
          {project ? `Project: ${project.name}` : 'No project selected.'}
        </p>
        {weekLabel && <p className="text-sm text-slate-500">Week: {weekLabel} (Mon-Sun)</p>}
      </div>

      {error && <div className="text-sm text-rose-600">{error}</div>}
      {status && <div className="text-sm text-emerald-600">{status}</div>}

      <div className="grid gap-3 md:grid-cols-3">
        {summaries.map((summary) => (
          <div
            key={summary.id}
            className="rounded-md border border-slate-200 bg-white p-3 shadow-sm"
          >
            <div className="text-xs uppercase tracking-wide text-slate-500">
              {summary.aggregate}
            </div>
            <div className="text-lg font-semibold text-slate-900">{formatValue(summary)}</div>
            <div className="text-sm text-slate-600">{summary.label}</div>
          </div>
        ))}
      </div>

      <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
        <div className="text-sm font-semibold text-slate-700">Markdown Preview</div>
        <pre className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{markdown}</pre>
      </div>

      <button
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        onClick={handleCopy}
      >
        Copy Markdown
      </button>
    </div>
  );
}

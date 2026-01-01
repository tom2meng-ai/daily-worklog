import type { DailyEntry, Project } from '../types';

export interface MetricSummary {
  id: string;
  label: string;
  aggregate: 'sum' | 'avg' | 'max';
  value: number;
}

const toNumber = (value: number | string | undefined): number | null => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

export const buildMetricSummaries = (entries: DailyEntry[], project: Project): MetricSummary[] => {
  const summaries: MetricSummary[] = [];

  Object.entries(project.metricsSchema).forEach(([channelId, items]) => {
    items.forEach((metric) => {
      const values: number[] = [];
      entries.forEach((entry) => {
        const raw = entry.metrics?.[channelId]?.[metric.key];
        const numeric = toNumber(raw as number | string | undefined);
        if (numeric !== null) {
          values.push(numeric);
        }
      });

      let value = 0;
      if (values.length > 0) {
        if (metric.aggregate === 'sum') {
          value = values.reduce((acc, item) => acc + item, 0);
        } else if (metric.aggregate === 'avg') {
          value = values.reduce((acc, item) => acc + item, 0) / values.length;
        } else {
          value = Math.max(...values);
        }
      }

      summaries.push({
        id: `${channelId}:${metric.key}`,
        label: metric.label,
        aggregate: metric.aggregate,
        value,
      });
    });
  });

  return summaries;
};

export const buildWeeklyMarkdown = (params: {
  projectName: string;
  startDate: string;
  endDate: string;
  summaries: MetricSummary[];
}): string => {
  const { projectName, startDate, endDate, summaries } = params;
  const metricsLines = summaries
    .map((item) => `- ${item.label} (${item.aggregate}): ${item.value}`)
    .join('\n');

  return [
    `# Weekly Review - ${projectName}`,
    `Range: ${startDate} to ${endDate}`,
    '',
    '## Metrics Summary',
    metricsLines || '- (no metrics)',
    '',
    '## 7 Questions',
    '1. This week\'s top outcomes?',
    '2. Key deliverables shipped?',
    '3. Which metrics moved and why?',
    '4. Experiments run and learnings?',
    '5. Biggest blockers?',
    '6. Next week priorities?',
    '7. Support needed?',
    '',
  ].join('\n');
};

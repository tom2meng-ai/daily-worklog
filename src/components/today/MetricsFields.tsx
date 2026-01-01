import type { Project } from '../../types';

type MetricsState = Record<string, Record<string, number | string>>;

type MetricValueSetter = (channelId: string, metricKey: string, value: number | string) => void;

interface MetricsFieldsProps {
  project?: Project;
  metrics: MetricsState;
  onChange: MetricValueSetter;
}

export function MetricsFields({ project, metrics, onChange }: MetricsFieldsProps) {
  if (!project) {
    return <div className="text-sm text-slate-500">No project selected.</div>;
  }

  const schemaEntries = Object.entries(project.metricsSchema);

  if (schemaEntries.length === 0) {
    return <div className="text-sm text-slate-500">No metrics configured.</div>;
  }

  return (
    <div className="space-y-4">
      {schemaEntries.map(([channelId, items]) => (
        <div key={channelId} className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {project.channels.find((channel) => channel.id === channelId)?.name || channelId}
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {items.map((metric) => {
              const value = metrics[channelId]?.[metric.key];
              const inputType = metric.type === 'number' ? 'number' : 'text';
              return (
                <label key={metric.key} className="flex flex-col gap-1 text-sm">
                  <span className="text-slate-600">{metric.label}</span>
                  <input
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                    type={inputType}
                    value={value ?? ''}
                    onChange={(event) => {
                      const nextValue =
                        metric.type === 'number'
                          ? event.target.value === ''
                            ? ''
                            : Number(event.target.value)
                          : event.target.value;
                      onChange(channelId, metric.key, nextValue);
                    }}
                  />
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export type { MetricsState };

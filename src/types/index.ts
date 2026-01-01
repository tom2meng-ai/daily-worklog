export type Stage = 'demand' | 'validation' | 'mvp' | 'growth' | 'feedback' | 'iteration';

export type MetricAggregate = 'sum' | 'avg' | 'max';

export type MetricType = 'number' | 'text';

export interface MetricSchemaItem {
  key: string;
  label: string;
  type: MetricType;
  aggregate: MetricAggregate;
}

export interface ProjectChannel {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  name: string;
  channels: ProjectChannel[];
  metricsSchema: Record<string, MetricSchemaItem[]>;
  deliverableTypes: { id: string; label: string }[];
  dailyGoals: {
    deliverableMin: number;
    experimentMin: number;
    deepMin: number;
  };
}

export interface DailyEntry {
  id: string;
  projectId: string;
  date: string;
  keyDeliverable?: string;
  metrics: Record<string, Record<string, number | string>>;
  stageNote?: string;
  blockers?: string;
  focusScore?: number;
  tomorrowKeyDeliverable?: string;
  idx_deepMin: number;
  idx_focusScore: number;
  idx_revenue: number;
}

export type AchievementEventType =
  | 'ENTRY_SAVED'
  | 'DELIVERABLE_ADDED'
  | 'EXPERIMENT_ADDED'
  | 'REVIEW_GENERATED';

export interface AchievementEvent {
  id?: number;
  type: AchievementEventType;
  scope: string;
  createdAt: string;
  payload?: Record<string, unknown>;
}

export interface AchievementProgress {
  id: string;
  scope: string;
  progress: number;
  target: number;
  updatedAt: string;
}

export interface AchievementUnlocked {
  id: string;
  scope: string;
  unlockedAt: string;
}

export interface AppSettings {
  id: string;
  defaultMode: 'simple' | 'standard';
  forceKeyDeliverable: boolean;
  achievementsEnabled: boolean;
  currentProjectId: string;
}

export interface MetaRecord {
  key: string;
  value: string;
}

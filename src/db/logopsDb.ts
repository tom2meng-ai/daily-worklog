import Dexie, { Table } from 'dexie';
import type {
  AchievementEvent,
  AchievementProgress,
  AchievementUnlocked,
  AppSettings,
  DailyEntry,
  MetaRecord,
  Project,
} from '../types';

export class LogOpsDb extends Dexie {
  projects!: Table<Project, string>;
  entries!: Table<DailyEntry, string>;
  achievement_events!: Table<AchievementEvent, number>;
  achievement_progress!: Table<AchievementProgress, [string, string]>;
  achievement_unlocked!: Table<AchievementUnlocked, [string, string]>;
  settings!: Table<AppSettings, string>;
  meta!: Table<MetaRecord, string>;

  constructor() {
    super('logops_db');
    this.version(1).stores({
      projects: 'id',
      entries:
        'id, projectId, date, [projectId+date], idx_deepMin, idx_focusScore, idx_revenue',
      achievement_events: '++id, type, scope, createdAt',
      achievement_progress: '[id+scope], id, scope, updatedAt',
      achievement_unlocked: '[id+scope], id, scope, unlockedAt',
      settings: 'id',
      meta: 'key',
    });
  }
}

export const db = new LogOpsDb();

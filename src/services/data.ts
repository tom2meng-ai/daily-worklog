import { db } from '../db/logopsDb';
import type {
  AchievementEvent,
  AchievementProgress,
  AchievementUnlocked,
  AppSettings,
  DailyEntry,
  Project,
} from '../types';

export interface ExportPayload {
  projects: Project[];
  entries: DailyEntry[];
  settings: AppSettings[];
  achievement_events: AchievementEvent[];
  achievement_progress: AchievementProgress[];
  achievement_unlocked: AchievementUnlocked[];
  meta: { key: string; value: string }[];
}

const ensureArray = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

export const exportAllData = async (): Promise<ExportPayload> => {
  const [projects, entries, settings, events, progress, unlocked, meta] = await Promise.all([
    db.projects.toArray(),
    db.entries.toArray(),
    db.settings.toArray(),
    db.achievement_events.toArray(),
    db.achievement_progress.toArray(),
    db.achievement_unlocked.toArray(),
    db.meta.toArray(),
  ]);

  return {
    projects,
    entries,
    settings,
    achievement_events: events,
    achievement_progress: progress,
    achievement_unlocked: unlocked,
    meta,
  };
};

export const importAllData = async (payload: Partial<ExportPayload>): Promise<void> => {
  const projects = ensureArray<Project>(payload.projects);
  const entries = ensureArray<DailyEntry>(payload.entries);
  const settings = ensureArray<AppSettings>(payload.settings);
  const events = ensureArray<AchievementEvent>(payload.achievement_events);
  const progress = ensureArray<AchievementProgress>(payload.achievement_progress);
  const unlocked = ensureArray<AchievementUnlocked>(payload.achievement_unlocked);
  const meta = ensureArray<{ key: string; value: string }>(payload.meta);

  await db.transaction(
    'rw',
    db.projects,
    db.entries,
    db.settings,
    db.achievement_events,
    db.achievement_progress,
    db.achievement_unlocked,
    db.meta,
    async () => {
      await db.projects.clear();
      await db.entries.clear();
      await db.settings.clear();
      await db.achievement_events.clear();
      await db.achievement_progress.clear();
      await db.achievement_unlocked.clear();
      await db.meta.clear();

      if (projects.length) {
        await db.projects.bulkPut(projects);
      }
      if (entries.length) {
        await db.entries.bulkPut(entries);
      }
      if (settings.length) {
        await db.settings.bulkPut(settings);
      }
      if (events.length) {
        await db.achievement_events.bulkPut(events);
      }
      if (progress.length) {
        await db.achievement_progress.bulkPut(progress);
      }
      if (unlocked.length) {
        await db.achievement_unlocked.bulkPut(unlocked);
      }
      if (meta.length) {
        await db.meta.bulkPut(meta);
      }
    },
  );
};

export const clearAllData = async (): Promise<void> => {
  await db.transaction(
    'rw',
    db.projects,
    db.entries,
    db.settings,
    db.achievement_events,
    db.achievement_progress,
    db.achievement_unlocked,
    db.meta,
    async () => {
      await db.projects.clear();
      await db.entries.clear();
      await db.settings.clear();
      await db.achievement_events.clear();
      await db.achievement_progress.clear();
      await db.achievement_unlocked.clear();
      await db.meta.clear();
    },
  );
};

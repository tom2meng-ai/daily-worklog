import { entryRepo, settingsRepo } from '../repo';
import type { AchievementEvent, AchievementUnlocked } from '../types';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  scope: 'project' | 'global';
}

const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'streak_3',
    title: '3-day streak',
    description: 'Record entries 3 days in a row.',
    target: 3,
    scope: 'project',
  },
  {
    id: 'streak_7',
    title: '7-day streak',
    description: 'Record entries 7 days in a row.',
    target: 7,
    scope: 'project',
  },
  {
    id: 'first_deliverable',
    title: 'First deliverable',
    description: 'Save an entry with a key deliverable.',
    target: 1,
    scope: 'project',
  },
  {
    id: 'first_review',
    title: 'First review',
    description: 'Generate your first weekly review.',
    target: 1,
    scope: 'project',
  },
];

const toISODate = (date: Date): string => date.toISOString().slice(0, 10);

const addDays = (iso: string, delta: number): string => {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + delta);
  return toISODate(date);
};

const emitToast = (message: string) => {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(new CustomEvent('logops:toast', { detail: { message } }));
};

const scopeProject = (projectId: string) => `project:${projectId}`;

const unlockAchievement = async (unlocked: AchievementUnlocked, unlockedSet: Set<string>) => {
  if (unlockedSet.has(unlocked.id)) {
    return false;
  }
  const { achievementRepo } = await import('../repo');
  await achievementRepo.unlock(unlocked);
  unlockedSet.add(unlocked.id);
  return true;
};

const updateProgress = async (id: string, scope: string, progress: number, target: number) => {
  const { achievementRepo } = await import('../repo');
  await achievementRepo.upsertProgress({
    id,
    scope,
    progress,
    target,
    updatedAt: new Date().toISOString(),
  });
};

const computeStreak = async (projectId: string, date: string): Promise<number> => {
  const start = addDays(date, -30);
  const entries = await entryRepo.listRange(projectId, start, date);
  const dates = new Set(entries.map((entry) => entry.date));
  let streak = 0;
  let cursor = date;
  while (dates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
};

export const listAchievements = (scope: string): AchievementDefinition[] => {
  if (scope.startsWith('project:')) {
    return ACHIEVEMENTS.filter((item) => item.scope === 'project');
  }
  return ACHIEVEMENTS.filter((item) => item.scope === 'global');
};

export const recordAchievementEvent = async (
  event: AchievementEvent,
  payload?: { projectId?: string; date?: string; keyDeliverable?: string },
): Promise<void> => {
  const { achievementRepo } = await import('../repo');
  await achievementRepo.addEvent(event);

  const settings = await settingsRepo.get();
  if (!settings.achievementsEnabled) {
    return;
  }

  const scope = event.scope;
  const unlocked = await achievementRepo.listUnlocked(scope);
  const unlockedSet = new Set(unlocked.map((item) => item.id));

  if (event.type === 'ENTRY_SAVED' && payload?.projectId && payload?.date) {
    if (payload.keyDeliverable?.trim()) {
      const unlockedNow = await unlockAchievement(
        {
          id: 'first_deliverable',
          scope,
          unlockedAt: new Date().toISOString(),
        },
        unlockedSet,
      );
      if (unlockedNow) {
        emitToast('Achievement unlocked: First deliverable');
      }
    }

    const streak = await computeStreak(payload.projectId, payload.date);
    await updateProgress('streak_3', scope, Math.min(streak, 3), 3);
    await updateProgress('streak_7', scope, Math.min(streak, 7), 7);

    if (streak >= 3) {
      const unlockedNow = await unlockAchievement(
        {
          id: 'streak_3',
          scope,
          unlockedAt: new Date().toISOString(),
        },
        unlockedSet,
      );
      if (unlockedNow) {
        emitToast('Achievement unlocked: 3-day streak');
      }
    }

    if (streak >= 7) {
      const unlockedNow = await unlockAchievement(
        {
          id: 'streak_7',
          scope,
          unlockedAt: new Date().toISOString(),
        },
        unlockedSet,
      );
      if (unlockedNow) {
        emitToast('Achievement unlocked: 7-day streak');
      }
    }
  }

  if (event.type === 'REVIEW_GENERATED') {
    const unlockedNow = await unlockAchievement(
      {
        id: 'first_review',
        scope,
        unlockedAt: new Date().toISOString(),
      },
      unlockedSet,
    );
    if (unlockedNow) {
      emitToast('Achievement unlocked: First review');
    }
  }
};

export const getScopeForProject = (projectId: string) => scopeProject(projectId);

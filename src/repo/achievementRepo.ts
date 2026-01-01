import { db } from '../db/logopsDb';
import type { AchievementEvent, AchievementProgress, AchievementUnlocked } from '../types';

export class AchievementRepository {
  async addEvent(event: AchievementEvent): Promise<number> {
    return db.achievement_events.add(event);
  }

  async listUnlocked(scope: string): Promise<AchievementUnlocked[]> {
    return db.achievement_unlocked.where('scope').equals(scope).toArray();
  }

  async getProgress(id: string, scope: string): Promise<AchievementProgress | undefined> {
    return db.achievement_progress.get([id, scope]);
  }

  async upsertProgress(progress: AchievementProgress): Promise<void> {
    await db.achievement_progress.put(progress);
  }

  async unlock(unlocked: AchievementUnlocked): Promise<void> {
    await db.achievement_unlocked.put(unlocked);
  }
}

export const achievementRepo = new AchievementRepository();

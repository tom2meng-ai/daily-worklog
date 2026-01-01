import { db } from '../db/logopsDb';
import type { AppSettings } from '../types';
import { DEFAULT_SETTINGS } from '../utils/defaults';

export class SettingsRepository {
  async get(): Promise<AppSettings> {
    const existing = await db.settings.get(DEFAULT_SETTINGS.id);
    if (existing) {
      return { ...DEFAULT_SETTINGS, ...existing };
    }

    await db.settings.put(DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS };
  }

  async set(settings: AppSettings): Promise<void> {
    await db.settings.put(settings);
  }
}

export const settingsRepo = new SettingsRepository();

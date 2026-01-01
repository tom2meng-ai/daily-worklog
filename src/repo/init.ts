import { db } from '../db/logopsDb';
import type { AppSettings } from '../types';
import { DEFAULT_PROJECTS, DEFAULT_SETTINGS } from '../utils/defaults';

export async function initAppData(): Promise<void> {
  await db.open();

  await db.transaction('rw', db.projects, db.settings, db.meta, async () => {
    const projectCount = await db.projects.count();
    if (projectCount === 0) {
      await db.projects.bulkPut(DEFAULT_PROJECTS);
    }

    const existingSettings = await db.settings.get(DEFAULT_SETTINGS.id);
    if (!existingSettings) {
      await db.settings.put(DEFAULT_SETTINGS);
    } else if (!existingSettings.currentProjectId) {
      const patched: AppSettings = {
        ...DEFAULT_SETTINGS,
        ...existingSettings,
        currentProjectId: DEFAULT_PROJECTS[0].id,
      };
      await db.settings.put(patched);
    }

    const existingMeta = await db.meta.get('schemaVersion');
    if (!existingMeta) {
      await db.meta.put({ key: 'schemaVersion', value: '1' });
    }
  });
}

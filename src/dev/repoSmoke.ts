import { entryRepo, projectRepo, settingsRepo } from '../repo';
import type { DailyEntry } from '../types';

const nowDate = () => new Date().toISOString().slice(0, 10);

export async function runRepoSmoke(): Promise<void> {
  const projects = await projectRepo.list();
  if (projects.length === 0) {
    throw new Error('No projects found. initAppData may have failed.');
  }

  const settings = await settingsRepo.get();
  const projectId = settings.currentProjectId || projects[0].id;
  const date = nowDate();

  const entry: DailyEntry = {
    id: `${projectId}:${date}`,
    projectId,
    date,
    keyDeliverable: 'Smoke test deliverable',
    metrics: {},
    stageNote: 'Smoke test',
    blockers: '',
    focusScore: 7,
    tomorrowKeyDeliverable: 'Smoke test tomorrow',
    idx_deepMin: 0,
    idx_focusScore: 7,
    idx_revenue: 0,
  };

  await entryRepo.upsert(entry);
  const loaded = await entryRepo.getByDate(projectId, date);

  if (!loaded || loaded.keyDeliverable !== entry.keyDeliverable) {
    throw new Error('Entry read/write failed.');
  }

  // Cleanup
  await entryRepo.delete(projectId, date);
  console.info('[LogOps smoke] OK');
}

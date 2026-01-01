import { db } from '../db/logopsDb';
import type { DailyEntry } from '../types';

export interface EntrySearchParams {
  q?: string;
  startDate?: string;
  endDate?: string;
  hasExperiment?: boolean;
  projectId?: string;
}

const hasExperiments = (entry: DailyEntry): boolean => {
  const candidate = (entry as { experiments?: unknown }).experiments;
  return Array.isArray(candidate) && candidate.length > 0;
};

const matchQuery = (entry: DailyEntry, q: string): boolean => {
  const text = [
    entry.keyDeliverable,
    entry.stageNote,
    entry.blockers,
    entry.tomorrowKeyDeliverable,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return text.includes(q.toLowerCase());
};

export class EntryRepository {
  async getByDate(projectId: string, date: string): Promise<DailyEntry | undefined> {
    return db.entries.get(`${projectId}:${date}`);
  }

  async upsert(entry: DailyEntry): Promise<string> {
    return db.entries.put(entry);
  }

  async delete(projectId: string, date: string): Promise<void> {
    await db.entries.delete(`${projectId}:${date}`);
  }

  async listRange(projectId: string, startDate: string, endDate: string): Promise<DailyEntry[]> {
    return db.entries
      .where('[projectId+date]')
      .between([projectId, startDate], [projectId, endDate], true, true)
      .toArray();
  }

  async listRecent(projectId: string, limit = 30): Promise<DailyEntry[]> {
    const list = await db.entries.where('projectId').equals(projectId).sortBy('date');
    return list.reverse().slice(0, limit);
  }

  async search(params: EntrySearchParams): Promise<DailyEntry[]> {
    const { q, startDate, endDate, hasExperiment, projectId } = params;
    let list: DailyEntry[] = [];

    if (projectId && startDate && endDate) {
      list = await this.listRange(projectId, startDate, endDate);
    } else if (projectId) {
      list = await db.entries.where('projectId').equals(projectId).toArray();
    } else {
      list = await db.entries.toArray();
    }

    if (startDate && endDate && !projectId) {
      list = list.filter((entry) => entry.date >= startDate && entry.date <= endDate);
    }

    if (q) {
      list = list.filter((entry) => matchQuery(entry, q));
    }

    if (hasExperiment) {
      list = list.filter((entry) => hasExperiments(entry));
    }

    return list;
  }
}

export const entryRepo = new EntryRepository();

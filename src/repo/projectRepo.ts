import { db } from '../db/logopsDb';
import type { Project } from '../types';

export class ProjectRepository {
  async list(): Promise<Project[]> {
    return db.projects.toArray();
  }

  async get(id: string): Promise<Project | undefined> {
    return db.projects.get(id);
  }

  async upsert(project: Project): Promise<string> {
    return db.projects.put(project);
  }

  async delete(id: string): Promise<void> {
    await db.projects.delete(id);
  }
}

export const projectRepo = new ProjectRepository();

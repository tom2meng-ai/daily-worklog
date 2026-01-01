import { useEffect, useState } from 'react';
import { achievementRepo, projectRepo, settingsRepo } from '../repo';
import { getScopeForProject, listAchievements, type AchievementDefinition } from '../services/achievements';
import type { AchievementProgress, Project } from '../types';

interface AchievementView {
  definition: AchievementDefinition;
  unlocked: boolean;
  progress: AchievementProgress | null;
}

export function AchievementsPage() {
  const [project, setProject] = useState<Project | null>(null);
  const [items, setItems] = useState<AchievementView[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      const settings = await settingsRepo.get();
      if (!settings.currentProjectId) {
        setError('No project selected.');
        return;
      }

      const currentProject = await projectRepo.get(settings.currentProjectId);
      if (!currentProject) {
        setError('Project not found.');
        return;
      }

      setProject(currentProject);
      const scope = getScopeForProject(currentProject.id);
      const unlocked = await achievementRepo.listUnlocked(scope);
      const unlockedSet = new Set(unlocked.map((item) => item.id));
      const definitions = listAchievements(scope);

      const progressList = await Promise.all(
        definitions.map((definition) => achievementRepo.getProgress(definition.id, scope)),
      );

      setItems(
        definitions.map((definition, index) => ({
          definition,
          unlocked: unlockedSet.has(definition.id),
          progress: progressList[index] ?? null,
        })),
      );
    };

    load().catch((err) => {
      console.error(err);
      setError('Failed to load achievements.');
    });
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Achievements</h1>
        <p className="mt-2 text-sm text-slate-600">
          {project ? `Project: ${project.name}` : 'Select a project in Today.'}
        </p>
      </div>

      {error && <div className="text-sm text-rose-600">{error}</div>}

      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => {
          const progressValue = item.progress?.progress ?? 0;
          const target = item.definition.target;
          return (
            <div
              key={item.definition.id}
              className={`rounded-md border p-4 ${
                item.unlocked ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="text-sm font-semibold text-slate-900">{item.definition.title}</div>
              <div className="text-xs text-slate-500">{item.definition.description}</div>
              <div className="mt-2 text-sm text-slate-600">
                {item.unlocked ? 'Unlocked' : `Progress: ${progressValue}/${target}`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

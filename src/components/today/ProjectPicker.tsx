import type { Project } from '../../types';

interface ProjectPickerProps {
  projects: Project[];
  value: string;
  onChange: (nextId: string) => void;
}

export function ProjectPicker({ projects, value, onChange }: ProjectPickerProps) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-slate-600">Project</span>
      <select
        className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>
    </label>
  );
}

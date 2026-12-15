import { ArrowRight, Box, Database, Layers3, Route, Server, Workflow } from "lucide-react";
import type { Project } from "../_lib/constants";

const icons = {
  ledger: [Database, Layers3],
  gateway: [Server, Box],
  release: [Workflow, Route],
};

export default function ProjectVisual({ project }: { project: Project }) {
  const [StartIcon, EndIcon] = icons[project.theme];

  return (
    <div className={`project-visual project-visual-${project.theme}`}>
      <div className="project-visual-content">
        <div className="project-path" aria-hidden="true">
          <StartIcon />
          <span><ArrowRight size={15} /></span>
          <EndIcon />
        </div>
        <p className="project-metric">
          <strong>{project.metric.value}</strong>
          <span>{project.metric.label}</span>
        </p>
      </div>
    </div>
  );
}

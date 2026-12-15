import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight, Braces, Cloud, Database, GitBranch, Layers3, Pause, Play, Radio, Workflow,
} from "lucide-react";
import { portfolioProjects, profile } from "../_lib/constants";

const panels = [
  { label: "PostgreSQL", context: "Data integrity", icon: Database, angle: -54, offset: -.14, tone: "green" },
  { label: "Kubernetes", context: "Progressive delivery", icon: Layers3, angle: 56, offset: .45, tone: "violet" },
  { label: "Kafka", context: "Event streaming", icon: Radio, angle: 8, offset: .92, tone: "blue" },
  { label: "Rust", context: "Inference gateway", icon: Braces, angle: -106, offset: 1.0, tone: "peach" },
  { label: "AWS", context: "Cloud infrastructure", icon: Cloud, angle: 130, offset: .64, tone: "blue" },
  { label: "Argo Rollouts", context: "Canary release gates", icon: Workflow, angle: -164, offset: -.36, tone: "green" },
];

const featured = portfolioProjects.flatMap((project) => {
  switch (project.theme) {
    case "ledger": return [{ project, title: "Settlement replay", caption: "deliveries verified against a SQL oracle" }];
    case "release": return [{ project, title: "Canary rollback", caption: "to restore stable-only traffic" }];
    default: return [];
  }
});

export default function HeroOrbit() {
  return (
    <div className="hero-orbit">
      <input className="orbit-pause-input" type="checkbox" id="pause-orbit" />
      <label className="orbit-pause" htmlFor="pause-orbit">
        <Pause className="orbit-pause-icon" size={14} aria-hidden="true" />
        <Play className="orbit-play-icon" size={14} aria-hidden="true" />
        <span>Pause orbit animation</span>
      </label>
      <svg className="orbit-connections" viewBox="0 0 1000 340" preserveAspectRatio="none" aria-hidden="true">
        <path d="M111 51C121 132 169 189 242 212M890 105C879 163 827 199 760 223" />
      </svg>
      <div className="orbit-stage">
        <div className="orbit-world">
          <span className="orbit-track" aria-hidden="true" />
          <div className="orbit-portrait">
            <Image
              src="/imgs/portfolio/gagan-studio-portrait.webp"
              alt={`Portrait of ${profile.name}`}
              preload
              width={960}
              height={1200}
              sizes="(max-width: 700px) 94vw, (max-width: 1000px) 70vw, 672px"
            />
          </div>
          {(["back", "front"] as const).map((layer) => (
            <div className={`orbit-tilt orbit-tilt--${layer}`} aria-hidden="true" key={layer}>
              {panels.map(({ label, context, icon: Icon, angle, offset, tone }) => (
                <div
                  className="orbit-panel"
                  key={label}
                  style={{ "--angle": `${angle}deg`, "--offset": offset } as CSSProperties}
                >
                  <span className={`orbit-icon orbit-icon-${tone}`}><Icon size={18} /></span>
                  <p><strong>{label}</strong><span>{context}</span></p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      {featured.map(({ project, title, caption }) => (
        <Link key={project.id} className={`orbit-feature orbit-feature-${project.theme}`} href={`/work/${project.id}`}>
          <span className="orbit-feature-icon">
            {project.theme === "ledger" ? <Database size={18} aria-hidden="true" /> : <GitBranch size={18} aria-hidden="true" />}
          </span>
          <ArrowUpRight className="orbit-feature-arrow" size={16} aria-hidden="true" />
          <span className="orbit-feature-title">{title}</span>
          <span className="orbit-feature-value">{project.metric.value}</span>
          <span className="orbit-feature-context">{caption}</span>
        </Link>
      ))}
    </div>
  );
}

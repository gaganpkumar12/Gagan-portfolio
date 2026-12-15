import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight, Braces, Cloud, Database, GitBranch, Layers3, Pause, Play, Radio, Workflow,
} from "lucide-react";
import { portfolioProjects, profile } from "../_lib/constants";

const panels = [
  { label: "PostgreSQL", context: "Data integrity", icon: Database, angle: -54, offset: -25, tone: "green" },
  { label: "Kubernetes", context: "Progressive delivery", icon: Layers3, angle: 56, offset: 5, tone: "violet" },
  { label: "Kafka", context: "Event streaming", icon: Radio, angle: 8, offset: 110, tone: "blue" },
  { label: "Rust", context: "Inference gateway", icon: Braces, angle: -106, offset: 52, tone: "peach" },
  { label: "AWS", context: "Cloud infrastructure", icon: Cloud, angle: 130, offset: 34, tone: "blue" },
  { label: "Argo Rollouts", context: "Canary release gates", icon: Workflow, angle: -164, offset: 58, tone: "green" },
];

const featured = portfolioProjects.filter(({ theme }) => theme === "ledger" || theme === "release");

export default function HeroOrbit() {
  return (
    <div className="hero-orbit">
      <input className="orbit-pause-input" type="checkbox" id="pause-orbit" />
      <label className="orbit-pause" htmlFor="pause-orbit">
        <Pause className="orbit-pause-icon" size={14} aria-hidden="true" />
        <Play className="orbit-play-icon" size={14} aria-hidden="true" />
        <span>Pause orbit animation</span>
      </label>
      <div className="orbit-stage">
        <div className="orbit-world">
          <span className="orbit-track" aria-hidden="true" />
          <div className="orbit-portrait">
            <Image
              src="/imgs/portfolio/gagan-studio-portrait.webp"
              alt={`Portrait of ${profile.name}`}
              preload
              fill
              sizes="(max-width: 580px) 76vw, (max-width: 1000px) 50vw, 440px"
            />
          </div>
          <div className="orbit-tilt" aria-hidden="true">
            <div className="orbit-spin">
              {panels.map(({ label, context, icon: Icon, angle, offset, tone }) => (
                <div
                  className="orbit-panel"
                  key={label}
                  style={{ "--angle": `${angle}deg`, "--offset": `${offset}px` } as CSSProperties}
                >
                  <div className="orbit-panel-front">
                    <i className={`orbit-icon orbit-icon-${tone}`}><Icon size={18} /></i>
                    <p><strong>{label}</strong><span>{context}</span></p>
                  </div>
                  <span className="orbit-panel-back" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {featured.map((project) => (
        <Link key={project.id} className={`orbit-feature orbit-feature-${project.theme}`} href={`/work/${project.id}`}>
          <span className="orbit-feature-icon">
            {project.theme === "ledger" ? <Database size={18} aria-hidden="true" /> : <GitBranch size={18} aria-hidden="true" />}
          </span>
          <ArrowUpRight className="orbit-feature-arrow" size={16} aria-hidden="true" />
          <span className="orbit-feature-title">{project.title}</span>
          <span className="orbit-feature-value">{project.metric.value}</span>
          <span className="orbit-feature-context">{project.metric.label}</span>
        </Link>
      ))}
    </div>
  );
}

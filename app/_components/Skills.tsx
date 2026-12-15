import { Cloud, Database, ShieldCheck } from "lucide-react";
import { skillGroups } from "../_lib/constants";

const icons = { backend: Database, cloud: Cloud, quality: ShieldCheck };

export default function Skills() {
  return (
    <section className="portfolio-section" id="about" aria-labelledby="skills-title">
      <div className="section-heading">
        <h2 id="skills-title">Technical toolkit<span>.</span></h2>
      </div>
      <div className="toolkit-grid">
        {skillGroups.map(({ id, title, description, core, supporting }) => {
          const Icon = icons[id];

          return (
            <article className={`toolkit-card toolkit-card-${id}`} key={id}>
              <div className="toolkit-heading">
                <span className="toolkit-icon"><Icon size={20} aria-hidden="true" /></span>
                <h3>{title}</h3>
              </div>
              <ul role="list" className="toolkit-core" aria-label="Core technologies">
                {core.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
              <ul role="list" className="toolkit-supporting" aria-label="Supporting technologies">
                {supporting.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
              <p>{description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

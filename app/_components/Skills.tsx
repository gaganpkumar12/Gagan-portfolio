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
        {skillGroups.map(({ id, title, description, skills }) => {
          const Icon = icons[id];

          return (
            <article className={`toolkit-card toolkit-card-${id}`} key={id}>
              <span className="toolkit-icon"><Icon size={22} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
              <ul role="list" className="tags">
                {skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}

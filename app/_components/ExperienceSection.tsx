import { BriefcaseBusiness } from "lucide-react";
import { experience } from "../_lib/constants";
import Reveal from "./Reveal";

export default function ExperienceSection() {
  return (
    <section className="portfolio-section" id="experience" aria-labelledby="experience-title">
      <div className="section-heading">
        <h2 id="experience-title">Experience<span>.</span></h2>
      </div>
      <Reveal>
        <article className="experience-card">
          <div className="experience-identity">
            <span className="role-icon" aria-hidden="true"><BriefcaseBusiness size={25} /></span>
            <p className="eyebrow"><time dateTime="2025-11">Nov 2025</time> – Present</p>
            <h3>{experience.role}</h3>
            <p className="experience-focus">{experience.focus}</p>
            <p>{experience.company}<br />{experience.location}</p>
          </div>
          <div className="experience-work">
            <p className="experience-summary">{experience.summary}</p>
            <ul className="experience-highlights">
              {experience.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
            <ul role="list" className="tags" aria-label="Technologies">
              {experience.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </div>
          <dl className="experience-stats">
            {experience.stats.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </article>
      </Reveal>
    </section>
  );
}

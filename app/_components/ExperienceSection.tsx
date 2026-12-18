import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness } from "lucide-react";
import { experience, testingTools } from "../_lib/constants";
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
            <p className="eyebrow"><time dateTime={experience.startDate}>{experience.startLabel}</time> – Present</p>
            <h3>{experience.role}</h3>
            <p className="experience-focus">{experience.focus}</p>
            <p>{experience.company}<br />{experience.location}</p>
            <Link className="button button-outline experience-detail-link" href={experience.href}>
              View experience details <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="experience-work">
            <p className="experience-summary">{experience.summary}</p>
            <ul className="experience-highlights">
              {experience.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
            <ul role="list" className="tags" aria-label="Technologies">
              {experience.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
            <div className="experience-testing-tools">
              <Link className="text-link" href={`${experience.href}#testing`}>
                Testing &amp; QA automation <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <ul role="list" className="tags" aria-label="Testing tools">
                {testingTools.map(({ name }) => <li key={name}>{name}</li>)}
              </ul>
            </div>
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

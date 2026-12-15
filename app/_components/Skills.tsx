import { skillGroups } from "../_lib/constants";

export default function Skills() {
  return (
    <section className="portfolio-section" id="about" aria-labelledby="skills-title">
      <div className="section-heading">
        <h2 id="skills-title">Technical toolkit<span>.</span></h2>
      </div>
      <div className="skill-grid">
        {skillGroups.map(({ title, skills }) => (
          <div key={title}>
            <h3>{title}</h3>
            <ul role="list" className="tags">
              {skills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

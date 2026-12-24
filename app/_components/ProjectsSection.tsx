import Link from "next/link";
import { ArrowUpRight, Github } from "lucide-react";
import { labProjects, profile } from "../_lib/constants";
import { Fieldnotes } from "./Fieldnotes";
import ProjectVisual from "./ProjectVisual";

export default function ProjectsSection() {
  return (
    <section className="portfolio-section" id="work" aria-labelledby="work-title">
      <div className="section-heading">
        <h2 id="work-title">Selected work<span>.</span></h2>
        <a className="text-link" href={profile.github}>GitHub profile <ArrowUpRight size={17} /></a>
      </div>
      <Fieldnotes />
      <ul className="project-grid" role="list">
        {labProjects.map((project) => (
          <li key={project.id}>
            <article className="project-card">
              <Link className="project-link" href={`/work/${project.id}`}>
                <ProjectVisual project={project} />
                <div className="project-copy">
                  <div className="project-topline">
                    <p className="eyebrow">{project.category}</p>
                    <span className="card-arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
                  </div>
                  <h3>{project.title}</h3>
                  <p className="project-premise">{project.premise}</p>
                  <ul role="list" className="tags" aria-label="Technologies">
                    {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
                  </ul>
                </div>
              </Link>
              <a className="project-source text-link" href={project.repository} aria-label={`Source code for ${project.title}`}>
                <Github size={15} aria-hidden="true" /> Source code <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

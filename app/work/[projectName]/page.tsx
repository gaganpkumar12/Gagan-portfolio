import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { portfolioProjects } from "../../_lib/constants";
import "../../_styles/project-case.css";

type RouteProps = { params: Promise<{ projectName: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return portfolioProjects.map(({ id }) => ({ projectName: id }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { projectName } = await params;
  const project = portfolioProjects.find(({ id }) => id === projectName);

  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: RouteProps) {
  const { projectName } = await params;
  const project = portfolioProjects.find(({ id }) => id === projectName);

  if (!project) notFound();

  const { demo } = project;
  const index = portfolioProjects.indexOf(project);
  const nextProject = portfolioProjects[(index + 1) % portfolioProjects.length];

  return (
    <main className={`project-case project-case--${project.theme}`} id="main-content">
      <div className="site-shell case-study">
        <Link className="text-link back-link" href="/#work">
          <ArrowLeft size={18} aria-hidden="true" /> All work
        </Link>
        <header className="case-header project-case-header">
          <div>
            <p className="eyebrow">{project.category}</p>
            <h1>{project.title}<span>.</span></h1>
            <p className="case-premise">{project.premise}</p>
            <p className="case-summary">{project.summary}</p>
            <ul role="list" className="tags" aria-label="Technologies">
              {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
            <div className="project-case-actions">
              <a className="button project-case-primary" href="#demo">
                Try the interface <ArrowDown size={17} aria-hidden="true" />
              </a>
              <a className="button button-outline" href={project.repository}>
                <Github size={17} aria-hidden="true" /> View source on GitHub
              </a>
            </div>
          </div>
          <aside className="project-proof" aria-label="Verified outcomes">
            <dl className="project-proof-lead">
              <dt>{project.metric.label}</dt>
              <dd>{project.metric.value}</dd>
            </dl>
            <dl className="project-proof-details">
              {demo.highlights.map(({ value, label }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </header>

        <section className="project-demo" id="demo" aria-labelledby="demo-title">
          <div className="project-demo-intro">
            <div>
              <p className="eyebrow">{demo.mode}</p>
              <h2 id="demo-title">{demo.name}</h2>
              <p>{demo.description}</p>
            </div>
            <a className="button button-outline" href={demo.path} target="_blank" rel="noopener">
              Open in a new tab <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <iframe className="project-demo-frame" src={demo.path} title={`${demo.name} interactive interface`} loading="lazy" />
        </section>

        <section className="case-section">
          <h2>How it works</h2>
          <p>{project.design}</p>
          <ol className="case-flow">
            {project.flow.map((step, index) => (
              <li key={step}>
                <span>{step}</span>
                {index < project.flow.length - 1 && <ArrowRight aria-hidden="true" size={18} />}
              </li>
            ))}
          </ol>
        </section>
        <section className="case-section">
          <h2>What I verified</h2>
          <ul className="case-checks">
            {project.checks.map(({ title, description }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
          <p className="case-scope">{project.scope}</p>
        </section>
        <nav className="case-next" aria-label="Next project">
          <Link className="text-link" href={`/work/${nextProject.id}`}>
            Next project <span>{nextProject.title}</span> <ArrowUpRight size={21} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </main>
  );
}

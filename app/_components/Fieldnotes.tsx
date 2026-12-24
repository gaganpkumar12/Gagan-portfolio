import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { dispute, invoice, restore, type FieldNote } from "../_lib/constants";
import { DisputeReplay, RestoreTree } from "./FieldnoteEvidence";
import "../_styles/fieldnotes.css";

export function InvoiceScreen({ preview = false }: { preview?: boolean }) {
  return (
    <div className={preview ? "invoice-preview" : "invoice-screen"}>
      <Image src="/fieldnotes/assets/partial-delivery.png" width={1320} height={920} unoptimized
        alt={preview ? "" : "Ledgerdesk shows a receipt quantity warning beside the highlighted BOLT42 line on invoice INV-7003."} />
    </div>
  );
}

function StudyCopy({ project }: { project: FieldNote }) {
  return (
    <div className="project-copy">
      <p className="eyebrow">{project.category}</p>
      <h3>{project.title}</h3>
      <p className="project-premise">{project.premise}</p>
      <ul className="tags" role="list" aria-label="Technologies">
        {project.stack.map((tool) => <li key={tool}>{tool}</li>)}
      </ul>
      <Link className="text-link" href={`/work/${project.id}`} aria-label={`Read case study for ${project.title}`}>
        Read case study <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    </div>
  );
}

export function Fieldnotes() {
  return (
    <div className="fieldnotes">
      <article className="featured-study">
        <StudyCopy project={dispute} />
        <DisputeReplay />
      </article>
      <article>
        <RestoreTree preview />
        <StudyCopy project={restore} />
      </article>
      <article>
        <InvoiceScreen preview />
        <StudyCopy project={invoice} />
      </article>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BriefcaseBusiness } from "lucide-react";
import { experience } from "../../_lib/constants";
import OfflinePaymentFlow from "./OfflinePaymentFlow";
import TestingContributions from "./TestingContributions";
import "./offline-payment.css";
import "./testing-contributions.css";

export const metadata: Metadata = {
  title: "Software Engineering at Clean Fanatics",
  description: "Gagan Prasanna’s work at Clean Fanatics across booking systems, offline payment confirmation, CRM integrations, testing automation, and backend performance.",
};

const auditMetrics = [
  { value: "440", label: "Recorded commits across three audited default branches" },
  { value: "93.3%", label: "Direct website commits that touched tests (322 of 345)" },
  { value: "429", label: "Website bookings in an audited seven-day period" },
];

const contributions = [
  {
    title: "Booking, scheduling, and the shared backend",
    description:
      "I worked across booking, slot availability, capacity, scheduling, pricing, and partner assignment in the shared Convex backend. I also helped build the staff tools that let operations teams manage reservations, adjust capacity, and assign work from the booking board.",
  },
  {
    title: "Payment and invoice recovery",
    description:
      "I worked on payment retries, reconciliation, inspection payment links, and invoice recovery. In the invoicing integration, I added deterministic source keys and explicit failure and retry tracking so cases that needed follow-up could be found and retried.",
  },
  {
    title: "Two-way CRM and Salesforce integration",
    description:
      "I built a bidirectional REST integration so records and workflow events could travel in both directions between CRM and Salesforce. I also configured Zoho CRM rules and triggers to create follow-up tasks automatically from eligible leads.",
  },
  {
    title: "Mobile workflows and compatible releases",
    description:
      "I contributed to field inspection flows while preserving compatibility with installed builds. For the customer app, I implemented a native store-review prompt after positive feedback. It fell back to a web route when the native API was unavailable or failed, while the saved feedback stayed intact.",
  },
];

const delivery = [
  "Documented architecture decisions, source-of-truth boundaries, provider responsibilities, and the steps needed to hand off cross-system changes.",
  "Trained internal staff and external partners on their application workflows and how work passes between the two groups.",
];

export default function CleanFanaticsExperiencePage() {
  return (
    <main className="site-shell case-study experience-detail" id="main-content">
      <Link className="text-link back-link" href="/#experience">
        <ArrowLeft size={18} aria-hidden="true" /> Back to experience
      </Link>
      <header className="experience-detail-hero">
        <div>
          <p className="eyebrow">{experience.role}</p>
          <h1>Clean Fanatics<span>.</span></h1>
          <p className="experience-detail-meta">
            <time dateTime={experience.startDate}>{experience.startLabel}</time> – Present
            <span aria-hidden="true">·</span> {experience.location}
          </p>
          <p className="case-summary">
            I work on the software behind customer bookings and field operations.
            My contributions span the shared Convex backend, payment recovery,
            digitally signed offline payment confirmation, two-way CRM integrations,
            mobile API compatibility, regression coverage, and backend performance testing.
          </p>
          <ul className="tags" role="list" aria-label="Technologies">
            {experience.stack.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
        </div>
        <div className="experience-evidence">
          <h2><BriefcaseBusiness size={20} aria-hidden="true" /> Contribution audit</h2>
          <dl>
            {auditMetrics.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>Repository figures cover 29 May–19 October 2026. The booking count describes activity on the website.</p>
        </div>
      </header>
      <TestingContributions />
      <OfflinePaymentFlow />
      <section className="case-section" aria-labelledby="contributions">
        <h2 id="contributions">Selected engineering contributions</h2>
        <ul className="case-checks experience-workstreams" role="list">
          {contributions.map(({ title, description }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="case-section" aria-labelledby="delivery">
        <h2 id="delivery">Engineering delivery</h2>
        <ul className="experience-highlights experience-detail-checks">
          {delivery.map((detail) => <li key={detail}>{detail}</li>)}
        </ul>
      </section>
      <nav className="case-next" aria-label="Portfolio">
        <Link className="text-link" href="/#work">
          Explore selected projects <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </nav>
    </main>
  );
}

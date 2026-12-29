import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import type { FieldNote, Project } from "../../_lib/constants";

type Theme = Project["theme"] | FieldNote["theme"];
type Row = [string, string, string];
type Result = {
  label: string;
  title: string;
  change: string;
  outcome: string;
  table?: { headings: Row; rows: Row[] };
  links?: { href: string; label: string; download?: boolean }[];
};

const results: Record<Theme, Result> = {
  dispute: {
    label: "Refund timing · Processor simulation",
    title: "What if a refund arrives after approval?",
    change: "I added an audit view that puts the approved packet, current facts, changed revisions and processor receipt in one place.",
    outcome: "A refund before dispatch invalidated a three-fact approval. Only the revised four-fact packet reached the processor. Its HTTP 409 response stopped retries for manual review. In the crash test, the replacement worker recovered the receipt and the audit flagged the refund for follow-up.",
    table: {
      headings: ["Refund arrived", "Approval", "Worker action"],
      rows: [
        ["Before first claim", "Reopened", "Wait for a new review"],
        ["After acceptance", "Preserved", "Recover the receipt"],
      ],
    },
  },
  restore: {
    label: "Conflict handling · PostgreSQL",
    title: "Should a task return if its project changed?",
    change: "I added a strict mode and kept best effort as the default. Support can compare the backup with the original preview and current values before choosing how to handle a conflict.",
    outcome: "I changed the project after preview. Strict mode traced the conflict back to that project even when the intermediate task was outside the selection. Replaying a job with a different mode also raised a conflict.",
    table: {
      headings: ["Record", "Best effort", "Strict"],
      rows: [
        ["Project", "Kept edit", "Kept edit"],
        ["Task", "Restored", "Blocked"],
        ["Comment", "Restored", "Blocked"],
      ],
    },
  },
  invoice: {
    label: "Concurrent review · INV-7001",
    title: "Two open reviews, one corrected receipt",
    change: "Two reviewers saw four units billed against ten received. The warehouse corrected the count to zero. Both browsers got HTTP 409 on approval and showed the new discrepancy alongside the scan. Each reviewer kept their draft.",
    outcome: "I track revisions for the relevant order and receipt lines. Changing ten to zero and back to ten still requires a fresh review. An identical retry or an edit to an unrelated line leaves the form valid.",
  },
  ledger: {
    label: "Query benchmark · PostgreSQL 18.6",
    title: "One query for a full page of evidence",
    change: "The case list used to fetch evidence separately for every row. I now select the page first and fetch its evidence in the same statement. The 100-case response matched the original byte for byte, including the order of evidence.",
    outcome: "For 100 cases, p95 fell from 164.20 to 23.98 ms. I measured 30 paired runs per page size after four warm-up pairs on one local JDBC connection. The timings exclude HTTP.",
    table: {
      headings: ["Cases", "Queries", "Median (ms)"],
      rows: [
        ["10", "11 → 1", "8.73 → 2.79"],
        ["50", "51 → 1", "29.26 → 4.18"],
        ["100", "101 → 1", "55.39 → 8.80"],
      ],
    },
    links: [
      { href: "/evidence/review-page.json", label: "Download benchmark data", download: true },
      { href: "/evidence/settlement.html", label: "Trace the $1 correction" },
    ],
  },
  gateway: {
    label: "Scheduling benchmark · Two workers",
    title: "What did protecting the smaller tenant cost?",
    change: "Across four local trials per policy, one tenant sent 720 requests and the other sent 72. I counted answers that arrived within 2.5 seconds and matched a provider receipt and charge.",
    outcome: "Shared scheduling delivered the most answers overall but missed 55 of the smaller tenant’s requests. Elastic borrowing recovered 48 of the 64 answers lost to strict isolation while keeping all 72 of the smaller tenant’s answers on time.",
    table: {
      headings: ["Policy", "Small tenant", "All tenants"],
      rows: [
        ["Shared", "17/72", "285/792"],
        ["Strict", "72/72", "221/792"],
        ["Elastic", "72/72", "269/792"],
      ],
    },
    links: [
      { href: "/evidence/elastic.html", label: "Compare all three policies" },
      { href: "/evidence/admission.html", label: "Inspect early rejections" },
      { href: "/evidence/tiers.html", label: "Explore bursts with 5 and 10 tenants" },
    ],
  },
  release: {
    label: "Incident timeline · Local network drills",
    title: "When could customers place orders again?",
    change: "I added Prometheus alerts and a recovery timeline. Each trial required three healthy probes, a new completed order and exactly one PostgreSQL fulfillment record before the alert cleared.",
    outcome: "These are medians of three trials per fault. Detection starts when I inject the fault. Order verification starts when I repair it. I excluded an earlier interrupted run when a missing endpoint timed out instead of refusing the connection.",
    table: {
      headings: ["Fault", "Detect (s)", "Verify order (s)"],
      rows: [
        ["DNS failure", "2.192", "1.050"],
        ["Socket exhaustion", "0.394", "1.591"],
        ["Packet loss", "1.401", "0.855"],
        ["No endpoints", "0.394", "1.231"],
      ],
    },
    links: [{ href: "/evidence/network-timeline.md", label: "Download all 12 trials", download: true }],
  },
};

export default function ProjectResults({ theme }: { theme: Theme }) {
  const { label, title, change, outcome, table, links } = results[theme];
  return (
    <section className="project-results" aria-labelledby="results-title">
      <div>
        <p className="eyebrow">{label}</p>
        <h2 id="results-title">{title}</h2>
        <p>{change}</p>
        <p>{outcome}</p>
      </div>
      <div>
        {table && (
          <table aria-labelledby="results-title">
            <thead>
              <tr>{table.headings.map((heading) => <th scope="col" key={heading}>{heading}</th>)}</tr>
            </thead>
            <tbody>
              {table.rows.map(([name, first, second]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{first}</td>
                  <td>{second}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {theme === "invoice" && (
          <a href="/fieldnotes/assets/stale-review.png" target="_blank" rel="noopener">
            <Image src="/fieldnotes/assets/stale-review.png" width={1280} height={900} unoptimized
              alt="INV-7001 paused after a correction from ten units received to zero. The scan highlights four billed units." />
            <span className="text-link">Enlarge the corrected review <ArrowUpRight size={16} aria-hidden="true" /></span>
          </a>
        )}
        {links?.map(({ label, href, download }) => (
          <a className="text-link" key={href} href={href} download={download}
            target={download ? undefined : "_blank"} rel="noopener">
            {label}
            {download ? <Download size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
          </a>
        ))}
      </div>
    </section>
  );
}

import { testingTools } from "../../_lib/constants";

const benchmark = [
  { value: "86.5%", label: "Fewer read bytes", comparison: "31,012 → 4,179" },
  { value: "88.1%", label: "Fewer documents read", comparison: "134 → 16" },
  { value: "93.4%", label: "Fewer database queries", comparison: "241 → 16" },
];

const regressionCoverage = [
  {
    title: "Targeted backend queries",
    description: "Verified dispatch-scoped movement reads and pagination with 61 eligible partners in three batches of 25, 25, and 11.",
  },
  {
    title: "Subscription and reporting guards",
    description: "Verified zero active Board-day feeds on three unrelated staff views when no day workflow was open. Five report-neutral metadata scenarios also produced zero projection queue entries.",
  },
  {
    title: "Checkout and recurring plans",
    description: "Added regression coverage for late payment recovery, expired checkout holds, scheduler-approved visit times, and reopening dismissed payment sessions, including cases requiring staff review.",
  },
  {
    title: "Native and fallback mobile flows",
    description: "Covered three native and fallback review-prompt scenarios across seven test or contract files, including preservation of saved customer feedback.",
  },
];

export default function TestingContributions() {
  return (
    <section className="case-section testing-contributions" id="testing" aria-labelledby="testing-title">
      <h2 id="testing-title">Testing &amp; QA automation</h2>
      <p>
        I add regression tests alongside implementation for payment recovery, scheduling,
        data-access behavior, and mobile compatibility. I also use controlled fixtures to measure
        backend improvements and check workflow behavior before release.
      </p>

      <div className="testing-benchmark">
        <div className="testing-benchmark-heading">
          <h3>Backend performance benchmark</h3>
          <p>Local Convex fixture with 102 partners and one dispatched partner, comparing targeted movement reads with full-roster reads.</p>
        </div>
        <dl className="testing-benchmark-metrics">
          {benchmark.map(({ value, label, comparison }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
              <dd className="testing-benchmark-comparison">{comparison}</dd>
            </div>
          ))}
        </dl>
      </div>

      <h3 className="testing-subheading">Selected regression coverage</h3>
      <ul className="case-checks experience-workstreams" role="list">
        {regressionCoverage.map(({ title, description }) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ul>

      <h3 className="testing-subheading">Testing toolset</h3>
      <p>Representative automation applications for web, mobile, and API testing.</p>
      <ul className="case-checks testing-tool-grid" role="list">
        {testingTools.map(({ name, application }) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{application}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

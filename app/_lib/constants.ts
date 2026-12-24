export const profile = {
  name: "Gagan Prasanna",
  location: "Bengaluru, India",
  email: "gaganpkumarprof@gmail.com",
  github: "https://github.com/gaganpkumar12",
  linkedin: "https://www.linkedin.com/in/gaganpkumar/",
  resume: "/resume/Gagan-Prasanna-Resume.pdf",
};

export const experience = {
  href: "/experience/clean-fanatics",
  startDate: "2025-11",
  startLabel: "Nov 2025",
  company: "Clean Fanatics Private Limited",
  role: "Software Engineer",
  focus: "Web, Mobile & Integrations",
  location: "Bengaluru, India",
  summary:
    "I build and maintain the API integrations behind booking, checkout, payments, and customer accounts, and connect the tools used by staff, partners, administrators, and inspectors.",
  highlights: [
    "Added regression coverage for payment recovery, recurring-plan scheduling, and Convex data-access changes. A 102-partner local fixture verified 86.5% fewer movement-query read bytes.",
    "Built a QR-based payment confirmation flow that lets field staff verify a backend-signed receipt while their delivery app is offline, using the customer’s internet connection.",
    "Kept installed mobile app versions compatible through additive API contracts and server-side feature gates.",
    "Maintained deployment configuration and automated verification. Improved recovery states and used caching and deferred loading to make account and catalogue workflows more resilient.",
    "Worked with product, operations, data, and integration teams and trained both staff and external partners on new workflows.",
  ],
  stats: [
    { value: "429", label: "Website bookings in an audited week" },
    { value: "5", label: "Product interfaces connected via REST" },
    { value: "93.3%", label: "Of 345 direct website changes accompanied by tests" },
  ],
  stack: ["TypeScript", "React", "Next.js", "React Native", "Expo", "Node.js", "Convex"],
};

export const testingTools = [
  { name: "Selenium", application: "Web UI automation for customer checkout, status feedback, and confirmation QR display." },
  { name: "TestNG", application: "Java test suites and data-driven cases for matching or altered payment amounts and signatures." },
  { name: "Appium", application: "Mobile UI automation for QR display, scanning, and verification in airplane mode." },
  { name: "REST Assured", application: "Automated API assertions for payment creation, webhook validation, and repeated transaction references." },
  { name: "Postman", application: "API collections, request validation, and assertions across payment flows." },
] as const;

export const skillGroups = [
  {
    id: "backend",
    title: "Backend & data",
    description: "Build APIs, model durable data, and process events.",
    core: ["Java", "Rust", "PostgreSQL", "Kafka"],
    supporting: ["Node.js", "REST", "DynamoDB", "Convex"],
  },
  {
    id: "cloud",
    title: "Cloud & delivery",
    description: "Deploy reproducibly and roll out changes safely.",
    core: ["AWS", "Kubernetes", "Terraform", "Docker"],
    supporting: ["Argo Rollouts", "Argo CD", "CI/CD"],
  },
  {
    id: "quality",
    title: "Product & quality",
    description: "Ship web and mobile workflows with contract and integration tests.",
    core: ["TypeScript", "React", "Next.js", "React Native"],
    supporting: ["Contract testing", "Integration testing", ...testingTools.map(({ name }) => name)],
  },
] as const;

type Fact = { value: string; label: string };

type CaseStudy = {
  id: string;
  title: string;
  category: string;
  premise: string;
  summary: string;
  stack: string[];
  metric: Fact;
  demo: {
    name: string;
    mode: string;
    description: string;
    highlights: Fact[];
  };
  flow: string[];
  design: string;
  checks: { title: string; description: string }[];
  scope: string;
};

export type Project = CaseStudy & {
  theme: "ledger" | "gateway" | "release";
  repository: string;
  demo: CaseStudy["demo"] & { path: string };
};

export type FieldNote = CaseStudy & {
  theme: "dispute" | "restore" | "invoice";
};

export const labProjects: Project[] = [
  {
    id: "settlement-reconciliation",
    repository: `${profile.github}/settlement-reconciliation`,
    title: "Settlement Reconciliation",
    category: "Payments infrastructure",
    theme: "ledger",
    premise: "Where did the missing dollar go?",
    summary:
      "A settlement ledger that traces bank deposits back to the original evidence and keeps the books balanced through late receipts, duplicate deliveries, and worker crashes.",
    stack: ["Java 21", "PostgreSQL", "Kafka"],
    metric: { value: "100,000", label: "deliveries checked against a SQL oracle" },
    demo: {
      name: "Settlement Lab",
      path: "/demos/settlement-lab/index.html",
      mode: "Interactive replay",
      description: "Apply the late $1 receipt, switch back to the original snapshot, then replay the receipt to check for duplicate postings.",
      highlights: [
        { value: "$1.00 → $0.00", label: "shortfall after the late receipt" },
        { value: "0", label: "duplicate economic effects in the replay" },
      ],
    },
    flow: ["Raw receipts", "Balanced ledger", "Kafka outbox", "Reporting"],
    design:
      "Payment, processor, and bank records go into a checksummed archive. PostgreSQL enforces balanced, append-only journals. A transactional outbox publishes changes to Kafka, and a reporting inbox deduplicates deliveries before updating versioned explanations.",
    checks: [
      {
        title: "Trace a $1 shortfall",
        description: "A $26 bank receipt fell $1 short of an expected $27 payout leg. A later $1 receipt closed the gap while preserving the original receipt and historical explanation.",
      },
      {
        title: "Replay against an independent oracle",
        description: "The local 100,000-delivery replay reconciled to 85,000 unique records and 59,988 journals with zero duplicate postings or imbalances. Re-importing the dataset left the journals unchanged.",
      },
      {
        title: "Recover without blocking the queue",
        description: "A corrupt archive moved a partially processed import into a blocked state and let the next import run. After checksum verification, the operator resumed at the saved cursor and posted the remaining row once.",
      },
    ],
    scope: "Verification used simulated settlement data, native PostgreSQL, and a local Kafka broker. Live AWS and fleet-scale qualification remain pending.",
  },
  {
    id: "rust-inference-gateway",
    repository: `${profile.github}/rust-inference-gateway`,
    title: "Rust Inference Gateway",
    category: "AI infrastructure",
    theme: "gateway",
    premise: "Who pays when inference times out?",
    summary:
      "A multi-tenant gateway that enforces inference budgets and concurrency across replicas and settles an unresolved provider charge after a crash.",
    stack: ["Rust", "Axum", "DynamoDB"],
    metric: { value: "2 of 100", label: "racing calls funded and dispatched" },
    demo: {
      name: "Gateway Lab",
      path: "/demos/gateway-lab/index.html",
      mode: "Recorded drills",
      description: "Replay the 100-caller race, inspect ledger snapshots during timeout recovery, or compare the equal-capacity trials.",
      highlights: [
        { value: "98", label: "callers left unfunded in the race" },
        { value: "1", label: "canonical result after the retry drill" },
      ],
    },
    flow: ["Tenant request", "Durable hold", "Provider call", "Reconciler"],
    design:
      "A conditional DynamoDB transaction reserves credits and a physical-call slot. The provider gets one dispatch per attempt. A separate reconciler uses trusted completion evidence to settle usage, release capacity, and record the canonical result.",
    checks: [
      {
        title: "Bound a cross-replica race",
        description: "In a 100-request race across two gateway processes, exactly two attempts were funded and dispatched. The other 98 were rejected before reaching the provider.",
      },
      {
        title: "Settle a late charge once",
        description: "After a timeout and process kill, the replacement saw 28 credits held and one occupied slot. Two copies of trusted evidence produced one 16-credit charge, one canonical result, and zero occupied slots.",
      },
    ],
    scope: "The recovery drill used the Rust gateway, reconciler, DynamoDB Local, and loopback simulations of Bedrock and CloudWatch. Live AWS validation remains pending.",
  },
  {
    id: "kubernetes-release-controller",
    repository: `${profile.github}/kubernetes-release-controller`,
    title: "Kubernetes Release Controller",
    category: "Progressive delivery",
    theme: "release",
    premise: "Both return 200. One fulfills the order.",
    summary:
      "A canary release controller that checks durable business completion and restores stable traffic when a candidate accepts orders it fails to fulfill.",
    stack: ["Java 21", "Spring Boot", "Kubernetes", "Argo Rollouts"],
    metric: { value: "18.6 s", label: "from gate decision to stable-only traffic" },
    demo: {
      name: "rollout.dev",
      path: "/demos/rollout/index.html",
      mode: "Saved release evidence",
      description: "Compare durable fulfillment across revisions, then search the gate decisions or switch to the capacity hold.",
      highlights: [
        { value: "130 / 130", label: "stable probes fulfilled" },
        { value: "0 / 130", label: "candidate probes fulfilled" },
      ],
    },
    flow: ["Canary traffic", "Revision-bound probes", "Fulfillment gate", "Traffic decision"],
    design:
      "The controller evaluates durable order fulfillment against the expected application revisions alongside HTTP reliability and latency. Argo Rollouts uses the result to hold, promote, or roll back traffic, and Argo CD reconciles the release state in Git.",
    checks: [
      {
        title: "Detect the silent failure",
        description: "Both revisions returned HTTP 200 in a live 5% canary. PostgreSQL showed 130 of 130 stable probes fulfilled and zero of 130 candidate probes fulfilled in the decisive window.",
      },
      {
        title: "Roll back and repair",
        description: "Traefik restored 100% stable traffic 18.6 seconds after the gate decision. The Git revert converged, and sending the same repair request twice produced one durable fulfillment.",
      },
    ],
    scope: "The live rollback ran in a local Kubernetes lab. The healthy rollout held at 5% under the standard policy because sample counts fell short. Healthy promotion through 25% and 100% remains unverified.",
  },
];

export const dispute: FieldNote = {
  id: "payment-dispute-operations",
  title: "Payment Dispute Operations",
  category: "Payment infrastructure",
  theme: "dispute",
  premise: "What happens when a worker crashes after the processor accepts a dispute response?",
  summary: "I built a Spring Boot service that freezes the evidence a reviewer approved and recovers the processor’s receipt if a worker loses it. That keeps a retry from submitting the response twice.",
  stack: ["Java 21", "Spring Boot", "PostgreSQL", "Testcontainers"],
  metric: { value: "1", label: "submission accepted by the simulated processor" },
  demo: {
    name: "Recovering the receipt",
    mode: "Annotated audit replay",
    description: "Step through the five events. At the first attempt the processor has a receipt, but the local case still reads QUEUED.",
    highlights: [
      { value: "3", label: "deliveries of the same dispute" },
      { value: "2", label: "worker attempts" },
    ],
  },
  flow: ["Record events", "Freeze evidence", "Submit packet", "Save receipt"],
  design: "A refund can change while an operator reviews a dispute. I store each event and its case update in one PostgreSQL transaction. Approval checks the reviewed facts against their latest revisions under a payment-specific lock. Once approved, the packet and its submission key stay fixed across retries.",
  checks: [
    { title: "Reject stale evidence", description: "Three deliveries opened one case. A settled refund at revision 2 arrived before a pending update at revision 1. The older update could not reverse it. Approving the stale view returned HTTP 409, prompting a fresh review." },
    { title: "Interrupt the worker", description: "I stopped the worker just after the simulated processor saved its receipt. When the ten-second lease expired, another worker retried the same key and packet. Only the current attempt could close the job." },
    { title: "Match the receipt", description: "The processor checks for an existing receipt before enforcing the deadline, so a late retry can recover an on-time acceptance. I checked the receipt against the processor ledger and the submitted evidence against the approved packet." },
  ],
  scope: "The demo uses a local processor simulator and a shared database. Recovery depends on the processor durably associating a key and packet with a receipt. A live integration would also need authenticated events, reviewer identity and access controls.",
};

export const restore: FieldNote = {
  id: "single-tenant-restore",
  title: "Single-Tenant Backup and Restore",
  category: "Data recovery",
  theme: "restore",
  premise: "Can one tenant recover a deleted project while another keeps editing a project with the same ID?",
  summary: "I built a Rust snapshot tool and a Spring Boot service that lets an operator preview conflicts and restore selected records. The demo recovered a project, task and comment while preserving newer edits.",
  stack: ["Spring Boot", "PostgreSQL", "Rust"],
  metric: { value: "135", label: "concurrent writes by tenant B in one CI run" },
  demo: {
    name: "A selective restore",
    mode: "Recovery walkthrough",
    description: "Follow the same four records through the dry run, a worker crash and a restart. The operator selected only one of the two comments.",
    highlights: [
      { value: "3", label: "selected records restored in tenant A" },
      { value: "0", label: "unexpected changes in tenant B" },
    ],
  },
  flow: ["Validate snapshot", "Preview changes", "Check revisions", "Restore parents first"],
  design: "My Rust CLI exports and validates the snapshot offline. The API stages it by tenant and job, checks IDs and parent relationships, then shows the proposed changes. I use the tenant and record ID together for each lookup. Applying the plan rechecks the revisions seen at preview and rejects selections that omit a required parent.",
  checks: [
    { title: "Restart after a crash", description: "I killed the worker after its first tentative write. PostgreSQL rolled back the queue claim, restored rows and outcomes together. The job stayed queued and the next worker recovered the saved selection." },
    { title: "Preserve a newer edit", description: "In a separate run I renamed the project after preview. Applying the old plan returned VERSION_CONFLICT and kept the newer name." },
    { title: "Check tenant isolation", description: "Tenant B kept editing a project with the same ID. I compared B’s final snapshot, including revisions, with the expected result of all 135 acknowledged writes. Every record matched." },
  ],
  scope: "The demo targets trusted snapshots of up to 10,000 records. Each selected batch runs in one transaction and serializes writes for the target tenant. The concurrent write count describes a single run. Production use would require managed identity, authenticated backups and protected storage.",
};

export const invoice: FieldNote = {
  id: "invoice-po-review",
  title: "Purchase Order and Invoice Review",
  category: "Document processing",
  theme: "invoice",
  premise: "The invoice billed eight units. The receipt showed three. Where did the mismatch come from?",
  summary: "I built a review workbench that connects each discrepancy to the exact line on a scanned invoice. Reviewers can inspect the source, distinguish unreadable fields from billing errors and record a decision.",
  stack: ["Python", "PostgreSQL", "Tesseract", "TF-IDF", "Pydantic", "Flask"],
  metric: { value: "7/7", label: "labeled findings detected across eight synthetic invoices" },
  demo: {
    name: "Eight billed, three received",
    mode: "Review workbench · INV-7003",
    description: "The highlighted BOLT42 line shows eight units at $10 each. The $80 total adds up, but only three units arrived. The receipt check flags the discrepancy for review.",
    highlights: [
      { value: "6/8", label: "invoices routed to review" },
      { value: "0", label: "extra findings" },
    ],
  },
  flow: ["Rasterize pages", "Extract fields", "Compare records", "Review evidence"],
  design: "I separated extraction from reconciliation. Tesseract reads each page and a local TF-IDF classifier maps headers to fields. Pydantic validates values, quotes and bounding boxes. Deterministic rules check duplicates, quantities, prices and totals in integer minor units. A reviewer records the decision, time and reason.",
  checks: [
    { title: "Leave uncertainty visible", description: "An obscured total on INV-7004 stayed empty and triggered a missing-field finding. The expected label was empty too. Even invoices that pass every check require human approval." },
    { title: "Recover interrupted jobs", description: "The service stores each PDF before extraction. After a six-minute lease expires, another worker can reclaim the job. The attempt number prevents stale writes, and three failed attempts surface a failed case." },
    { title: "Score the results", description: "Each of six fields matched on all eight invoices, including the correct abstention. The line-item check required every SKU, quantity and unit price in order. Six documents accounted for seven findings, with none missed or added." },
  ],
  scope: "The evaluation covers eight synthetic invoices, two layouts and one two-page example. It uses English headers, whole units and two-decimal currencies. Other suppliers, taxes, discounts and split receipts need further evaluation.",
};

export const portfolioProjects = [dispute, restore, invoice, ...labProjects];

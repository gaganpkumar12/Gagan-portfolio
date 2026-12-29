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
  problem: { title: string; description: string };
  decision: { title: string; description: string };
  pilot: string;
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
    premise: "Is a dollar missing from the payout, or is it still on the way?",
    summary: "A payout came up $1 short. My ledger shows which bank receipt closed the gap and why yesterday’s report still shows a difference.",
    problem: {
      title: "The bank shows $76 of an expected $77",
      description: "A merchant collects $100, refunds $20 and pays $3 in fees. The bank shows two deposits of $50 and $26. At close, finance needs to explain the missing dollar and decide whether to chase the payment processor.",
    },
    decision: {
      title: "Keep both versions of the answer",
      description: "When the final dollar arrives, I record it as a new entry. Finance can still see why yesterday’s report showed a shortfall and which receipt closed it today. If the bank sends that receipt twice, the balance stays at $77.",
    },
    pilot: "I’d measure the value and age of unexplained balances at each daily close and time how long analysts spend tracing each exception.",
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
    premise: "Can a timeout let two AI requests spend the same credits?",
    summary: "When an AI call times out, my gateway keeps the estimated charge on hold across restarts so another request can’t spend the same credits.",
    problem: {
      title: "A timeout leaves the bill uncertain",
      description: "A team has 60 credits. One request reserves 36, then times out. The provider may still bill for it. If another server releases the hold too soon, a second request for 31 credits could push the team over budget.",
    },
    decision: {
      title: "Keep the hold until usage is known",
      description: "After a crash, the replacement gateway sees just 24 credits available and rejects the new request. When the provider confirms 28 credits of usage, the gateway releases eight. The second request can now retry against a balance of 32. The trade-off is a delay for legitimate work.",
    },
    pilot: "I’d track spending above each team’s limit alongside the time it takes to resolve uncertain charges and the number of requests blocked during those holds.",
    stack: ["Rust", "Axum", "DynamoDB"],
    metric: { value: "2 of 100", label: "simultaneous requests admitted within budget" },
    demo: {
      name: "Gateway Lab",
      path: "/demos/gateway-lab/index.html",
      mode: "Recorded drills",
      description: "Replay the 100-caller race, inspect ledger snapshots during timeout recovery, or compare the equal-capacity trials.",
      highlights: [
        { value: "98", label: "requests blocked before reaching the provider" },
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
        description: "After a timeout and restart, retrying the same request kept it pending with only one call to the provider. Replaying the usage report twice led to one 28-credit charge and released the occupied slot.",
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
    premise: "What if checkout says “confirmed” but the order never reaches fulfillment?",
    summary: "Checkout returned HTTP 200 while orders went unfulfilled. My controller detected the missing records and rolled back the release.",
    problem: {
      title: "Checkout looks healthy to monitoring",
      description: "The release team sends 5% of traffic to a new version. Both versions return HTTP 200, so a dashboard of successful requests looks healthy. Customers on the new version get a confirmation, yet their orders never reach the next step.",
    },
    decision: {
      title: "Follow each test order past checkout",
      description: "I send test orders to both versions and check for a saved fulfillment record tied to the version that handled each order. A clear failure sends traffic back to the stable version. Too few observations pause the rollout so a quiet period cannot count as a pass.",
    },
    pilot: "I’d track the share of accepted orders missing a fulfillment record by the promised time, how many customers were affected before rollback and how long repairs took.",
    stack: ["Java 21", "Spring Boot", "Kubernetes", "Argo Rollouts"],
    metric: { value: "18.6 s", label: "from gate decision to stable-only traffic" },
    demo: {
      name: "rollout.dev",
      path: "/demos/rollout/index.html",
      mode: "Saved release evidence",
      description: "Explore the original rollback and the early rollout that paused at 5% for lack of samples. The later successful rollout is documented below.",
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
      {
        title: "Promote a healthy release",
        description: "A later K3s run passed nine evaluation windows and progressed from 5% to 25% to 100%. Of 133,085 orders offered, the load generator dropped 14,676 before dispatch. All 118,409 dispatched orders completed within 15 seconds.",
      },
      {
        title: "Recover from network faults",
        description: "In separate drills on kind and K3s, I tested DNS failure, socket exhaustion, packet loss and endpoint removal. Each of 24 recovery orders produced exactly one fulfillment record in PostgreSQL.",
      },
    ],
    scope: "These were local, single-node tests with synthetic orders. The healthy rollout used identical application code in two distinct images to test the release process. The network drills ran independently of the release gate.",
  },
];

export const dispute: FieldNote = {
  id: "payment-dispute-operations",
  title: "Payment Dispute Operations",
  category: "Payment infrastructure",
  theme: "dispute",
  premise: "How can a merchant prove a dispute response arrived on time?",
  summary: "A worker crashed after the processor accepted a dispute response. My service recovered the original receipt without submitting the evidence twice.",
  problem: {
    title: "A delivery dispute is about to expire",
    description: "A customer says an order never arrived. The merchant’s dispute specialist needs the order, payment, delivery record and latest refund status. A refund can arrive mid-review, and a lost connection can leave the specialist unsure whether the response went through.",
  },
  decision: {
    title: "Make the first receipt recoverable",
    description: "I check that the facts are current at approval, then freeze the packet and give it a submission key. If the processor accepts it and the worker crashes, a retry with the same key retrieves the first receipt. That receipt shows when the processor accepted the response. The issuer still decides the dispute.",
  },
  pilot: "I’d track the share of responses with a processor receipt dated before the deadline, then review late cases for stale evidence or failed submissions.",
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
  premise: "Can one customer recover a project while everyone else keeps working?",
  summary: "Support can restore one customer’s deleted project and selected comments while another customer keeps editing a project with the same ID.",
  problem: {
    title: "One team needs yesterday’s project",
    description: "An agency deletes a project along with its tasks and comments. Rolling the shared database back to yesterday would erase work across every account. Even a lookup by project ID can reach the wrong customer if two accounts use the same ID.",
  },
  decision: {
    title: "Let support preview exactly what changes",
    description: "I scope every lookup to the customer and show a side-by-side preview before any write. Support can bring back the project, a task and one comment, leaving the other comment deleted. If someone edits a selected record meanwhile, the restore stops for a fresh review.",
  },
  pilot: "I’d time each request from the first support ticket to customer confirmation and audit every change outside the selected records.",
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
  premise: "Should accounts payable approve an $80 invoice when only $30 of goods arrived?",
  summary: "Eight units billed, three received. My review tool flags the $50 difference and takes the reviewer straight to the line on the scanned invoice.",
  problem: {
    title: "The arithmetic checks out",
    description: "A supplier bills eight units at $10 each. The warehouse recorded only three. An accounts payable reviewer needs to investigate the $50 difference before approving the invoice. A split shipment could explain the gap.",
  },
  decision: {
    title: "Show the reviewer what the system read",
    description: "I link each finding to the exact text on the scan. A quantity mismatch points to the billed line. If the total is unreadable, the tool leaves it blank and asks for a manual check. A person decides whether to approve the invoice, and the tool never sends a payment.",
  },
  pilot: "I’d compare review time per invoice with the manual process, count confirmed discrepancies and sample cleared invoices for missed issues. I’d also track false alarms.",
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

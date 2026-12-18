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

export type Project = {
  id: string;
  title: string;
  category: string;
  theme: "ledger" | "gateway" | "release";
  premise: string;
  summary: string;
  repository: string;
  stack: string[];
  metric: Fact;
  demo: {
    name: string;
    path: string;
    mode: string;
    description: string;
    highlights: Fact[];
  };
  flow: string[];
  design: string;
  checks: { title: string; description: string }[];
  scope: string;
};

export const portfolioProjects: Project[] = [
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

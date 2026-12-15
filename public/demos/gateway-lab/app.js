"use strict";

const scenarios = {
  recovery: {
    name: "Timeout recovery", path: "timeout-recovery", action: "Replay recovery", budget: 60, slots: 2,
    description: "Replay a dropped provider response and watch a replacement gateway recover the funded attempt.",
    provider: "Deterministic stub",
    stages: [
      ["+", "Fund attempt", "Reserve credits", 2],
      ["×", "Timeout + crash", "Keep hold and slot", 2],
      ["⊘", "Deny new spend", "Replay the same key", 3],
      ["✓", "Reconcile", "Settle actual usage", 4],
    ],
  },
  race: {
    name: "Replica contention", path: "replica-contention", action: "Replay 100 callers", budget: 1000, slots: 2,
    description: "Replay 100 concurrent callers across two gateway replicas and trace the requests that reached the provider.",
    provider: "Deterministic stub",
    stages: [
      ["+", "Prepare replicas", "Two execution slots", 1],
      ["⋔", "Race 100 callers", "Across two processes", 2],
      ["✓", "Count admissions", "Funded attempts", 2],
      ["≡", "Match receipts", "Provider sends", 2],
    ],
  },
  retry: {
    name: "Retry billing", path: "retry-billing", action: "Replay retry drill", budget: 1000, slots: 2,
    description: "Follow both funded attempts for the same request, settle both charges, and inspect the winning result.",
    provider: "Deterministic stub",
    stages: [
      ["×", "Timeout", "Keep the first hold", 1],
      ["⇉", "Authorize retry", "Fund a second attempt", 2],
      ["∑", "Settle both", "Record two charges", 3],
      ["✓", "Replay result", "Keep one winner", 3],
    ],
  },
  bedrock: {
    name: "Bedrock evidence", path: "bedrock-evidence", action: "Replay evidence drill", budget: 1000, slots: 2,
    description: "See how the gateway verified local Bedrock fixture evidence before settling the charge.",
    provider: "Bedrock HTTP fixture",
    stages: [
      ["+", "Fund attempt", "Quote the call", 2],
      ["↻", "Replace gateway", "Preserve reservations", 2],
      ["⊘", "Reject evidence", "Wrong IAM role", 3],
      ["✓", "Settle receipt", "Deduplicate delivery", 4],
    ],
  },
};

const refs = {};
for (const node of document.querySelectorAll("[id]")) refs[node.id] = node;
const routes = [...document.querySelectorAll("[data-page]")];
const runs = new Map();
const callerCells = Array.from({length: 100}, () => document.createElement("span"));
refs["caller-grid"].append(...callerCells);
refs["caller-grid"].title = "Each block represents a caller. Grouped by admission outcome.";
let page = "race";
let recordings = null;
let timer;
let benchmark = null;
let benchmarkFailed = false;
let renderedTrace = "";
let selectedSnapshot = null;
let lastAnnouncement = "";
let message = "";

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value !== null && value !== undefined) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function announce(value) {
  if (value !== lastAnnouncement) {
    refs.announcement.textContent = value;
    lastAnnouncement = value;
  }
}

function select(next) {
  cancelReplay();
  page = next;
  selectedSnapshot = null;
  message = "";
  refs.copy.textContent = "Copy trace";
  if (page === "scale" && !benchmark) loadBenchmark();
  render();
}

function render() {
  const config = scenarios[page];
  const isScale = !config;
  for (const route of routes) {
    if (route.dataset.page === page) route.setAttribute("aria-current", "page");
    else route.removeAttribute("aria-current");
  }
  refs.connection.lastChild.textContent = recordings ? "Recorded runs" : "Recordings unavailable";
  refs.crumb.textContent = config?.path || "capacity-study";
  refs.category.textContent = isScale ? "BENCHMARK EVIDENCE" : "FAILURE LAB";
  refs.title.replaceChildren(document.createTextNode(config?.name || "Capacity study"), element("span", "."));
  refs.description.textContent = config?.description ||
    "Compare one and two cells with the same gateway worker budget and one shared provider stub.";
  refs.run.hidden = isScale;
  refs["live-page"].hidden = isScale;
  refs["scale-page"].hidden = !isScale;
  refs.message.textContent = message;
  refs.message.hidden = !message;
  if (isScale) {
    renderBenchmark();
    return;
  }

  const run = runs.get(page);
  const events = run?.events || [];
  if (selectedSnapshot?.run !== run?.id) selectedSnapshot = null;
  const inProgress = run?.status === "running";
  refs.run.disabled = !recordings || inProgress;
  refs["run-label"].textContent = inProgress ? "Replaying…" : config.action;
  refs["run-state"].className = `tag ${run?.status || ""}`;
  refs["run-state"].textContent = run?.status.toUpperCase() || "READY";
  if (run) announce(`${config.name}: ${run.status}. ${events.at(-1)?.demo_event || ""}`);

  const snapshot = selectedSnapshot ? events[selectedSnapshot.index] :
    events.findLast((event) => Number.isInteger(event.fields.available));
  const ledger = snapshot?.fields || {
    available: config.budget, held: 0, settled: 0, active_slots: 0, slot_limit: config.slots,
  };
  for (const name of ["available", "held", "settled"]) refs[name].textContent = ledger[name].toLocaleString();
  refs.slots.replaceChildren(document.createTextNode(ledger.active_slots), element("span", `/${ledger.slot_limit}`, "dim"));
  refs["ledger-origin"].textContent = selectedSnapshot ? `viewing event ${selectedSnapshot.index + 1}` :
    snapshot ? "observed ledger snapshot" : "scenario baseline";
  refs.equation.textContent = `${ledger.available} + ${ledger.held} + ${ledger.settled} = ${config.budget}`;
  refs["invariant-mark"].textContent = snapshot ? "✓" : "≡";
  refs.provider.textContent = config.provider;
  const resultDetails = Object.assign({}, ...events.map((event) => event.fields));
  const details = selectedSnapshot ? Object.assign({}, ...events.slice(0, selectedSnapshot.index + 1)
    .map((event) => event.fields)) : resultDetails;
  refs.sends.textContent = details.provider_sends ?? "—";
  refs.attempt.textContent = details.attempt_ids ? `${details.attempt_ids.length} funded attempts` : details.attempt_id ?? "—";
  refs.attempt.title = details.attempt_ids?.join("\n") || details.attempt_id || "";
  refs["canonical-row"].hidden = page !== "retry";
  refs.canonical.textContent = details.canonical_results ?? "—";
  refs.canonical.title = details.canonical_attempt || "";
  refs.callers.hidden = page !== "race";
  if (page === "race") {
    const {funded, denied} = resultDetails;
    refs.funded.textContent = funded ?? "—";
    refs.denied.textContent = denied ?? "—";
    refs["caller-caption"].textContent = funded === undefined ? "Two replicas" : "Verified against receipts";
    for (const [index, cell] of callerCells.entries()) {
      cell.className = funded === undefined ? "" : index < funded ? "admitted" : "unfunded";
    }
  }
  refs.latest.hidden = !selectedSnapshot;

  const currentStage = config.stages.findIndex((stage) => stage[3] > events.length);
  refs.timeline.replaceChildren(...config.stages.map(([icon, title, blurb, milestone], index) => {
    const done = milestone <= events.length;
    const item = element("li", null, `stage ${done ? "done" : index === currentStage && run?.status === "running" ? "active" : ""}`);
    const mark = element("span", done ? "✓" : icon, "stage-icon");
    mark.setAttribute("aria-hidden", "true");
    item.append(mark, element("strong", title), element("small", blurb));
    return item;
  }));

  const key = `${page}:${run?.id}:${events.length}`;
  if (key !== renderedTrace) {
    renderedTrace = key;
    refs.copy.textContent = "Copy trace";
    const logs = events.map((event, index) => {
      const line = element("div", null, "log");
      const body = element("p", event.demo_event);
      const data = event.fields;
      const annotations = [
        data.http ? `HTTP ${data.http}` : null,
        data.same_key_http ? `same key: HTTP ${data.same_key_http}` : null,
        data.fresh_key_http ? `new work: HTTP ${data.fresh_key_http}` : null,
        data.manual_evidence_http ? `operator: HTTP ${data.manual_evidence_http}` : null,
        data.active_slots !== undefined ? `slots ${data.active_slots}/${data.slot_limit}` : null,
        data.held !== undefined ? `held ${data.held}` : null,
        data.actual_charge !== undefined ? `charge ${data.actual_charge}` : null,
        data.identical_evidence_replays ? `${data.identical_evidence_replays} duplicate receipts checked` : null,
        data.funded !== undefined ? `${data.funded} funded · ${data.denied} unfunded` : null,
        data.rechecked_pending ? `${data.rechecked_pending} pending admissions rechecked by key` : null,
        data.provider_sends !== undefined ? `${data.provider_sends} provider sends` : null,
      ].filter(Boolean);
      if (annotations.length) body.append(element("small", annotations.join("  ·  ")));
      const stamp = element(Number.isInteger(data.available) ? "button" : "span",
        `event ${String(index + 1).padStart(2, "0")}`, "log-time");
      if (stamp.tagName === "BUTTON") {
        stamp.dataset.snapshot = index;
        stamp.setAttribute("aria-label", `View ledger at event ${index + 1}`);
        stamp.addEventListener("click", () => {
          selectedSnapshot = {run: run.id, index};
          render();
        });
      }
      line.append(stamp, body);
      return line;
    });
    if (!logs.length) {
      const empty = element("div", null, "terminal-empty");
      empty.append(element("span", "$", "mint"),
        document.createTextNode(run?.status === "running" ? " starting recorded replay" : ` ready to replay ${config.path}`),
        element("span", "", "cursor"));
      logs.push(empty);
    }
    refs.trace.replaceChildren(...logs);
    refs.trace.scrollTop = refs.trace.scrollHeight;
  }
  for (const stamp of refs.trace.querySelectorAll("[data-snapshot]")) {
    stamp.setAttribute("aria-pressed", String(selectedSnapshot?.index === Number(stamp.dataset.snapshot)));
  }
  refs.copy.disabled = !events.length;
}

async function loadBenchmark() {
  try {
    const response = await fetch("./benchmark.json");
    if (!response.ok) throw new Error();
    benchmark = await response.json();
  } catch {
    benchmarkFailed = true;
  }
  if (page === "scale") renderBenchmark();
}

function renderBenchmark() {
  if (!benchmark) {
    refs.comparison.textContent = benchmarkFailed ? "The recorded comparison is unavailable." : "Loading evidence…";
    return;
  }
  const rates = benchmark.median_verified_completions_per_s;
  const maxRate = benchmark.per_tenant_offered_per_s * 2;
  const rows = Object.entries(rates).map(([count, rate]) => {
    const row = element("div", null, "compare-row");
    const label = `${count} ${count === "1" ? "cell" : "cells"}`;
    const meter = element("meter");
    meter.min = 0;
    meter.max = maxRate;
    meter.value = rate;
    meter.setAttribute("aria-label", `${label}: ${rate.toFixed(2)} verified completions per second`);
    row.append(element("span", label), element("strong", `${rate.toFixed(2)}/s`), meter);
    return row;
  });
  refs.comparison.replaceChildren(...rows,
    element("p", `${maxRate} offered requests/sec · ${benchmark.total_gateway_workers} total workers · ${benchmark.provider_stubs} stub · DynamoDB Local`),
    element("p", `Two-cell median: ${benchmark.observed_ratio_if_calibrated?.toFixed(2) ?? "unqualified"}× the one-cell median.`));
  refs["trial-rows"].replaceChildren(...benchmark.trials.map((trial, index) => {
    const row = element("tr");
    for (const value of [index + 1, trial.cells, trial.verified_completions_per_s.toFixed(2),
      `${trial.completion_p95_ms} ms`, `${trial.qualified} / ${trial.offered}`]) row.append(element("td", value));
    return row;
  }));
}

function completeReplay(key) {
  runs.set(key, { id: key, status: "completed", events: recordings[key] });
}

function cancelReplay() {
  clearTimeout(timer);
  if (runs.get(page)?.status === "running") completeReplay(page);
}

function fromHash() {
  const route = routes.find((item) => `#${item.dataset.page}` === location.hash);
  select(route?.dataset.page || "race");
}

for (const route of routes) route.addEventListener("click", () => {
  if (location.hash !== `#${route.dataset.page}`) location.hash = route.dataset.page;
});
window.addEventListener("hashchange", fromHash);
refs.latest.addEventListener("click", () => {
  selectedSnapshot = null;
  render();
  refs.copy.focus();
});
refs.run.addEventListener("click", () => {
  if (!recordings || refs.run.disabled) return;
  const requested = page;
  const events = recordings[requested];
  selectedSnapshot = null;
  message = "";

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    completeReplay(requested);
    render();
    return;
  }

  let index = 0;
  const advance = () => {
    index += 1;
    runs.set(requested, { id: requested, status: "running", events: events.slice(0, index) });
    if (index === events.length) completeReplay(requested);
    else timer = setTimeout(advance, 430);
    render();
  };
  runs.set(requested, { id: requested, status: "running", events: [] });
  render();
  timer = setTimeout(advance, 250);
});

refs.copy.addEventListener("click", async () => {
  const events = runs.get(page)?.events;
  if (!events?.length) return;
  try {
    await navigator.clipboard.writeText(JSON.stringify(events, null, 2));
    refs.copy.textContent = "Copied";
  } catch {
    message = "Clipboard access failed. You can select the event text directly.";
    render();
  }
});

async function loadRecordings() {
  const response = await fetch("./runs.json");
  if (!response.ok) throw new Error("Recorded drills could not be loaded.");
  recordings = await response.json();
  for (const key of Object.keys(scenarios)) completeReplay(key);
}

loadRecordings().then(fromHash).catch((error) => {
  fromHash();
  message = error.message;
  render();
});

const $ = id => document.getElementById(id);
const money = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
const amount = cents => Number.isInteger(cents) ? money.format(cents / 100) : "—";
const count = value => new Intl.NumberFormat("en-US").format(value);
const state = { data: null, latest: null, original: null, history: false, selected: null, payload: "" };

function text(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function note(message, error = false) {
  $("activity").textContent = message;
  $("activity").classList.toggle("error", error);
}

function controlState() {
  $("apply").disabled = state.latest?.leg_variance_cents !== -100;
  $("replay").disabled = state.latest?.leg_variance_cents !== 0;
  $("reset").disabled = !state.latest;
  $("previous").disabled = !state.original || state.latest?.version === state.original.version;
  $("current").disabled = !state.latest;
  $("previous").setAttribute("aria-pressed", String(state.history));
  $("current").setAttribute("aria-pressed", String(!state.history));
}

function render() {
  controlState();
  const current = state.history ? state.original : state.latest;
  if (!current) return;
  const leg = current.payout_legs?.find(item => item.id === "L-2");
  const variance = current.leg_variance_cents;
  $("gap").textContent = Number.isInteger(variance) ? amount(Math.abs(variance)) : "—";
  $("gap").parentElement.classList.toggle("settled", variance === 0);
  $("gap-label").textContent = variance === 0 ? "Reconciled" : variance > 0 ? "Overage" : "Unreconciled";
  $("hero-leg").textContent = `${current.deposit_id} · ${current.payout_id ?? "unmatched"} / ${leg?.id ?? "—"}`;
  $("expected").textContent = amount(current.total_payout_expected_cents);
  $("allocated").textContent = amount(current.total_payout_allocated_cents);
  $("observed").textContent = amount(current.observed_cents);
  $("snapshot").textContent = `v${current.version} · ${state.history ? "historical" : current.state.toLowerCase()}`;
  $("payout-ref").textContent = current.payout_id ? `Payout ${current.payout_id}` : "Unmatched receipt";
  $("freshness").textContent = state.history ? "Archived snapshot" : "Recorded projection";
  const legs = current.payout_legs ?? [];
  $("legs").replaceChildren(...legs.map(item => {
    const row = document.createElement("tr");
    row.append(text("td", item.id), text("td", amount(item.expected_cents)), text("td", amount(item.allocated_cents)),
      text("td", amount(item.residual_cents), item.residual_cents ? "residual" : ""));
    return row;
  }));
  if (!legs.length) {
    const row = document.createElement("tr");
    const cell = text("td", "No payout legs are linked to this receipt.");
    cell.colSpan = 4;
    row.append(cell);
    $("legs").append(row);
  }
  const evidence = current.evidence ?? [];
  const selected = evidence.find(row => row.evidence_id === state.selected)
    ?? evidence.find(row => row.authority === "BANK") ?? evidence[0];
  state.selected = selected?.evidence_id ?? null;
  $("sources").replaceChildren(...evidence.map(row => {
    const component = current.components?.find(item => item.evidence_id === row.evidence_id);
    const source = text("button", "", "source");
    source.type = "button";
    source.setAttribute("aria-pressed", String(row.evidence_id === state.selected));
    source.append(text("span", row.authority), text("b", component?.source_id ?? `row ${row.row_number}`));
    source.addEventListener("click", () => {
      state.selected = row.evidence_id;
      for (const button of $("sources").children) button.setAttribute("aria-pressed", String(button === source));
      showEvidence(row);
    });
    return source;
  }));
  showEvidence(selected);
}

function showCode(value) {
  state.payload = value;
  const tokens = value.matchAll(/("(?:\\.|[^"\\])*")(\s*:)?|\b(-?\d+(?:\.\d+)?|true|false|null)\b/g);
  const content = document.createDocumentFragment();
  let cursor = 0;
  for (const token of tokens) {
    content.append(value.slice(cursor, token.index));
    content.append(text("span", token[1] ?? token[3], token[2] ? "json-key" : token[1] ? "json-string" : "json-literal"));
    if (token[2]) content.append(token[2]);
    cursor = token.index + token[0].length;
  }
  content.append(value.slice(cursor));
  $("payload").replaceChildren(content);
  $("copy").disabled = !value || !navigator.clipboard;
}

function showEvidence(row) {
  $("digest").textContent = row?.row_sha256 ?? "—";
  $("filename").textContent = row ? `${row.authority.toLowerCase()} / row ${row.row_number}` : "No source rows";
  if (!row) return showCode("");
  const original = state.data.sources[row.row_sha256];
  showCode(JSON.stringify(original ? JSON.parse(original) : row, null, 2));
}

function loadBenchmarks(data) {
  const runs = data.larger;
  const max = Math.max(...runs.map(run => run.median_reporting_ready_seconds));
  $("benchmark-bars").replaceChildren(...runs.map(run => {
    const label = `${run.writers} ${run.writers === 1 ? "writer" : "writers"}`;
    const node = text("div", "", "bench-row");
    const seconds = run.median_reporting_ready_seconds;
    const track = text("div", "", "bench-track");
    const fill = text("span", "", "bench-fill");
    track.setAttribute("aria-hidden", "true");
    fill.style.width = `${100 * seconds / max}%`;
    track.append(fill);
    node.append(text("span", label), track, text("strong", `${seconds.toFixed(1)}s`));
    return node;
  }));
  const metrics = [
    ["Distinct source records", data.portfolio.unique],
    ["Journals verified", data.portfolio.journal_count],
    ["Duplicate economic effects", data.portfolio.duplicate_economic_effects],
    ["Imbalanced journals", data.portfolio.imbalanced_journals],
  ];
  $("volume").replaceChildren(...metrics.map(([label, value]) => {
    const item = document.createElement("div");
    item.append(text("dt", label), text("dd", count(value)));
    return item;
  }));
  const fault = data.fault;
  $("fault-trace").textContent = `Event ${fault.event_id} · Kafka offsets ${fault.offset} → ${fault.replay_offset} · ${fault.journal_count} journal · ${fault.inbox_count} inbox row · ${fault.recovery_seconds.toFixed(1)}s to current reporting.`;
}

function resetReplay() {
  state.original = state.data.before;
  state.latest = state.original;
  state.history = false;
  state.selected = null;
  note("Deposit B-2 starts one dollar short.");
  render();
}

function deliver(replay) {
  state.history = false;
  state.latest = state.data.after;
  note(replay
    ? `Recorded result: ${state.data.replay.duplicate_deliveries} duplicate delivery, ${state.data.replay.cash_postings} cash posting.`
    : "Recorded result: B-3 closed the shortfall. B-2 still records $26.00.");
  render();
}

$("apply").addEventListener("click", () => deliver(false));
$("replay").addEventListener("click", () => deliver(true));
$("previous").addEventListener("click", () => { state.history = true; render(); });
$("current").addEventListener("click", () => { state.history = false; render(); });
$("reset").addEventListener("click", resetReplay);
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(state.payload);
    $("copy").textContent = "Copied";
    setTimeout(() => { $("copy").textContent = "Copy JSON"; }, 1200);
  } catch {
    note("Clipboard unavailable. Select the JSON to copy it.", true);
  }
});

try {
  const response = await fetch("./replay-data.json");
  if (!response.ok) throw new Error("Replay evidence could not be loaded.");
  state.data = await response.json();
  loadBenchmarks(state.data);
  resetReplay();
} catch (error) {
  note(error.message, true);
}

const select = (id) => document.getElementById(id);
const source = select('source');
const refresh = select('refresh');
const view = select('view');
const notice = select('notice');
const dialog = select('details');
const number = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', timeStyle: 'medium' });
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const labels = {
  overview: 'overview',
  releases: 'releases',
  audit: 'audit log',
  evidence: 'evidence',
};
const stateLabels = {
  CONVERGED: 'Rollback converged',
  WAITING_FOR_SAMPLES: 'Waiting for samples',
  STABLE: 'Promoted',
  ABORT_REQUESTED: 'Abort requested',
  ROLLED_BACK: 'Stable traffic restored',
  RECOVERING: 'Restoring traffic',
  ANALYZING: 'Analyzing',
  REQUESTED: 'Requested',
  SYNCED: 'GitOps synced',
};
let archive = [];
let release;
let query = '';
let eventFilter = 'all';

const esc = (value) => String(value ?? '—').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const format = (value) => Number.isFinite(value) ? number.format(value) : '—';
const timestamp = (value) => Number.isFinite(Date.parse(value)) ? clock.format(new Date(value)) : '—';
const day = (value) => Number.isFinite(Date.parse(value)) ? date.format(new Date(value)) : '—';
const short = (value, length = 12) => value?.slice(0, length) ?? '—';
const percent = (value) => Number.isFinite(value) ? `${format(value)}%` : '—';
const activePage = () => Object.hasOwn(labels, location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
const stateName = (data) => stateLabels[data.state] ?? data.state;
const tag = (value, color = 'violet') => `<span class="chip ${color}">${esc(value)}</span>`;
const stateColor = (data) => {
  if (['STABLE', 'CONVERGED', 'ROLLED_BACK'].includes(data.state)) return 'mint';
  if (['WAITING_FOR_SAMPLES', 'RECOVERING'].includes(data.state)) return 'amber';
  return data.state === 'ABORT_REQUESTED' ? 'pink' : 'violet';
};

function alert(message = '') {
  notice.textContent = message;
  notice.hidden = !message;
}

function updateConnection() {
  select('connection-subtitle').textContent = release
    ? `${release.environment} · ${release.cell}`
    : 'Release archive';
}

function section(title, body, { label = '', extra = '', icon = '◎' } = {}) {
  return `<section class="panel panel-pad"><header class="panel-header"><div><h2><span aria-hidden="true">${icon}</span> ${title}</h2>${label ? `<p>${label}</p>` : ''}</div>${extra}</header>${body}</section>`;
}

function metric(label, value, color, note, mark) {
  return `<div class="metric ${color}"><p class="metric-label"><span class="${color}" aria-hidden="true">${mark}</span>${label}</p>
    <p class="metric-value">${value}</p><p class="metric-caption">${note}</p></div>`;
}

function metrics(data) {
  const count = (cohort) => cohort?.attempted
    ? `${format(cohort.fulfilled)} <span aria-hidden="true">/</span><span class="sr-only">of</span> ${format(cohort.attempted)}`
    : '—';
  const candidate = data.candidateProbes?.attempted;
  const candidateColor = candidate && data.candidateProbes.fulfilled / candidate < 0.99 ? 'pink' : 'violet';
  const closing = data.restoredIn !== null
    ? metric('Route restored in', `${format(data.restoredIn)}s`, 'violet', 'Gate decision → stable traffic', '◷')
    : data.bestSamples !== null
      ? metric('Best candidate sample', `${format(data.bestSamples)} / 500`, 'amber', 'Highest recorded 30s HTTP count', '◷')
      : metric('Rollout state', esc(stateName(data)), stateColor(data), 'Recorded controller state', '◇');
  return `<section class="metrics" aria-label="Rollout highlights">
    ${metric('Stable probes', count(data.stableProbes), 'mint', 'Fulfilled by deadline', '∿')}
    ${metric('Candidate probes', count(data.candidateProbes), candidateColor, 'Fulfilled by deadline', '∿')}
    ${closing}
  </section>`;
}

function fulfillment(data) {
  const bar = (name, cohort, color) => {
    const completion = cohort?.attempted ? Math.max(0, Math.min(100, cohort.fulfilled / cohort.attempted * 100)) : null;
    return `<div class="bar-row"><p class="bar-label"><span>${name}</span><strong class="${color}">${completion === null ? 'No sample' : percent(completion)}</strong></p>
      <div class="bar" aria-hidden="true"><span class="${color}" style="--fill:${completion ?? 0}%"></span></div></div>`;
  };
  return section('Durable fulfillment', `${bar('Stable revision', data.stableProbes, 'mint')}${bar('Candidate revision', data.candidateProbes, 'pink')}
    <p class="notes">Counts orders completed by the expected revisions within the probe deadline.</p>`,
  { icon: '∿', extra: `<span class="tag">${esc(data.policy)}</span>` });
}

function timeline(data) {
  const stopped = ['CONVERGED', 'ROLLED_BACK', 'RECOVERING', 'ABORT_REQUESTED'].includes(data.state);
  const steps = [5, 25, 100].map((weight) => {
    const records = data.audit.filter((event) => event.stage === weight);
    if (records.some((event) => event.type === 'PASS')) return [percent(weight), 'Passed', 'mint', '✓'];
    if (records.some((event) => event.type === 'FAIL')) return [percent(weight), 'Rejected', 'pink', '×'];
    if (weight === data.lastStage) return [percent(weight), stopped ? 'Stopped' : 'Held at gate', stopped ? 'pink' : 'amber', '·'];
    return [percent(weight), stopped ? 'Skipped' : 'Pending', '', '·'];
  });
  if (data.state === 'STABLE') steps.push(['Stable', 'Promoted', 'mint', '✓']);
  else if (stopped && data.currentWeight === 0) steps.push(['Stable', 'Restored', 'mint', '↶']);
  else steps.push(['Stable', 'Pending', '', '·']);
  return section('Rollout path', `<ol class="steps">${steps.map(([weight, label, color, mark]) =>
    `<li class="step ${color}"><span class="step-mark" aria-hidden="true">${mark}</span><strong>${weight}</strong><small>${label}</small></li>`).join('')}</ol>
    <p class="notes">${data.currentWeight === null ? 'Traffic split is awaiting runtime confirmation.' : `Last verified split · ${100 - data.currentWeight}% stable / ${data.currentWeight}% candidate`}</p>`,
  { icon: '◇', extra: tag(stateName(data), stateColor(data)) });
}

function hero(data) {
  const strap = data.httpStatus === 200
    ? 'Both versions return HTTP 200. Only one fulfills the order.'
    : data.bestSamples !== null
      ? 'A healthy candidate held at 5% while the controller waited for enough HTTP samples.'
      : 'Inspect the saved release decisions, revision-bound evidence, and routing milestones.';
  const gate = data.decision?.reasons?.[0] ?? 'AWAITING_EVIDENCE';
  const traffic = data.currentWeight === null ? 'awaiting confirmation' : percent(100 - data.currentWeight);
  return `<section class="hero" aria-labelledby="overview-title"><div>
    <p class="kicker">Recorded run / ${esc(data.environment)} / ${esc(data.cell)}</p>
    <h1 id="overview-title">Release overview</h1>
    <p class="subhead">${strap}</p>
    <div class="metadata"><button class="tag" type="button" data-copy title="Copy full release ID">release <strong>${esc(short(data.releaseId, 8))}</strong> ⧉</button>
      <span class="tag">${esc(data.application)}</span></div>
    </div><div class="terminal" aria-label="Rollout status">
      <div class="terminal-head"><span class="lights" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(data.title)}</span></div>
      <div class="terminal-body"><p class="command">GET /v1/releases/${esc(short(data.releaseId, 8))}…</p>
        <p>› last gate weight  <strong>${percent(data.lastStage)}</strong></p>
        <p>› gate  <strong class="result">${esc(gate)}</strong></p><p>› verified stable traffic  <strong>${esc(traffic)}</strong></p>
      </div>
    </div></section>`;
}

function eventDetail(event) {
  if (event.reasons?.length) return event.reasons.join(' · ');
  if (event.stableTraffic) return 'Stable route confirmed';
  if (event.stage) return `${event.stage}% candidate stage`;
  return event.type === 'SYNCED' ? 'Desired revision observed' : '—';
}

function eventTone(type) {
  if (type === 'FAIL') return ['Rejected', 'pink'];
  if (type === 'WAIT') return ['Waiting', 'amber'];
  if (['PASS', 'STABLE', 'ROLLED_BACK'].includes(type)) return ['Confirmed', 'mint'];
  return ['Recorded', 'violet'];
}

function eventRows(events) {
  return events.map((event) => `<tr><td><time datetime="${esc(event.at)}">${timestamp(event.at)}</time></td>
    <td><button class="detail-button" type="button" data-event="${esc(event.id)}">${esc(event.type)}</button><code class="mobile-event-detail">${esc(eventDetail(event))}</code></td>
    <td><code>${esc(eventDetail(event))}</code></td><td>${tag(...eventTone(event.type))}</td></tr>`).join('')
    || '<tr><td colspan="4" class="empty">No audit events match this view.</td></tr>';
}

function auditTable(data, full = false) {
  return `<section class="panel table-panel"><header class="panel-header"><div><h2><span aria-hidden="true">≡</span> ${full ? 'Audit events' : 'Latest activity'}</h2>
    <p>${full ? `${data.audit.length} events available for this release` : 'Controller audit · newest first'}</p></div>
    ${full ? '<div class="controls"><label class="sr-only" for="query">Search audit events</label><input class="search" id="query" type="search" placeholder="Search events…"><label class="sr-only" for="event-filter">Filter event type</label><select id="event-filter"><option value="all">All events</option><option value="FAIL">Rejected</option><option value="WAIT">Waiting</option><option value="ROLLED_BACK">Rollbacks</option></select></div>' : '<a href="#audit" class="button">View audit <span aria-hidden="true">↗</span></a>'}</header>
    <div class="table-scroll" tabindex="0" role="region" aria-label="Audit event table"><table>
      <thead><tr><th scope="col">Time (UTC)</th><th scope="col">Event</th><th scope="col">Details</th><th scope="col">Outcome</th></tr></thead>
      <tbody id="event-rows">${eventRows(data.audit.slice(full ? 0 : -4).reverse())}</tbody>
    </table></div></section>`;
}

function headline(title, text) {
  return `<header class="overview-head"><h1>${title}</h1><p class="subhead">${text}</p></header>`;
}

function releaseList() {
  return headline('Releases', 'Inspect a saved rollout and the decisions behind it.') + section('Available runs',
    `<div class="release-list">${archive.map((item) => `<button class="release-row" type="button" data-release="${esc(item.id)}">
      <span><strong>${esc(item.title)}</strong><small>${esc(short(item.releaseId, 8))} · ${day(item.createdAt)} · ${esc(item.cell)}</small></span>
      ${tag(stateName(item), stateColor(item))}</button>`).join('')}</div>`, { icon: '◇' });
}

function evidence(data) {
  const identity = [
    ['Release', data.releaseId], ['Policy', data.policy], ['GitOps commit', data.commit],
    ['Stable at entry', data.stable], ['Candidate', data.candidate],
  ];
  const windows = data.windows.filter((window) => window.candidateHttp || window.stableHttp);
  const rows = windows.map((window) => `<tr><td>${timestamp(window.end)}</td><td>${percent(window.stage)}</td>
    <td>${format(window.candidateHttp?.attempts)}</td><td>${format(window.stableHttp?.attempts)}</td>
    <td>${format(window.candidateHttp?.p95Millis)}</td></tr>`).join('');
  return headline('Evidence', 'Inspect revision identity, durable outcomes, and the HTTP windows behind the gate.') +
    `<div class="evidence-grid">${fulfillment(data)}${section('Revision identity', `<dl class="facts">${identity.map(([label, value]) =>
      `<dt>${label}</dt><dd>${esc(value)}</dd>`).join('')}</dl>`, { icon: '◎' })}</div>` +
    (data.traffic ? section('Traffic at 5%', `<dl class="facts"><dt>Offered</dt><dd>${format(data.traffic.offered)}</dd>
      <dt>Sent</dt><dd>${format(data.traffic.sent)}</dd><dt>Observed by Traefik</dt><dd>${format(data.traffic.observed)}</dd></dl>`) : '') +
    section('HTTP evidence windows', rows
      ? `<div class="table-scroll" tabindex="0" role="region" aria-label="HTTP evidence window table"><table><thead><tr><th scope="col">End (UTC)</th><th scope="col">Stage</th><th scope="col">Candidate</th><th scope="col">Stable</th><th scope="col">Candidate p95 (ms)</th></tr></thead><tbody>${rows}</tbody></table></div>`
      : '<p class="empty">No usable HTTP windows were recorded for this release.</p>',
    { label: 'Policy minimum: 500 requests per revision per 30-second window.', extra: '<button type="button" class="button" data-download>Download JSON <span aria-hidden="true">↓</span></button>' });
}

function filterEvents() {
  if (!release) return;
  const list = release.audit.filter((event) => (eventFilter === 'all' || event.type === eventFilter)
    && `${event.type} ${eventDetail(event)}`.toLowerCase().includes(query.toLowerCase()));
  select('event-rows').innerHTML = eventRows(list.reverse());
}

function render() {
  const page = activePage();
  select('breadcrumb-page').textContent = labels[page];
  document.querySelectorAll('[data-page]').forEach((link) => {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (page === 'releases') view.innerHTML = releaseList();
  else if (!release) view.innerHTML = '<div class="panel loading">No saved release evidence is available.</div>';
  else if (page === 'evidence') view.innerHTML = evidence(release);
  else if (page === 'audit') {
    view.innerHTML = headline('Audit log', 'Inspect the ordered decisions captured for this release.') + auditTable(release, true);
    select('query').value = query;
    select('event-filter').value = eventFilter;
    filterEvents();
  } else view.innerHTML = hero(release) + metrics(release) + `<div class="evidence-grid">${fulfillment(release)}${timeline(release)}</div>` + auditTable(release);
  updateConnection();
}

function show(id) {
  source.value = id;
  query = '';
  eventFilter = 'all';
  release = archive.find((item) => item.id === id);
  alert();
  render();
}

source.addEventListener('change', () => show(source.value));
refresh.addEventListener('click', () => {
  render();
  select('status-message').textContent = 'Saved release evidence refreshed.';
});
window.addEventListener('hashchange', render);
view.addEventListener('input', (event) => {
  if (event.target.id !== 'query') return;
  query = event.target.value;
  filterEvents();
});
view.addEventListener('change', (event) => {
  if (event.target.id !== 'event-filter') return;
  eventFilter = event.target.value;
  filterEvents();
});
view.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.release) {
    show(button.dataset.release);
    location.hash = 'overview';
  } else if (button.hasAttribute('data-copy')) {
    try {
      await navigator.clipboard.writeText(release.releaseId);
      button.textContent = 'Release ID copied ✓';
      select('status-message').textContent = 'Release ID copied.';
    } catch {
      select('dialog-title').textContent = 'Release ID';
      select('dialog-content').textContent = release.releaseId;
      dialog.showModal();
    }
  } else if (button.hasAttribute('data-download')) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(release, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `rollout-${short(release.releaseId, 8)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } else if (button.dataset.event) {
    const item = release.audit.find((entry) => String(entry.id) === button.dataset.event);
    if (!item) return;
    select('dialog-title').textContent = `Audit · ${item.type}`;
    select('dialog-content').textContent = JSON.stringify(item, null, 2);
    dialog.showModal();
  }
});

try {
  const response = await fetch('./archive.json');
  if (!response.ok) throw new Error('Could not load saved release evidence.');
  archive = await response.json();
  const group = document.createElement('optgroup');
  group.label = 'Saved releases';
  for (const item of archive) group.append(new Option(item.title, item.id));
  source.replaceChildren(group);
  if (archive.length === 0) throw new Error('No saved runs were found.');
  show(archive[0].id);
} catch (error) {
  source.disabled = true;
  refresh.disabled = true;
  render();
  alert(error.message);
}
select('main').removeAttribute('aria-busy');

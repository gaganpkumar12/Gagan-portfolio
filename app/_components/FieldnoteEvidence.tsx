"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Database, FileText, Folder, MessageSquare, Terminal, X } from "lucide-react";

const events = [
  { state: "Open", title: "Case opened", detail: "Three deliveries of one dispute resolve to a single case.", packet: "Awaiting review" },
  { state: "Queued", title: "Evidence approved", detail: "Approval queues the reviewed packet. A new refund before the first worker claim would reopen review.", packet: "Approved packet" },
  { state: "Attempt 1", title: "Worker interrupted", detail: "The processor accepted the packet. The worker crashed before saving the receipt.", packet: "Packet accepted" },
  { state: "Attempt 2", title: "Receipt recovered", detail: "After the lease expires, a second worker retries the same key and retrieves the original receipt.", packet: "Same key retried" },
  { state: "Submitted", title: "Submission confirmed", detail: "The current attempt records the receipt and closes the job. Two attempts produced one acceptance.", packet: "Receipt saved" },
];

export function DisputeReplay() {
  const [active, setActive] = useState(2);
  const event = events[active];
  return (
    <figure className="audit-replay" aria-label="Payment dispute audit replay">
      <div className="audit-heading">
        <span className="eyebrow">Submission trace</span>
        <span>Select an event</span>
      </div>
      <div className="audit-path" aria-hidden="true">
        <span><Terminal />Worker</span>
        <div>
          {event.packet}
          <span className="packet-route">{active >= 2 && <ArrowRight />}</span>
          {active >= 2 && (
            <span className="packet-route packet-return">
              {active === 2 ? <X className="audit-break" /> : <ArrowLeft />}
            </span>
          )}
          {active === 2 ? "Receipt lost" : active > 2 && "Original receipt"}
        </div>
        <span><Database />Processor</span>
      </div>
      <div className="audit-controls">
        {events.map(({ state, title }, index) => (
          <button key={title} type="button" aria-pressed={active === index}
            aria-label={`Step ${index + 1} of 5, ${state}, ${title}`} onClick={() => setActive(index)}>
            {state}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <strong>{event.title}</strong>
        <p>{event.detail}</p>
      </figcaption>
    </figure>
  );
}

const stages = [
  { label: "Dry run", status: "Selected", detail: "The preview includes the required parent records. The optional comment stays outside the selection." },
  { label: "Worker crash", status: "Rolled back", detail: "The first tentative write rolls back with the worker’s claim. The job stays queued and the records remain deleted." },
  { label: "Restart", status: "Restored", detail: "The replacement worker restores the project first, then its task and selected comment in one transaction." },
];

const records = [
  { name: "Field trial", type: "Project", icon: Folder, depth: 0 },
  { name: "Photograph inventory", type: "Task", icon: FileText, depth: 1 },
  { name: "Bring camera", type: "Comment", icon: MessageSquare, depth: 2 },
  { name: "Optional note", type: "Comment", icon: MessageSquare, depth: 2, skipped: true },
];

export function RestoreTree({ preview = false }: { preview?: boolean }) {
  const [active, setActive] = useState(preview ? 2 : 0);
  return (
    <figure className="restore-tree">
      <figcaption className="eyebrow">Tenant A · Restore selection</figcaption>
      {!preview && (
        <div className="restore-controls">
          {stages.map(({ label }, index) => (
            <button key={label} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>{label}</button>
          ))}
        </div>
      )}
      <ul role="list" aria-live={preview ? "off" : "polite"}>
        {records.map(({ name, type, icon: Icon, depth, skipped }) => (
          <li key={name} style={{ paddingLeft: `${depth * 5}%` }}>
            <Icon size={17} aria-label={type} role="img" />
            <span>{name}</span>
            <strong className={skipped ? "restore-skipped" : undefined}>
              {!skipped && active === 2 && <Check size={15} aria-hidden="true" />}
              {skipped ? "Skipped" : stages[active].status}
            </strong>
          </li>
        ))}
      </ul>
      {!preview && <p aria-live="polite">{stages[active].detail}</p>}
    </figure>
  );
}

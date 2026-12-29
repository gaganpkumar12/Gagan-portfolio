# Payment Dispute Operations

A dispute worker crashed after the processor accepted its response. Its replacement recovered the original receipt.

**Stack** · Java 21 · Spring Boot · PostgreSQL · Testcontainers

## The problem

A customer says an order never arrived. The merchant’s dispute specialist needs the order, payment, delivery record and latest refund status. A refund can arrive mid-review, and a lost connection can leave the specialist unsure whether the response went through.

## What I built

I built a Spring Boot service that records incoming events, assembles evidence by payment and lists disputes by deadline. PostgreSQL records the event and updates the case in one transaction. Repeated deliveries of the same envelope are safe to replay. Each fact has a revision, so a late refund update cannot replace a newer one. I used Testcontainers to exercise the database integration.

## The design decision

Approval records a version of the packet. The service compares the evidence the operator saw with the current facts under a lock scoped to that payment. In the demo, a settled refund at revision 2 arrived before a pending refund at revision 1. Approval of the earlier view returned HTTP 409. The operator refreshed the evidence and approved a packet containing the settled refund. Every submission attempt used that same packet.

### A refund arrives after approval

I added a view of the approval history, changed revisions, current facts and receipt. A worker’s first committed claim determines how the service responds to a change.

- **Before the claim** a new refund reopened a three-fact packet. Only the replacement approval with four facts reached the simulated processor. Its HTTP 409 response stopped automatic retries. An operator can inspect the parked job. Authenticated resolution remains future work.
- **After acceptance** a changed refund triggered a follow-up in the audit. A replacement worker reused the original packet and key, recovering the receipt with two attempts and one acceptance.

### Annotated audit replay

1. **OPEN** — Case opened. Three deliveries of one dispute resolve to a single case.
2. **QUEUED** — Evidence approved. Approval saves the reviewed packet and queues it for submission.
3. **ATTEMPT** — Worker interrupted. The processor has accepted the packet. The worker exits before saving the receipt.
4. **ATTEMPT** — Receipt recovered. The lease expires. A replacement worker retries the key and gets the original receipt.
5. **SUBMITTED** — Submission confirmed. The current attempt records the receipt and closes the job.

## Failure and recovery

The worker records an attempt and takes a ten-second job lease before calling the simulated processor. The processor commits the receipt in its own transaction, keyed by dispute ID. I stopped the first worker immediately after acceptance. The processor held a receipt while the local case still read QUEUED.

When the lease expired, a second worker sent the same packet with the same key. The processor found the original receipt before checking the deadline. This allows a late retry to recover an on-time acceptance. Only the current attempt can complete the job, so a delayed worker cannot overwrite the outcome.

## Measured result

Three deliveries of one dispute produced one case. The audit recorded OPEN → QUEUED → ATTEMPT → ATTEMPT → SUBMITTED. The demo checked the submitted receipt against the simulator’s ledger and compared the accepted evidence with the approved packet. Two attempts produced one accepted submission.

## Limits

The processor and API share a local server and database. The result depends on a processor that durably associates a key and packet with a receipt. A real integration would need that contract, authenticated events and reviewers, and restricted access to evidence. This demo measures recovery correctness for the injected crash.

## What I’d measure in a pilot

I’d track the share of responses with a processor receipt dated before the deadline, then review late cases for stale evidence or failed submissions.

# Single-Tenant Backup and Restore

I restored a deleted project, task and comment while a second tenant kept editing a project with the same ID.

**Stack** · Spring Boot · PostgreSQL · Rust

## The problem

An agency deletes a project along with its tasks and comments. Rolling the shared database back to yesterday would erase work across every account. Even a lookup by project ID can reach the wrong customer if two accounts use the same ID.

## What I built

I built a Spring Boot restore service and a Rust CLI that exports snapshots and validates them offline. The API resolves the caller’s tenant and stages the snapshot under that tenant and job. It validates unique IDs and the project, task and comment hierarchy before offering a dry-run diff. The operator sees proposed values, live values and conflicts, then selects records for recovery.

## The design decision

A dry run records the revision it inspected. Apply checks that revision again. A record edited after preview can therefore show a version conflict at execution time. Tenant and record ID together identify each row and its parent. The worker locks the target tenant and restores selected parents before children. A selection missing a required ancestor is rejected.

The selected hierarchy was Field trial → Photograph inventory → Bring camera. The sibling comment Optional note stayed deleted.

## When the project changes after preview

I added a strict restore option and kept best effort as the default. Operators can compare the backup, the original preview and the current values. I edited a project between preview and apply and checked both policies.

| Record | Best effort | Strict |
| --- | --- | --- |
| Project | Preserved the edit | Preserved the edit |
| Task | Restored | Blocked by project |
| Comment | Restored | Blocked by project |

Strict mode also identified the changed project when the task between the project and the comment was outside the selection. Trying to change the mode while replaying a job returned a conflict.

## Failure and recovery

I killed the worker after its first tentative restore, inside the database transaction. The queue claim, restored rows and outcomes share that transaction. PostgreSQL rolled them back together. The demo checked that the project was still absent and the job still queued. After restart, the next worker picked up the saved selection.

A second dry run tested a different race. After restoring the project, I edited it and applied the older plan. The revision check returned VERSION_CONFLICT and preserved the edit.

## Measured result

The restarted worker restored three selected records, left the optional comment deleted and preserved a separately renamed project. During the local PostgreSQL recovery run, tenant B completed 60 writes to its own project with the same ID. The demo compared B’s entire final snapshot, including revisions, with the expected state after its acknowledged writes. It found zero unexpected changes.

## Limits

The demo targets snapshots of up to 10,000 records and applies one selected batch per transaction. Writes for the target tenant serialize while that transaction runs. The 60 writes describe one concurrent run and do not establish a throughput rate. The CLI assumes a trusted operator backup. Managed identity, backup authenticity and protected external storage are production requirements.

## What I’d measure in a pilot

I’d time each request from the first support ticket to customer confirmation and audit every change outside the selected records.

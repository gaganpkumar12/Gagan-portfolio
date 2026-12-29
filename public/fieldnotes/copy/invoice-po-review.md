# Purchase Order and Invoice Review

An invoice billed eight units. The receipt showed three. I built a review screen that takes the operator from that discrepancy to the exact line on the scan.

**Stack** · Python · PostgreSQL · Tesseract · TF-IDF · Pydantic · Flask

## The problem

A supplier bills eight units at $10 each. The warehouse recorded only three. An accounts payable reviewer needs to investigate the $50 difference before approving the invoice. A split shipment could explain the gap.

## What I built

I built a local Flask workbench with a PostgreSQL job queue. Each PDF page is rasterized before Tesseract reads it. A local TF-IDF nearest-neighbor classifier maps header phrases to field roles. Pydantic validates the extracted fields alongside page numbers, quoted text, confidence and bounding boxes. The review screen links a finding back to its source on the page.

## The design decision

I kept interpretation and reconciliation separate. The classifier can leave an ambiguous header unassigned. Deterministic rules check supplier and invoice number for duplicates, compare billed quantities with orders and receipts, and check unit prices and totals in integer minor units. For INV-7003, the highlighted BOLT42 line shows eight units at $10 each. The receipt records three units. The arithmetic is correct, but the receipt quantity still triggers review.

![Original review screen for INV-7003 showing 8 units billed against 3 received.](https://gaganpkumar.me/fieldnotes/assets/partial-delivery.png)

## A warehouse correction during review

Two independent browser sessions opened INV-7001 with four units billed against ten received. The warehouse corrected the receipt to zero. Both approval attempts returned HTTP 409. Reviewers kept their draft notes and could follow the revised finding back to the source page.

![Corrected review with four units billed and none received.](https://gaganpkumar.me/fieldnotes/assets/stale-review.png)

A correction from ten to zero and back to ten still requires a fresh review. Identical retries and changes to unrelated lines leave the form usable. Order and receipt changes serialize with the decision. A concurrent first receipt invalidated an older form, and two fresh reviewers racing to decide produced one final decision.

## Failure and recovery

The obscured total in INV-7004 stayed empty and raised a missing-field finding. The reviewer can inspect the scan and record a decision with a name, time and reason. Even a matched invoice needs human approval.

For a worker interruption, the service stores the original PDF before extraction. A six-minute lease lets another worker reclaim the document. The attempt number guards the final database write, so a stale worker cannot publish results. Extraction errors are retried with delay and surface as failed cases after three failed attempts.

## Measured result

I evaluated eight synthetic invoices across two layouts, including a two-page invoice. All six scored fields matched on 8/8 documents each: supplier, invoice number, purchase order, currency, total in minor units and the ordered line-item list. A correct abstention matched the obscured total’s null label. A line-item match required every SKU, quantity and unit price in order.

Across the eight documents, the rules caught all seven labeled findings with zero missed and zero extra. Six invoices went to review. The other two were clean controls. The evaluation counts findings by document and rule, so one invoice can contribute multiple findings.

## Limits

The corpus contains English headers, whole-unit merchandise and two-decimal currencies. Eight synthetic invoices across two layouts do not establish accuracy on other suppliers’ scans. Taxes, discounts and receipts allocated across several invoices would need further modeling and evaluation. The workbench records decisions. Payment execution is outside its scope.

[Reference evaluation report](https://gaganpkumar.me/fieldnotes/assets/reference-report.json)

## What I’d measure in a pilot

I’d compare review time per invoice with the manual process, count confirmed discrepancies and sample cleared invoices for missed issues. I’d also track false alarms.

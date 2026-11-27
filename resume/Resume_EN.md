# Yiyu Zhu

Remote Software Developer | API Integrations, Automation and QA

[Email](mailto:zhuyy8612@gmail.com) · [GitHub portfolio](https://github.com/zhuyy86/leadreview/blob/main/PROFILE.md) · Haikou, China (UTC+8) · 20 hours/week · Available now

I build and test small software modules for data imports, API handoffs and background jobs. I work from written briefs and deliver code, reproducible checks and handover notes.

## Experience

**China Telecom | Innovation Product Operations Center** · Jun 2026–Present

- Support AI and IoT application delivery. Reproduce issues across device input, platform configuration, recognition output and event delivery, then retest under controlled conditions.
- Document expected and actual behavior, reproduction steps and retest results so technical and operations teams can act on findings.

## Selected Portfolio Projects

**Intake QA | Form-to-CRM integration tests** · [Source and verification](https://github.com/zhuyy86/leadreview/tree/main/intake-qa)
- Built a responsive form and a Node.js intake API using Ajv to validate requests and CRM receipts.
- Passed 11 local Playwright checks across API tests, desktop Chromium and a mobile viewport. Simulated a CRM write followed by lost confirmation and verified that retrying recovered the same record.

**RunLedger | Webhook delivery and recovery** · [Source and tests](https://github.com/zhuyy86/leadreview/tree/main/runledger)
- Built a Node.js/SQLite delivery queue with worker leases, retries and an operator console for inspecting and replaying failed callbacks.
- A local run submitted 200 requests, including 100 repeats. It produced 100 deliveries and 100 receiver records. Separate tests reproduced worker shutdown and recovery after a receiver outage.

**OrderCheck | Data import validation** · [Source and tests](https://github.com/zhuyy86/ordercheck)
- Validates CSV/XLSX order data, isolates conflicting records and generates a seven-sheet Excel audit report with source-row references. The repository documents 78 tests and upstream attribution.

## Skills and Education

**Skills** · JavaScript, Node.js, Python, SQL/SQLite, HTTP/JSON APIs, Playwright, JSON Schema, pandas, Excel reporting, Git

**Education** · City University of Hong Kong, MSc Electronic Information Engineering (2026) · Sun Yat-sen University, BEng Aerospace Engineering (2025)

**Languages** · Native Mandarin · English CET-6 505 · English-medium postgraduate study

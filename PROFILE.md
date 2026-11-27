# Yiyu Zhu · 朱奕宇

**Remote software development · API integrations · automation and QA**

I build and test data imports, API handoffs and background jobs. I’m based in Haikou, China (UTC+8), available now for up to 20 hours per week, and prefer written briefs and updates. I deliver code, repeatable checks and handover notes.

[English résumé](resume/Resume_EN.md) · [中文简历](resume/Resume_ZH.md) · [PDF (EN)](resume/Resume_EN.pdf) · [PDF（中文）](resume/Resume_ZH.pdf) · [Word (EN)](resume/Resume_EN.docx) · [Word（中文）](resume/Resume_ZH.docx) · [Email](mailto:zhuyy8612@gmail.com)

## Intake QA · Form to CRM

A local Node.js sample accepts a lead from a responsive form and validates both the input and the simulated CRM receipt with Ajv. Playwright verified 11 invocations across API checks, desktop Chromium and a mobile viewport. When the mock CRM saves a record but the first confirmation is lost, the retry returns the same receipt and creates no second record.

[Run the sample and inspect the results](intake-qa)

## Featured project · RunLedger

**An AI job finishes while its callback receiver is down. What happens to the result?**

RunLedger persists the event and the delivery in one SQLite transaction. Workers record a lease and attempt before making the signed HTTP request. The console exposes each failure and retry. An operator can replay a dead letter after recovery and compare both generations under the same delivery ID.

[![RunLedger console and attempt timeline](runledger/docs/dashboard.png)](runledger)

| Reproducible case | Observed result |
| --- | --- |
| 200 local submissions, including 100 repeats | 100 delivery IDs, 100 successful deliveries and 100 receiver records |
| Two worker processes compete for one task | One claim. After the winning process is killed, a fresh connection reclaims the same ID under a new token. |
| Receiver commits while the sender misses the acknowledgment | Two HTTP deliveries produce one inbox write. |
| A 503 response exhausts the retry budget | Replay succeeds after recovery and keeps the previous attempts visible. |

The console searches the complete ledger with cursor pagination. Read-transaction metrics expose due work, queue age, scheduled tasks, expired leases and historical attempt outcomes. The same operator surface performs exact retained-history queries across authenticated archives and reports cache outcomes plus a bounded rolling latency histogram with configurable p95 warning and critical thresholds. **103 RunLedger scenarios** exercise these boundaries, HTTP delivery behavior, indexed cross-file queries, cache and latency observability, archive integrity, artifact authentication, rollback-safe compaction, database repacking and signed activation.

WAL-aware online backups pin a committed read snapshot while writers continue. Restore creates a fresh database and preserves leases, idempotency, replay history and inbox receipts. A read-only archive copies eligible completed history with all attempt generations, inbox and replay-operation receipts into an integrity-checked standalone SQLite file. HMAC-SHA256 manifests bind either artifact to its filename, type, size, checksum and inspected row/metric contract. A long-lived service merges the active ledger with up to 20 signed archives through unique-index branches. Its bounded LRU coalesces concurrent verification and reuses it only within TTL while rechecking archive, manifest and key identities before and after each query. A transactional checkpoint accepts an archive only after every preserved row matches the source. Payload compaction reauthenticates that artifact before replacing larger completed payloads with an archive marker. Repack emits a file-synced compact candidate. Signed activation compares schema-and-row digests, retains the predecessor and atomically replaces the stopped database before revalidating it.

In one local 20,000-row active / 10,000-row archive fixture with four signed archive copies, 1,000 prepared probes measured 0.007 ms active-ledger and 0.006 ms archive p50. A four-archive lookup measured 97.99 ms with cold HMAC/SHA/integrity verification and 29.63 ms with identity-checked warm entries, a 3.3x difference in that run. These measurements describe one local Linux/Node.js 24 execution.

Dispatch pause/resume persists across restart and backup. Atomic replay checks every selected generation, records an idempotent operation receipt, and exposes an audit view. Two operator processes sharing a key produce one action; the browser recovers the original operation after a lost response and tab reload.

[Source, run instructions and design notes](runledger)

## Selected engineering work

| Project | Design and verification |
| --- | --- |
| [OrderCheck](https://github.com/zhuyy86/ordercheck) | Preserves decimal money values and isolates entire groups of conflicting records. One processing core powers the CLI and Streamlit review screen. 78 tests and a seven-sheet audit workbook. CLI reports publish complete staged files exclusively, with failure/retry and competing-writer coverage. KPI JSON replaces the final file only after a complete staged write and sync. |
| [LeadReview](README.md#lead-intake--decision-workflow) | Separates model extraction from deterministic scoring and human approval. The workflow records why a lead was scored and distinguishes a proposed action from the action eligible to execute. |
| [API Contract Lab](tools/API_CONTRACT_LAB.md) | Reproduces malformed JSON, incomplete server-sent event streams, and timeouts against a local HTTP fixture. The test runner records which part of the response contract failed. |
| [PriceWatch](https://github.com/zhuyy86/pricewatch) | Commits snapshots and recoverable export intents together. Incremental CSV is checksum-verified and streamed into atomic staging one saved chunk at a time; HTML and alert JSON retain durable receipts. Queue health reports persistent age, attempts, errors and publication time. 78 tests cover process exits, competing exporters, migration, health probes, HTTP/CLI collection and alerts. |

A [local export-recovery workload](https://github.com/zhuyy86/pricewatch/blob/main/docs/recovery-workload.json) rebuilt 10,000 CSV rows from 500 snapshots and completed 1,500 saved artifact publications after an interrupted receipt. CSV intent payload bytes equal the final file size in this fixture. The report records its environment and timings.

## Professional experience

**China Telecom · Innovation Product Operations Center**

Reproduce integration issues across input, platform configuration, inference output and event delivery. Turn observations into actionable configuration checks, failure reproductions and retest records.

## 中文简介

主打作品 RunLedger 把 AI 完成事件的入队、重试、死信与人工重放连成一个可操作的控制台。一次本地并发验证提交 200 次请求，其中 100 次重复，最终 100 条不同事件全部投递。独立进程故障测试复现了 worker 终止后的租约接管，HTTP 测试验证了回执丢失后接收端只落库一次。项目源码、复现命令和测试均在仓库中。

接受远程开发和系统集成合作，每周可投入约 20 小时。中英文简历与联系邮箱见页首。

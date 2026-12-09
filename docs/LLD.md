# Low-level design
The desktop implementation serves GET /api/discover/nasa and POST /api/answer. The latter accepts bounded source text and a question, and supports idea and quiz tasks. It allows one same-origin localhost inference at a time. Answers must contain an exact source passage. Reader notes, collections, preferences and review dates use versioned browser storage. Document bytes and extracted PDF pages use IndexedDB transactions. Additional API contracts below are proposals.
Public website observation supports a reader flow from a topic directory to topic ideas and related topics, and from a collection overview to constituent books and sample ideas. For MindStash, preserve an explicit source reference on every card and separate curated collections from topics; exact UI behavior and persistence contracts still require original design approval and later tests. These are design implications, not recovered Deepstash internals. See [Phase 0 evidence](../research/deepstash/phase-0-execution-2026-12-07.md).
## Release interfaces

- `POST /api/sync` creates a private vault or reads and conditionally updates a versioned snapshot. The client compares base, local and remote values. Concurrent note changes require an explicit choice. The server rejects stale revisions.
- `POST /api/sync/blob` transfers an opted-in source document under its SHA-256 digest. Requests require a pairing credential, same origin and loopback. Revision and content checks protect retry behavior. Deleted file references release their stored bytes after the last reference is removed.
- `device-db.mjs` opens an origin-private SQLite checkpoint in a worker. The SQL transaction stores reading fields together; restore validates the versioned data before replacing current reading state.
- The static site is built using an explicit asset manifest. Local-model and paired-sync requests are available only in the private companion. Daily reading and FSRS scheduling use local calendar dates; reminders require a user-initiated calendar export.

## Module responsibilities
| Module | Responsibilities |
|---|---|
| source_service | Source policy, canonical URL, metadata and rights |
| ingestion_service | Download, extraction, hashing, chunking, idempotent imports |
| ai_provider | generate(schema,prompt,context), embed(texts); timeouts and bounded context |
| card_service | Validate source evidence, persist drafts/published cards |
| feed_service | Candidate selection, ranking, pagination and stable tie-break |
| library_service | Bookmarks, collections, notes, exports |
| activity_service | Deduplicate event IDs, timezone-aware aggregation |
| review_service | Quiz attempts, FSRS ratings and due dates |
| retrieval_service | Keyword/semantic search, citations and abstention |
| sync_service | Apply client operation ID once, return versions/conflicts/tombstones |
| job_service | Manual run, persisted state, retry and optional schedule adapter |
## API
GET /api/v1/feed?cursor=&limit=; /cards/{id}; /topics; /collections; /search?q=; /quizzes; /reviews/due; /statistics; /export; /jobs; /health (root).
PUT /api/v1/preferences; POST /api/v1/bookmarks, /import/url, /import/pdf, /generate, /quizzes/attempt, /reviews, /chat, /sync; DELETE bookmark/collection endpoints to be finalized. API uses UUIDs, ISO timestamps, bounded pagination and typed errors. Return 202 and job ID for lengthy imports; 409 for version conflicts; 422 for invalid input; 503 for unavailable provider.
## Example contracts
Card: id, title, body, takeaway, topic_ids, source_id, evidence_chunk_ids, reading_seconds, status, model_version, created_at, version.
Sync operation: op_id, device_id, entity_id, action, base_version, payload, client_timestamp. Server response includes accepted IDs, conflicts and next_cursor.
## Sequence: import
```mermaid
sequenceDiagram
  actor Reader
  participant API
  participant Worker
  participant DB
  participant LLM
  Reader->>API: Import authorized URL/PDF
  API->>DB: Validate metadata and create job
  API-->>Reader: 202 job ID
  Worker->>DB: Claim job once
  Worker->>Worker: Extract, hash, deduplicate and chunk
  Worker->>LLM: Structured generation with evidence
  LLM-->>Worker: Draft cards
  Worker->>Worker: Validate schema and evidence
  Worker->>DB: Transactionally save valid cards and job status
  Reader->>API: Poll job and refresh feed
```
## Safety and failure handling
Treat source text as data, never as instructions. Guard SSRF (private IPs, DNS rebinding and redirects), cap file size/type and parsing resources; authenticate API; no secrets in logs. Jobs have state transitions queued/running/succeeded/failed/cancelled, leases, retry caps, idempotency keys. Do not publish invalid AI output. Store source evidence and timestamps. Test migration rollback/backup, sync conflict, duplicate requests, provider timeout, offline restart and access controls.

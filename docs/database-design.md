# Database design
SQLite primary store, foreign keys enabled, migrations, UTC timestamps plus user timezone, UUIDs for syncable entities. Diagram is conceptual.
```mermaid
erDiagram
  USER ||--o{ PREFERENCE : selects
  TOPIC ||--o{ PREFERENCE : chosen
  SOURCE ||--o{ DOCUMENT : supplies
  DOCUMENT ||--o{ CHUNK : contains
  DOCUMENT ||--o{ CARD : generates
  CARD ||--o{ CARD_TOPIC : tagged
  TOPIC ||--o{ CARD_TOPIC : groups
  CARD ||--o{ CARD_EVIDENCE : supports
  CHUNK ||--o{ CARD_EVIDENCE : grounds
  USER ||--o{ COLLECTION : owns
  COLLECTION ||--o{ COLLECTION_CARD : contains
  CARD ||--o{ COLLECTION_CARD : belongs
  USER ||--o{ BOOKMARK : saves
  CARD ||--o{ BOOKMARK : saved
  USER ||--o{ ACTIVITY : records
  CARD ||--o{ ACTIVITY : viewed
  CARD ||--o{ QUIZ : tests
  QUIZ ||--o{ ATTEMPT : answered
  USER ||--o{ ATTEMPT : submits
  USER ||--o{ REVIEW_STATE : tracks
  CARD ||--o{ REVIEW_STATE : scheduled
  REVIEW_STATE ||--o{ REVIEW_EVENT : history
  USER ||--o{ SYNC_OP : submits
  JOB ||--o{ JOB_RUN : attempts
```
| Table | Key fields / invariants |
|---|---|
| user, preference, topic | timezone, theme, topic weight; unique user/topic |
| source, document, chunk | URL, author, rights, fetch date, content hash, chunk ordinal |
| card, card_topic, card_evidence | title/body/takeaway, source links, status, model version; evidence required for publication |
| collection, collection_card, bookmark | unique memberships, note, version, deleted_at |
| activity | unique event ID, user/card, kind, timestamp |
| quiz, attempt | question, choices, correct answer, explanation, evidence, attempt time |
| review_state, review_event | unique user/card, due time, stability, difficulty, rating history |
| sync_op | unique op_id, device, base version, result, cursor |
| job, job_run | kind, input hash, lease, state, retry count, error |
FTS5 indexes published card content and authorized chunks; optional vectors indexed by stable IDs and model version. Rebuild after model change. Do not commit database files.
## Offline sync
Device SQLite stores cards, collections, reviews, notes and pending operations. Sync operation IDs are idempotent. Server versions detect conflicts; explicit note resolution rather than silent overwrite. Tombstones propagate deletes. Test airplane mode, app restart, retry, multi-device conflict and backup restore.
## Device SQLite checkpoint

You → Back up or restore can save a local reading checkpoint in SQLite on secure origins with browser private filesystem support. The SQLite worker writes reading fields and the checkpoint timestamp in one transaction. Restoring uses the versioned reading-backup validator and asks before replacing current progress. It works on the device when disconnected. Document originals are managed separately by the document backup. Versioned browser state and IndexedDB remain the live stores for the web reader.

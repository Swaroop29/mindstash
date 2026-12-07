# MindStash project plan
Status: original consolidated proposal, documentation only. Owner: Swaroop29. See [documentation hub](README.md) for detailed specifications. The [operations decision](operations.md) supersedes the earlier scheduling proposal: manual-first; no scheduler or notifications activated without owner approval.
## Vision
A self-hosted personal microlearning app inspired by Deepstash, independently implemented with original design and authorized sources. No mandatory monthly subscription. Android, iOS and web are targets; prioritize Android/web initially on Windows with limited memory.
## Requirements and acceptance
| ID | Feature | Acceptance |
|---|---|---|
| F01 | Personalised knowledge feed | Ranked cards reflect selected topics and activity; pagination works |
| F02 | Swipeable idea cards | Swipe and accessible buttons navigate without losing reading position |
| F03 | Topic selection | Preferences persist and affect feed |
| F04 | Bookmarks and collections | Create, edit, remove and organize saved cards |
| F05 | Search | Keyword search and later semantic retrieval return relevant sources |
| F06 | Dark mode | Light, dark and system themes work with accessible contrast |
| F07 | Reading streaks and statistics | Local-date streaks and deduplicated reading events |
| F08 | Offline reading | Downloaded cards, notes and reviews survive airplane mode and restart |
| F09 | Automatic article discovery | Scheduled permitted RSS sources; retries and duplicate protection |
| F10 | Article and book summarisation | Structured, grounded cards from authorized text |
| F11 | Personalised recommendations | Explainable ranking, feedback and topic diversity |
| F12 | Daily knowledge generation | Configurable daily jobs and manual run, validated cards only |
| F13 | Text-to-speech | Play, pause, stop; handle unavailable voices |
| F14 | AI-generated quizzes | Source-backed questions, correct answers and explanations |
| F15 | Spaced repetition | Due queue and persisted FSRS review history |
| F16 | Chat with knowledge library | Retrieval, cited answers and abstention when evidence insufficient |
| F17 | Import PDFs and articles | Safe uploads and URLs; extraction progress and errors |
| F18 | Daily learning notifications | Opt-in local reminders, timezone and quiet controls |
| F19 | Automatic topic discovery | Suggested clusters/tags, user can accept or dismiss |
| F20 | Export knowledge and notes | Markdown, JSON, CSV; optional Anki export |
## Architecture
Modular monolith: Expo/React Native mobile, React/TypeScript web (evaluate Expo web reuse), FastAPI, SQLAlchemy, SQLite/FTS5, optional FAISS and small sentence-transformer embeddings, Ollama provider abstraction, RSS/feedparser, Trafilatura, PDF extraction (review PyMuPDF licensing before adoption), optional APScheduler single worker (not approved), Expo Speech and Notifications. Pytest, Playwright, Maestro, GitHub Actions. No Kubernetes, Redis or Kafka initially.
Pipeline: authorized source discovery -> extract -> normalize -> deduplicate -> chunk -> generate structured cards -> validate provenance -> index -> rank -> feed. Preserve source URL, author, date, rights, evidence pointers and model version. Chat retrieves passages and cites them. Default ranking proposal: topic 35%, similarity 25%, history 20%, freshness 15%, exploration 5%; normalize and evaluate.
## Data model
Users/preferences, sources, documents, chunks, cards, topics and card-topic join, collections and collection-card join, bookmarks/notes, activity events, quizzes/options/attempts, review state/events, jobs/runs, sync operations, tombstones. UUIDs, timestamps, foreign keys, unique dedup hashes, versioned migrations. Keep vector index rebuildable; SQLite is source of truth.
## API proposal
GET /api/v1/feed, /cards/{id}, /topics, /collections, /search, /quizzes, /reviews/due, /statistics, /export, /jobs; PUT /api/v1/preferences; POST /api/v1/bookmarks, /import/url, /import/pdf, /generate, /quizzes/attempt, /reviews, /chat, /sync; GET /health. Define typed request/response, pagination, authentication and error contracts before implementation.
## Roadmap (rough eight-week planning horizon, not commitment)
P0 authorized REA research, design and acceptance specs. P1 sample cards/core UI, local database and tests. P2 source ingestion, import and job logs. P3 structured AI summarisation, daily cards and audio. P4 recommendations and topic discovery. P5 quizzes, FSRS, RAG and reminders. P6 offline sync and export. P7 security, accessibility, performance, backup/restore and release.
## Operations
Historical, unapproved optional local schedules: discover 06:00, process 06:15, generate 06:30 (dependency-driven, not overlapping), notify 08:00, backup 23:00; topic discovery weekly, quizzes/validation after generation, ranking on demand. Persist run status, retry limits, idempotency keys and manual triggers. Laptop must be on; catch up after downtime. One worker, small quantized model, benchmark actual RAM and latency. Cloud AI opt-in only. Physical phone rather than emulator. Cost target zero mandatory subscriptions, excluding electricity, connectivity, hardware and distribution.
## Targets
10–20 new cards/day, 1,000 offline cards, source attribution for every generated card, <5% duplicates, cached feed <1s on target device. Targets not yet measured.
## Security and testing
Treat imported text as untrusted data, not instructions. SSRF protection and URL validation; restrict redirects/private IPs; upload type/size limits and sandbox parsing; no secrets in Git; authenticated local network access, TLS for remote access, backups and restore tests. Offline sync uses operation IDs, versions, tombstones and explicit conflicts for notes. Test unit, integration, mobile gestures, web E2E, offline restart/reconnect, accessibility, prompt injection, citation faithfulness, malformed imports, job retries and restore. Release requires evidence, no fabricated test results.

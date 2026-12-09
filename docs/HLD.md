# High-level design
## Shipped Android and web architecture

A static HTTPS app serves original lessons and an offline reader on desktop and Android. The browser keeps live reading state in local storage and imported document bytes in IndexedDB. A worker writes manual SQLite reading checkpoints to the origin-private filesystem. The service worker caches the public shell and its dependencies.

The separate Node companion serves the same app and adds on-demand NASA discovery, local Ollama generation and paired SQLite sync. A private sync vault can carry notes, books, reviews, collections and opt-in imported files. Pairing and inference require a same-origin loopback connection. The public website contains no user-specific backend. The diagrams below preserve the original architecture proposal.

## System context
```mermaid
flowchart TD
  RSS[Permitted RSS and articles] --> Ingest[Content ingestion]
  PDF[Authorized PDFs and books] --> Ingest
  User[Manual URLs and files] --> Ingest
  Ingest --> AI[Local AI processing]
  AI --> DB[(SQLite)]
  AI --> Index[(Optional vector index)]
  DB <--> API[FastAPI modular monolith]
  Index <--> API
  API <--> Mobile[Expo mobile app]
  API <--> Web[React web app]
  Mobile <--> Cache[(Device SQLite)]
  API --> Jobs[Manual jobs / optional scheduler]
  Jobs --> Ingest
```
## Stack
| Component | Candidate |
|---|---|
| Mobile | React Native, Expo Router, Reanimated and Gesture Handler |
| Web | React/TypeScript; evaluate Expo web reuse before separate app |
| API | Python FastAPI, Pydantic, SQLAlchemy, migrations |
| Persistence | SQLite/FTS5 and Expo SQLite |
| AI | Ollama, interchangeable provider, 1–3B quantized model benchmark |
| Search | FTS5 baseline; Sentence Transformers and FAISS only if justified |
| Ingestion | Feedparser, Trafilatura, PDF parser after license review |
| Audio and notification | Expo Speech and Expo Notifications |
| Jobs | Manual worker first; APScheduler optional after approval |
| Test | Pytest, Playwright, Maestro, real-device checks |
| CI | GitHub Actions proposed; no workflows active |
## Boundaries
Feed, preferences, library, activity, import, generation, search, retrieval, quizzes, review, exports, sync and jobs are modules within one backend process. AI worker should run serially with limited context; server and model bound to trusted network or authenticated TLS connection. Device caches cards and queues local changes; private data excluded from public source repository.
## Content flow
```mermaid
flowchart LR
  Discover --> Validate --> Extract --> Dedup --> Chunk --> Generate --> Check[Schema and source validation] --> Publish --> Rank --> Feed
  Check -->|Rejected| Quarantine
```
No Kubernetes, Redis, Kafka or separate microservices initially. Use deterministic baseline before introducing heavy AI systems. See LLD, database, operations and recommendation docs.

## Phase 0 evidence boundary

Public Deepstash pages expose topic, source and collection relationships, including a preview-to-app reading path. This supports keeping topic, source, collection and card concepts distinct in MindStash's proposed model; it does not reveal Deepstash's storage or server design. The candidate architecture above remains an independent MindStash proposal. Local REA/JADX readiness and browser prototype checks are recorded in [Phase 0 evidence](../research/deepstash/phase-0-execution-2026-12-07.md). No Deepstash application artifact was analyzed.

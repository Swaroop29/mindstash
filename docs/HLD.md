# High-level design
Status: proposed. A modular monolith reduces memory and operations overhead. SQLite is authoritative; optional vector index is derived/rebuildable. The inspected Windows 11 host has 16 GB physical RAM and a 10-core Intel i5-13450HX; initial Ollama measurements are recorded in the startup and costs document. A physical Android phone has been used for original prototype visual checks, not application performance testing.
## Current desktop implementation

A Node server serves a static browser client. The browser owns reading state in localStorage and private documents in IndexedDB. A service worker caches the reader on localhost. Two server routes provide manual NASA RSS discovery and loopback-only Ollama inference. The SQLite and native-client architecture below describes the broader roadmap.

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

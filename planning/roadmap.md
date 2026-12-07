# Implementation roadmap
Eight-week planning illustration, not a commitment. Phases may overlap; no work claimed complete unless verified.
```mermaid
gantt
 title Illustrative development sequence
 dateFormat YYYY-MM-DD
 axisFormat %d %b
 section Research
 P0 Research and design :p0, 2027-01-01, 7d
 section Foundation
 P1 Core app :p1, 2027-01-01, 14d
 P2 Content engine :p2, 2027-01-08, 14d
 P3 AI generation :p3, 2027-01-15, 14d
 section Learning
 P4 Personalisation :p4, 2027-01-22, 14d
 P5 Learning tools :p5, 2027-01-29, 14d
 P6 Offline and export :p6, 2027-02-05, 14d
 P7 Testing and release :p7, 2027-02-12, 14d
```
Dates are illustrative placeholders solely to render the Gantt, not scheduled dates.
| Phase | Deliverables | Exit gate |
|---|---|---|
| P0 | REA research scope, independent UI prototype, skills, hardware baseline | owner approves design and scope |
| P1 | 50 sample cards, feed, swipe, topics, collections, search, themes, statistics | physical-phone core UI and tests |
| P2 | RSS/URL/PDF ingestion, dedup and job status | authorized fixtures, failure tests |
| P3 | Ollama cards, daily manual batch, audio | grounded outputs, resource benchmark |
| P4 | Ranking, feedback, topic discovery | relevance and diversity tests |
| P5 | Quiz, FSRS, RAG chat, opt-in notification design | evidence citations and review tests |
| P6 | Offline SQLite, sync, export | airplane/reconnect/conflict tests |
| P7 | Security, accessibility, performance, backups, release | acceptance evidence for all features |
Proposed repository after implementation: apps/mobile, apps/web (only if necessary), backend/app/api, core, models, repositories, services, workers, ai/providers, ai/prompts, ai/retrieval; backend/tests, migrations; scripts, data (ignored), .github/workflows. Current repository is documentation only.

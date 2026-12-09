# Implementation roadmap
## Android and web release · 9 December 2026

[Open the public reader](https://swaroop29.github.io/mindstash/). The public release runs independently of the laptop. The local Node companion supplies private model inference and paired synchronization.

| Gate | Verified outcome |
|---|---|
| P0 · Research and design | Owner approved the design and public-research scope. REA passed its benign diagnostic. APK analysis was deferred by the owner. |
| P1 · Core | 50 original standalone lessons, three book guides, topic shelves, theme persistence, saves, collections, search and reading statistics. Tested on the OnePlus and in Edge. |
| P2 · Content | PDF, text, pasted articles, browser-readable HTTPS URLs, RSS and Atom. Tested malformed sources, retry, byte-level duplicate detection, import history and source attribution. |
| P3 · Generation | Local Ollama produced ten ideas with exact supporting text in a 77-second manual batch. Longer-fixture generation, abstention and memory measurements are in the hardware record. Short reads and book lessons have playback controls. |
| P4 · Personalization | Feedback, interests, stable ranking, topic diversity, discovery and next-day recommendations. Deterministic tests cover repeated lesson completions, date rollover and dismissed ideas. |
| P5 · Learning tools | Source-backed quizzes, passage-cited library conversations with follow-ups, daily FSRS review and opt-in calendar reminders. Reviews work offline. |
| P6 · Offline and export | Device SQLite reading checkpoints, private SQLite paired sync, file backups and three export formats. Tested offline changes on Android, conflict resolution against Edge, retry, opt-in source transfer and deletion. |
| P7 · Release | Public HTTPS reader deployed. Android offline startup with 1,050 ideas reached DOM ready in 188–253 ms across three runs. Desktop, accessibility, ingestion, learning and sync test commands are recorded in the tracker. |

The shipped client is an installable web app. Browser storage and IndexedDB are its live stores; SQLite provides device checkpoints and the companion sync store. Public hosting serves the reader and original catalog. The private companion runs on the owner's laptop. Calendar delivery is managed by the calendar app after import.

## Original planning illustration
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

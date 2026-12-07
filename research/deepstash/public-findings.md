# Phase 0 — Public product findings (2026-12-07)
Method: reviewed developer-provided store descriptions, not installed app behavior or binary analysis.
Sources:
- Android: https://play.google.com/store/apps/details?id=com.deepstash
- iOS: https://apps.apple.com/in/app/deepstash-smarter-every-day/id1445023295
- REA setup: https://rea.tools/get-started/
- REA Android example: https://rea.tools/showcase/aegis/
- REA first investigation: https://rea.tools/first-investigation/
## Findings
Store descriptions confirm brief visual idea cards, topic preferences, refreshed personalized recommendations, saved collections, search/filter of saved items, sharing, and content derived from books, articles, podcasts and videos. Audio, offline library and unlimited reading history are described as Pro benefits. These are vendor claims, not independently exercised features. Exact gestures, UI states, recommendation algorithm, data schema, local storage, framework, server architecture and AI implementation remain unknown. Spaced repetition, local generation and grounded library chat are independent MindStash requirements, not established Deepstash features.
## Implications
Use original sample content, reader-first typography, explicit save/next actions with optional swipe, topic controls, local collection and review interactions. Do not reproduce private content, branding or server APIs. No binary evidence is necessary to prototype these public-facing behaviors.
## REA readiness
Official setup requires compatible Node/npm and coding agent; Android guide specifies JADX and JDK 17+. Windows provider prerequisites vary; review the current setup guide and pin reviewed dependencies before execution. First test on REA's benign notes example, then an authorized target only. No REA installation, APK or local provider execution verified here. Do not claim reverse engineering completed.
## Gate
Public feature inventory completed. Authorized client investigation pending or may be waived by owner if public behavior suffices. Prototype is separate from production implementation. No scheduler activation.

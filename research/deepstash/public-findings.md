# Phase 0 — Public product findings (2026-12-07)
Method: reviewed developer-provided store descriptions and browsed public website pages without signing in; not installed app behavior or binary analysis.
Sources:
- Android: https://play.google.com/store/apps/details?id=com.deepstash
- iOS: https://apps.apple.com/in/app/deepstash-smarter-every-day/id1445023295
- REA setup: https://rea.tools/get-started/
- REA Android example: https://rea.tools/showcase/aegis/
- REA first investigation: https://rea.tools/first-investigation/
- Public topics: https://deepstash.com/topics
- Public topic example: https://deepstash.com/topic/productivity
- Public collection example: https://deepstash.com/collection/1157/soft-resilience
## Findings
Store descriptions claim brief visual idea cards, topic preferences, refreshed personalized recommendations, saved collections, search/filter of saved items, sharing, and content derived from books, articles, podcasts and videos. The public website visibly exposes a topic directory, topic pages with sample ideas and related topics, and collection pages with books, idea counts and reading-time summaries. Both example pages invite the visitor to continue in the app after a public preview. This verifies public information architecture, not installed-app behavior. The store describes audio, offline library and unlimited history as Pro benefits, while the public website's Free comparison lists audio and offline access; entitlement is therefore unresolved from these sources. Exact gestures, UI states, recommendation algorithm, data schema, local storage, framework, server architecture and AI implementation remain unknown. Spaced repetition, local generation and grounded library chat are independent MindStash requirements, not established Deepstash features.
## Implications
Use original sample content, reader-first typography, explicit save/next actions with optional swipe, topic controls, local collection and review interactions. Do not reproduce private content, branding or server APIs. No binary evidence is necessary to prototype these public-facing behaviors.
## REA readiness
REA 7.0.0 was registered with Codex and exercised on the official benign notes example; the pinned JADX bridge passed its prerequisite diagnostic. See [execution evidence](phase-0-execution-2026-12-07.md). No Deepstash APK or local Deepstash analysis was performed. Do not claim reverse engineering completed.
## Gate
Public feature inventory and REA prerequisite check completed. Authorized client investigation pending or may be waived by owner if public behavior suffices. Prototype is separate from production implementation. No scheduler activation.

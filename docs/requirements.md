# Product requirements
Personal, self-hosted, original microlearning platform. Target Android, iOS and web; initial Android/web. Reading should work offline. No mandatory subscription. Prioritize useful source-grounded knowledge over engagement tricks.
| ID | Feature | Acceptance criteria |
|---|---|---|
| F01 | Personalised knowledge feed | Topic-based rank, paginated stable feed; dislikes affect future rank |
| F02 | Swipeable idea cards | Gesture and button navigation; persist position |
| F03 | Topic selection | Select/edit topics and persist preference |
| F04 | Bookmarks and collections | Save, unsave, organize, rename and delete collections |
| F05 | Search | Keyword search, then optional semantic search; display sources |
| F06 | Dark mode | Light/dark/system, readable contrast and restart persistence |
| F07 | Reading streaks and statistics | Deduplicate events, timezone-aware daily streak and counts |
| F08 | Offline reading | Downloaded cards, notes and reviews work after restart without network |
| F09 | Automatic article discovery | Discover permitted RSS sources on user-triggered run initially; optional schedule |
| F10 | Article and book summarisation | Generate grounded ideas from authorized source text |
| F11 | Personalised recommendations | Feedback-aware scoring, diversity and explainability |
| F12 | Daily knowledge generation | Generate 10–20 ideas as target, manual daily batch initially |
| F13 | Text-to-speech | Start/pause where supported/stop; fallback for unsupported voices |
| F14 | AI-generated quizzes | Source-backed questions, answers and explanations |
| F15 | Spaced repetition | Due review queue, persist ratings and next dates |
| F16 | Chat with knowledge library | Retrieve relevant passages, cite, abstain without evidence |
| F17 | Import PDFs and articles | Validate upload/URL, extraction progress and recovery |
| F18 | Daily learning notifications | Explicit opt-in reminders; no enabled defaults |
| F19 | Automatic topic discovery | Suggest relevant clusters/tags; accept/dismiss |
| F20 | Export knowledge and notes | Markdown, JSON, CSV; optional Anki |
Nonfunctional targets (unmeasured): cached feed <1 second, 1,000 offline cards, <5% duplicates, source attribution for every published AI card, no mandatory subscription. See planning/tracker.md for desktop implementation and verification status. Privacy: keep user library, reading history, keys, licensed documents and extracted proprietary assets out of Git. No third-party paywall bypass.

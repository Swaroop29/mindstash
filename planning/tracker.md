# Development tracker
Current status covers the Android/web release and its local companion. The dated release evidence below supersedes earlier progress entries.
- [x] F01 Personalised knowledge feed
- [x] F02 Swipeable idea cards
- [x] F03 Topic selection
- [x] F04 Bookmarks and collections
- [x] F05 Search
- [x] F06 Dark mode
- [x] F07 Reading streaks and statistics
- [x] F08 Offline reading
- [x] F09 Automatic article discovery
- [x] F10 Article and book summarisation
- [x] F11 Personalised recommendations
- [x] F12 Daily knowledge generation
- [x] F13 Text-to-speech
- [x] F14 AI-generated quizzes
- [x] F15 Spaced repetition
- [x] F16 Chat with knowledge library
- [x] F17 Import PDFs and articles
- [x] F18 Daily learning notifications (opt-in)
- [x] F19 Automatic topic discovery
- [x] F20 Export knowledge and notes
## Preparation
- [x] Repository created by owner
- [x] Project plan and skill routing documented
- [x] Dedicated HLD/LLD and planning docs prepared
- [x] Public Deepstash feature research (store descriptions)
- [x] Interactive HTML prototype source committed
- [x] Prototype browser smoke verification (Edge: 320 px, 390 px, desktop; interactions and reduced motion)
- [x] Prototype physical-phone navigation, swipe and theme visual check (original sample content)
- [x] Streaming-style redesign prototype: original image covers, compact reader, stable mobile bar; Edge checks at 320/390/1280 px and owner phone review
- [x] Owner accepted the phone accessibility check. With TalkBack the owner opened and closed the reader repeatedly and heard the control labels. The owner accepted larger text as working. The measured 200% text check was in Edge. Saving with TalkBack was not exercised.
- [x] REA Codex registration, JADX prerequisite diagnostic and benign example
- [x] Phase 0 research scope decided by owner. Use public findings and defer Deepstash APK analysis. No APK was inspected.
- [x] Official Android platform-tools/ADB installed and REA client probe passed
- [x] Phone connected through ADB (`list_adb_devices`: one authorized physical device)
- [x] Owner approved the revised design and initial scope on 2026-12-07. The first build covers browsing, reading, saving, searching and choosing topics using labeled article and book samples.
- [x] Initial local hardware benchmark completed on three short fixtures. See [latency, memory measurements and limits](../docs/startup-and-costs.md).
- [x] Desktop application implementation started
- [x] Desktop regression suite executed
- [x] New build verified on a physical phone
Scheduler activation is not approved; see operations proposal. GitHub Markdown checkboxes are durable progress records when edited/committed, not automatically updated from chat.
Phase 0 evidence and limits are in the [execution record](../research/deepstash/phase-0-execution-2026-12-07.md). The remaining checks are listed above.

## First web build

The app entry point is app/index.html. A persistent Edge profile test saved an idea, changed a topic, closed the browser, reopened the app, and verified the Library, sample source, topic choice and keyword search. Full roadmap feature acceptance remains tracked above.
## Desktop library verification

The desktop build supports original sample ideas, private document import and reading, notes and collections, three export formats, reading streaks, offline reading on localhost, and manual review of saved ideas. A local Ollama question can return a verbatim passage from an imported text document and save it with attribution. Desktop checks passed in Edge for import, reload, offline access, export contents, review dates, and the local model answer/save flow. Physical-phone release checks are deferred until the device is available.

A follow-up desktop test verified PDF text extraction and page-cited search using a generated PDF. Article paste preserves the source URL. Local search ranks matching passages across text and PDF documents.

The review interval currently uses a simple day interval. Automated source discovery, native builds, and cross-device sync remain future work. The desktop speech control still needs a listening test on a device with a voice installed.

## Desktop release check

The Edge suite covers offline restart by page reload, file and reading-state backup restore, PDF page citations, personal cards, notes, collections, topic suggestions, system appearance, review persistence and JSON/CSV/Markdown exports. A separate browser restart test covers saved cards and topic preferences. A 1,000-card offline profile opened the feed, paged to 48 covers and retrieved the last card by keyword. Live checks exercised the NASA RSS action, local model question answering, evidence-backed quiz, individual and batch idea generation. The app manifest parsed with zero Edge manifest errors. Speech synthesis exposed three voices; audible output remains unverified. Reminders and scheduling remain inactive.

### Final desktop smoke checks

Edge reported no automated WCAG A/AA findings on the five destinations and expanded reader in both themes at 390 and 1280 px. A fresh Edge process using an existing profile opened and read a saved idea offline. Speech synthesis entered speaking, paused and stopped states. The audible result still needs a listening check. The local model endpoint rejected a foreign origin and an empty request. Run `npm test` against a running local server to repeat the desktop regression and accessibility checks.

## Catalog acceptance · 2026-12-09

P1 now includes 50 original standalone cards across the five core topics. The first two guided series cover attention and message delivery. Each new card has a scene, explanation, practice prompt and worked response. An Edge run at 390 px exercised all 50 cards through the practice step and checked unique persistent keys. Physical-phone acceptance of this build remains open.

P2 desktop ingestion now supports browser-permitted HTTPS article URLs with bounded downloads, content-type validation, original URL attribution and retry feedback. Pasted articles and file imports compare bytes, including legacy and concurrent imports. Edge checks exercised duplicate submissions, renamed files, changed bytes and a simulated article source with an unsupported response followed by successful extraction. Browser cross-origin restrictions can require the paste workflow.

P4 now caps consecutive topics at two in For you when other eligible topics remain and excludes explicitly dismissed cards from that row. Stable preference order, single-topic and empty pools were exercised in Edge. P5 review uses pinned ts-fsrs 5.4.2 with daily intervals, two user ratings and persisted memory state. Existing review dates remain valid until the next rating starts FSRS history. See the longer local inference check in the hardware record for P3 evidence.
## Backup compatibility · 2026-12-09

The v2 reading backup includes completed book lessons, recent reading, personalization feedback, last-read position and reminder time. V1 restores apply only their original fields. The desktop import/export and accessibility regression suites passed after the change. Document bytes remain in their separate backup.

## Sync implementation slice

Manual paired sync stores built-in idea bookmarks and notes in a private SQLite vault outside Git. The client compares local and remote values against its last successful baseline. Concurrent note changes require an explicit choice. SQLite revision checks reject stale writes; equal retries are idempotent. Deletes propagate to devices with a baseline. Edge tests covered two isolated profiles, offline changes and reconnect, a conflicting note, deletion, retry, and foreign-origin rejection. Complete library sync, device-local SQLite and physical-phone tests remain open.

P7 static release packaging supports HTTPS hosting under a subdirectory. A temporary nested-path server and an isolated 390 px Edge profile exercised service worker setup, offline restart through index.html, book opening and saved idea persistence. The local release artifact does not itself deploy a public site.

P2 discovery also accepts user-entered browser-readable HTTPS RSS and Atom feeds. Edge exercised malformed XML recovery, relative links, duplicate URL fragments, unsupported schemes and saving an article reference through Explore into Library. Feeds run on demand.

P3 manual batch verification generated 10 ideas from ten original local text fixtures in 77 seconds. Each stored idea pointed to its fixture and contained verbatim evidence. Book lessons now expose the same listen, pause, resume and stop controls as short reads. A simulated speech engine verified book control transitions; audibility depends on the device voice.

P6 now also has an on-device SQLite reading checkpoint using the official SQLite WASM package and the origin-private filesystem. A fresh worker restored notes from the persisted checkpoint after offline reload in Edge. The daily reader remains backed by browser storage. The two-profile sync suite additionally verifies collection names containing punctuation, FSRS dates and book completion.

## Android/web release acceptance · 2026-12-09

The public reader is available at [MindStash](https://swaroop29.github.io/mindstash/). The static branch contains an explicit manifest of source-controlled app assets and dependency licenses. Private documents, model prompts, device identifiers, pairing codes and SQLite vaults stay outside Git. Publication is manual.

- **Physical device** — OnePlus Android Chrome, 360 CSS px. Tested a horizontal touch swipe, on-device theme persistence, note save, topic search, book progression, tab-scoped offline reload and FSRS rating. The shelf was also inspected in a screenshot. The public URL was opened on the phone and reloaded offline with all 50 standalone ideas and all three books. Network failure was applied to the test tab; the phone's radios stayed available.
- **Performance** — Three cached Android reloads with 50 built-in and 1,000 fixture cards took 253, 236 and 188 ms to DOM ready. The final fixture was searchable offline. These measurements describe this phone and fixture, rather than a general performance guarantee.
- **Learning** — A real qwen3:8b library conversation cited the worksheet passage containing the answer. An unsupported follow-up returned no supporting passage. Desktop tests verified source attribution, FSRS dates, quiz evidence, next-day recommendations and opt-in daily calendar-file contents. The owner previously confirmed audible short-read playback and pause/resume. Calendar delivery after import depends on device settings.
- **Offline and sync** — A device SQLite checkpoint restored notes on the phone. Edge and the OnePlus exchanged data through an isolated paired vault. The test exercised independent offline edits, explicit conflict choice, deletion, opt-out followed by opt-in, source file bytes and a personal idea with its saved state. This connection used USB forwarding to localhost; public Pages has no private sync server.
- **Regression** — Run `npm test` against the local server, `node tests/android.cjs` with the dedicated forwarded phone port, or set `PHONE_CDP_PORT` when running the sync suite to use the phone as its second device. Reduced-motion accessibility scans exercise all five destinations, the reader, the book overview and book practice in both themes. The production npm audit reported zero known dependency vulnerabilities at release.

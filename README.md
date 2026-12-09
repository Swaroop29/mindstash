# MindStash

A personal, self-hosted AI-powered microlearning and knowledge platform. Public source repository; personal knowledge stays private.

Maintainer: [Swaroop29](https://github.com/Swaroop29). [**Open MindStash on your phone or desktop**](https://swaroop29.github.io/mindstash/).

## Run MindStash locally

From the repository root, install the pinned dependencies with `npm ci --ignore-scripts --omit=optional`, then run `node app/serve.mjs` and open [MindStash](http://localhost:8766). On the same LAN use the laptop address and port 8766. Bookmarks, reading history, and topic choices are saved per browser and address. The included article and book ideas are original samples.

## Start here
- [Complete documentation hub](docs/README.md)
- [Original consolidated project plan](docs/PROJECT-PLAN.md)
- [All 20 product requirements](docs/requirements.md)
- [Development tracker](planning/tracker.md)
- [Implementation roadmap and Gantt chart](planning/roadmap.md)

## Engineering design
| Document | Purpose |
|---|---|
| [HLD](docs/HLD.md) | System architecture, technology stack, data flow |
| [LLD](docs/LLD.md) | Internal modules, API contracts, sequences |
| [Database design](docs/database-design.md) | ER diagram, tables, offline sync |
| [AI pipeline](docs/ai-pipeline.md) | Discovery, generation, validation, retrieval |
| [Recommendation engine](docs/recommendation-engine.md) | Ranking formula and weights |
| [Interactive calculator](docs/prototypes/recommendation-calculator.html) | Download HTML and open locally; GitHub preview does not execute scripts |
| [Operations](docs/operations.md) | Manual-first jobs; optional scheduling requires approval |
| [Startup and costs](docs/startup-and-costs.md) | Hardware, prerequisites, subscription target |

## Research and design
- [Deepstash and REA research plan](research/deepstash/README.md) — public browsing and local tool readiness executed; APK analysis deferred by the owner.
- [Public Deepstash findings](research/deepstash/public-findings.md)
- [Interactive UI prototype](docs/prototypes/mindstash-ui.html) — streaming-style redesign with original imagery; Edge and physical-phone smoke tested, owner-approved design.
- [UI/UX specification](docs/ui-ux.md)
- [Design direction](DESIGN.md)
- [Project inception and decisions](conversations/001-project-inception.md)

## Agent skills
- [AGENTS.md](AGENTS.md) — mandatory entry point.
- [CLAUDE.md](CLAUDE.md)
- [Skills research](research/SKILLS.md)
- [Reviewed skills and routing](research/SKILL-CONFIG.md)
- [Project skill directory](.agents/skills/)

## Desktop reading library

Open MindStash at **http://localhost:8766** on the laptop. After the first successful online visit, the service worker caches the reader and its artwork for offline use. Browser storage belongs to the current profile and site address.

- Open an idea and expand **Notes and collections** to write a note or group ideas. Saved ideas are eligible for self-rated review. Reading on successive local dates builds a streak.
- In **Library**, import a local PDF, Markdown or text file up to 10 MB. Files stay in the browser’s IndexedDB. PDF viewing uses the browser PDF viewer. Text extraction indexes up to 100 pages and 200,000 characters, preserving page numbers. Image-only scans require OCR outside this build. Markdown and text display as plain text. You can paste an article with its source URL or search across imported passages.
- On desktop localhost, open an imported text document, select or edit its passage in the question panel and ask a question. The local server uses the installed Ollama model `qwen3:8b` to find a supporting quotation. The app checks the quotation against the supplied passage before offering to save it with its source name. The first model request may take longer while Ollama loads.
- Export saved ideas, notes and collection membership as JSON, Markdown or CSV. Use **You → Back up or restore** for reading-state and document backups. Document restore merges missing files and rebuilds PDF search text.
- Run `npm run test:desktop` with Microsoft Edge installed and the local server running.

- **Explore** can fetch NASA’s public news-release feed on demand. Save a source and open its original article.
- In **Library**, search your documents by keyword or question. A matching passage can become a saved reading card. On localhost you can request a local model answer with a citation, generate an extractive idea or quiz, or start a batch of up to ten source passages.
- The local web manifest supports installing MindStash from a compatible desktop browser. The server must be running for discovery and model requests.

### Desktop release checks

With the local server running, use `npm test` for the library regression suite and accessibility scans. The suite uses isolated browser profiles and original test fixtures. Both themes were scanned on five destinations and the open reader at 390 px and 1280 px. A separate process-restart check verified that a saved idea opened after restarting Edge with the browser offline.
### Reading streak on Android

Opening an idea counts one local calendar day. Tap the seedling or flame in the header to see the most recent seven days. Tap a day to hear or read its status. The streak is saved in this browser at this site address. Use the same LAN address and port on each visit.

To pin the activity screen on Android, open the usual MindStash address with `#streak` at the end and choose Chrome’s home-screen shortcut action. The icon opens the streak page. Displaying the changing count directly on the Android home screen would require an installed Android app widget and a way to share the reading history with it.

### Daily reading and reminders

Today features Psychology and Technology shelves. New for today uses public Crossref journal metadata, ranks the two topics by recent local reading, and favors previously unshown links. A network failure can fall back to cached metadata. The four original sample ideas in these topics include longer worked examples. In You, choose a local time and export the daily reading calendar event. Import it into a calendar with alerts enabled for reminders while the browser is closed.

## Private reading sync

On the laptop open You → Sync notes and saved ideas, create a private pairing code and select Sync now. Enter the same code on the other browser profile using the same server. The endpoint accepts same-origin localhost requests through a loopback connection. An authorized Android device can reach that origin using Android platform-tools with `adb reverse tcp:8766 tcp:8766` and opening http://localhost:8766 on the phone. The existing Wi-Fi address uses a separate browser profile for site storage; export its reading backup before switching origins.

Sync is manual. It covers notes, bookmarks, collections and review dates for built-in ideas, plus streak days, completed book and series lessons, and feed dismissals. Concurrent changes to the same note require choosing which version to keep. Offline edits can be synced after reconnecting. The server stores private vaults in SQLite under the user's .mindstash directory, outside the checkout. Treat the pairing code as a secret. Select **Include imported ideas and documents in this sync** to transfer private source files and personal ideas to the paired vault. Documents are content-addressed and checked by SHA-256. Downloadable backups remain available. Run `npm run test:sync` to exercise the two-profile flow using a disposable database.

## Build the laptop-independent reader

Use Node 24 or newer. Run `npm ci --ignore-scripts --omit=optional` followed by `npm run build:reader`. The output in `dist/mindstash` is a static web app that can live in a subdirectory on an HTTPS static host. It contains public app assets and dependency licenses. The build copies an explicit list of files, so local documents, pairing codes, SQLite databases and reading state are excluded.

After the first successful online load, the service worker caches the reader, books, PDF reader and review scheduler. Saved content stays in that browser profile. The static build supports reading without the laptop. Local Ollama, NASA feed proxy and paired SQLite sync require the Node server.

To publish a reviewed reader update, run `npm run publish:reader`. The command builds the public assets and fast-forwards the gh-pages branch. The Pages site uses the root of that branch. This is an explicit release command with no scheduled runs.

# Phase 0 execution record — 2026-12-07

This record separates observed behavior, tool readiness and unverified design assumptions. No Deepstash binary, private API, network traffic, account data or proprietary content was collected.

## Checkout and host

- Cloned `https://github.com/Swaroop29/mindstash.git` on Windows. At investigation start, `main` and `origin/main` both pointed to `55240c8e8670ba3ed5d61f3825f7ad49eaf76f6d`; working tree was clean.
- Windows 11 Home Single Language, x64, Intel Core i5-13450HX (10 cores, 16 logical processors), 16,873,545,728 bytes physical RAM. The one-time free-memory reading was about 2.5 GiB; this is not a model workload benchmark.
- Git, Node.js 26.13.1, npm 11.20.0, Python 3.12.10, Java/Javac 25 and Codex CLI 0.174.0-alpha.17 were present. Chrome and Edge executables were present. Standalone `jadx`, `adb`, `apktool` and `gh` commands were absent.
- No APK/AAB/APKS appeared in the repository or Downloads search, and no connected Android/ADB device was detected. This search is not a claim about every file or device on the computer.

## REA installation and verification

Official sources: [REA repository](https://github.com/morluto/rea), [setup guide](https://rea.tools/get-started/), [Android analysis guide](https://github.com/morluto/rea/blob/main/docs/guides/android/android-analysis.md), [first investigation](https://rea.tools/first-investigation/).

1. Reviewed the npm `rea-agents` 7.0.0 package metadata and entry script. The published Node engine range includes the installed Node 26.13.1. Acquired the pinned package with `npm pack rea-agents@7.0.0 --ignore-scripts`; extracted it outside the repository at `%USERPROFILE%\.local\share\mindstash\rea\7.0.0`. No package lifecycle script or global npm install was run.
2. Ran `rea setup --client codex --dry-run --json` from that extracted package, then applied the reviewed Codex-only plan. It backed up the existing Codex configuration, registered the pinned local `rea.mjs mcp` command in `%USERPROFILE%\.codex\config.toml`, and installed the bundled REA skill in `%USERPROFILE%\.agents\skills\reverse-engineer-anything`. `codex mcp get rea` reported an enabled stdio registration. The configuration is outside this public repository.
3. Downloaded the Android guide's `jadx-headless-mcp-0.8.0-all.jar` outside the repository and verified SHA-256 `4b9a01c23845c123c217840182d2b5f2c26a7ca20dec3d08810b310fc80a2372` before selecting it. Reapplied setup so Codex's REA registration records `REA_JADX_MCP_JAR` and `JAVA_HOME`. With those variables selected, `rea doctor --provider jadx --json` reported the JADX provider configured and available; `rea doctor --client codex --json` reported `healthy: true`. The broader `environment_healthy` flag stayed false because other native providers such as Ghidra and IDA were unconfigured; they are not needed for the JavaScript exercise or an Android APK. A fresh Codex session is needed to expose newly registered MCP tools to the agent.
4. Downloaded REA's six-file [notes example](https://rea.tools/first-investigation/) into a temporary directory. `rea analyze-javascript-application <notes-example> --json` parsed four JavaScript files with zero parse failures and identified one paired renderer-to-main `notes:export` IPC channel. A direct stdio MCP handshake to the same pinned server listed 274 tools; calling the advertised `analyze_javascript_application` tool with its required `input_path` succeeded on the notes example. This is static evidence; it did not launch Electron. Running the example's `toCsv` formatter directly with title `Hello, "REA"` produced `id,title` followed by `1,"Hello, ""REA"""`, matching the documented escaping behavior. REA's static result had semantic unknowns and does not prove every runtime path.

The JADX diagnostic checks JAR/JDK compatibility and configuration, not an actual APK decompilation or its memory cost. No Deepstash internals have been recovered.

## Public Deepstash observation

Sources checked without login: [Google Play listing](https://play.google.com/store/apps/details?id=com.deepstash), [App Store listing](https://apps.apple.com/in/app/deepstash-smarter-every-day/id1445023295), [topic directory](https://deepstash.com/topics), [example topic page](https://deepstash.com/topic/productivity), and [example collection page](https://deepstash.com/collection/1157/soft-resilience). Findings are summarized in [public-findings.md](public-findings.md).

- The website offers a topic directory. A topic page displays idea and source counts, sample ideas and related topics; a collection page lists books, idea counts and estimated reading time. Both stop the public preview with an invitation to continue in the app.
- Store descriptions claim topic preferences, refreshed personalized feeds, saved collections, search/filter, sharing, audio and offline reading. These are vendor descriptions, not exercised app behavior. The website's Free comparison and store's Pro description disagree about audio/offline access, so no entitlement is inferred.
- The observable product relationships suggest distinct topic, source, card and collection concepts for MindStash. They do not reveal Deepstash's algorithm, schemas, local cache, framework, APIs or backend architecture. MindStash's HLD/LLD remain independent proposals.

## Original UI prototype browser check

Opened [mindstash-ui.html](../../docs/prototypes/mindstash-ui.html) locally in headless Microsoft Edge with Playwright. At 390 px, verified all five navigation tabs, Next, Save/Library, empty search result, correct quiz feedback, theme change and session reset on reload. A drag across the card advanced it; deselecting every topic showed the empty-feed message. No page errors were emitted. At 320 px and 1280 px, measured no horizontal overflow. A reduced-motion browser context matched the prototype's media query. These checks used original sample content and no network service.

Rendered screenshots: [dark 390 px](../../docs/prototypes/evidence/2026-12-07-dark-390.png), [light 390 px](../../docs/prototypes/evidence/2026-12-07-light-390.png), [light 320 px](../../docs/prototypes/evidence/2026-12-07-light-320.png). On the small view, the fixed bottom navigation covers part of the article in the initial viewport; the page remains scrollable. This needs visual review before design approval. Browser automation did not cover physical touch, screen readers, enlarged text or a real device.

## Remaining gate

Obtain an authorized Deepstash app artifact/device if the owner wants binary investigation, or explicitly waive that part of Phase 0. Then review the original prototype on a physical phone with accessibility and text-scaling checks, measure the proposed local AI workload on this host, and approve screen flows, visual tokens and initial scope. Production application work remains blocked by the existing design/scope gate; feature progress is 0/20. No scheduler or paid service was enabled.

## Connected-phone follow-up

Windows detected a OnePlus Nord CE 3 Lite 5G as a portable device. The official [Android SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools) Windows archive was installed outside the repository; `adb version` reported 37.0.3 and Windows verified `adb.exe` as signed by Google LLC. The downloaded archive's SHA-256 was `89d108360a3bf2924d3bea837239edaccc22fd6ff5befd3787c4348a9fe4f09d`. REA's `inspect-adb-client` confirmed that binary, and its `list-adb-devices` returned an empty device list. USB debugging/host authorization was not yet available at the last check. The ADB path is recorded in Codex's REA MCP registration. No phone data or app package was pulled.

The current [Deepstash Terms of Service](https://deepstash.com/terms-of-service) (last updated 16 September 2026) explicitly restrict reverse engineering, decompilation, disassembly and attempts to determine application source code or algorithms. A chat statement granting permission has been received, but its issuer's authority relative to the named rights holder is not yet independently verified. Deepstash binary inspection therefore remains paused pending verifiable authorization and scope. The same terms restrict automated website access, so further Deepstash research should use permitted public descriptions without automated collection. Phone testing of MindStash's own original prototype is separate from this authorization question.

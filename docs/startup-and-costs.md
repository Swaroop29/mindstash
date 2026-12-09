# Getting started, hardware and running cost
The inspected Windows 11 laptop has 16 GB physical RAM. Git, Node.js, npm, Python, JDK and Codex are present; REA 7.0.0 and its pinned JADX bridge are configured and passed prerequisite checks. Local model and APK analysis memory needs remain unbenchmarked. Use a physical Android phone instead of an emulator initially. iOS builds may need macOS or cloud build.
Prerequisites still to verify for later phases: Expo Go, legitimate authorized Deepstash app access if client research proceeds, and Ollama only when the AI phase begins. Install any additional dependencies at pinned versions after review. See [Phase 0 execution evidence](../research/deepstash/phase-0-execution-2026-12-07.md).
| Item | Estimated mandatory subscription |
|---|---:|
| REA/JADX/Ghidra | ₹0 |
| React Native/Expo local development | ₹0 |
| FastAPI/SQLite | ₹0 |
| Local inference with Ollama | ₹0 |
| Permitted RSS and public-domain sources | ₹0 |
| Local hosting and device TTS | ₹0 |
| Public GitHub source repository | ₹0 |
| Total mandatory subscription target | ₹0/month |
Excludes electricity, internet, hardware, optional cloud model tokens, commercial analysis tools, paid content, app-store fees and service limits. GitHub is source hosting, not a running private backend. If laptop is off, downloaded content works but server inference/imports do not. Remote access needs separate secure deployment. Start with 50 sample cards and a physical-phone prototype, then baseline AI and disk/RAM usage before buying hardware.

## Phase 0 local inference baseline

The installed Ollama qwen3:8b model ran a single worker with a 2,048-token context and a fictional source. The initial request timed out at 75 seconds. One warm request completed in 5.28 seconds, generated 82 tokens, quoted the supplied passage, and returned null for the unsupported retention question. Ollama reported 5.7 GB for the loaded model and a 25% CPU / 75% GPU split. This baseline leaves cold-start latency, peak system RAM, and quality across a representative corpus open. Keep the hardware benchmark unchecked until those are measured.

### Follow-up on the Windows laptop

With no model resident at the start, qwen3:8b took 16.81 seconds on an original article fixture, including 13.91 seconds to load. Warm book and PDF excerpt fixtures took 2.63 and 2.73 seconds. Each returned the correct numeric fact, an exact supporting passage, and null for an unknown revenue figure. These three short synthetic inputs exercise extraction and abstention. Long documents and file parsing require separate tests.

Ollama reported a 5.7 GB loaded footprint at 2,048 tokens of context. During a separate warm summary request, three whole-host memory samples ranged from 14.66 to 14.76 GiB used. This includes other applications and can miss short peaks. Keep one manual generation worker for the first trials.

### Longer source check · 2026-12-09

Four sequential requests used the production localhost answer route, qwen3:8b and an original 4,094-character workshop ledger. A question about its last sentence returned the exact count in 26.53 seconds. An unsupported profit question returned null in 4.02 seconds. An evidence-backed idea took 5.34 seconds and a quiz with a verbatim answer took 8.49 seconds. Whole-host memory use sampled every 250 ms peaked at 15.71 GiB; this includes other applications. These are single-run measurements on this laptop.

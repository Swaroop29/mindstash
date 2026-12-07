# Deepstash / REA research plan
Status: public-web investigation and local REA readiness verified on 2026-12-07. No Deepstash APK, network capture, binary analysis or verified internal architecture. Deepstash is the inspiration, not a backend dependency. See [Phase 0 execution evidence](phase-0-execution-2026-12-07.md).
## What we intend to study
Publicly visible topic onboarding, feed, swipe cards, search, saved collections, streaks, offline behavior, audio and recommendation feedback. Earlier discussion estimated core UI/storage features straightforward, AI content and recommendation moderate, private server and full proprietary content library not recoverable through client analysis alone. These are engineering judgments, not findings.
## How REA works
Source: https://github.com/morluto/rea and https://rea.tools/get-started/. REA is an MCP server and CLI that connects an agent to analysis providers. It orchestrates tools rather than replacing decompilers or the AI model. Android: JADX for Java/Kotlin/Dex; native binaries: Ghidra/IDA/Hopper where compatible; web: browser/JavaScript inspection. Local analysis still may send evidence to the coding agent's model, depending on configuration. Use free tools first.
```mermaid
flowchart TD
  Target[Legitimate authorized app / public web UI] --> REA[REA CLI or MCP]
  REA --> Tools[JADX / JavaScript / Ghidra as needed]
  Tools --> Evidence[Evidence and limitations]
  Evidence --> Agent[Coding agent interprets]
  Agent --> Spec[Behavior specification]
  Spec --> Own[Independent implementation and tests]
```
## Setup proposal
Verify authorization and applicable terms before binary inspection. Deepstash's current terms restrict reverse engineering; a chat permission statement has not yet been verified as coming from the named rights holder, so APK inspection is paused. REA 7.0.0 was reviewed, pinned locally and registered with Codex; its JavaScript workflow was exercised on the official benign notes example. The pinned JADX bridge passed its provider prerequisite check. Official ADB 37.0.3 is also configured, but no ADB device was available at the last check. A new Codex session is needed to load the MCP registration. Model performance and app analysis remain untested.
## Research sequence
1. Inventory public screens and user flows; document observed behavior and version.
2. Obtain authorized target artifact if allowed; record version, hash and scope privately.
3. Inspect framework, navigation, local persistence and offline behavior only within scope.
4. Record evidence and distinguish observed, inferred and unknown; do not infer private backend from UI.
5. Write independent feature specifications and acceptance tests. No proprietary code/assets/content in public repository.
6. Review findings, prototype original design, then approve implementation.
If authorization or artifact unavailable, use public feature observation and independent design instead. No private API access, bypassing subscriptions, credential capture or copying proprietary data. Keep raw captures private.

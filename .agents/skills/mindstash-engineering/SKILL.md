---
name: mindstash-engineering
description: Plan, implement, test and debug scoped changes in MindStash.
---
# Engineering workflow
Read AGENTS.md and karpathy-guidelines first. Map requirements to observable acceptance tests. For production behavior, reproduce the missing or broken behavior in a test, verify the expected failure, implement the smallest change, then rerun focused and regression tests. Never delete existing code simply because an external skill requests it. Investigate errors before changing code: reproduce, inspect logs and recent changes, isolate boundaries, test one hypothesis. Use official dependency documentation for the installed version. Validate authorization, input, storage and failure handling. Report tests actually run and blockers. Design prototypes are separate from production code. This is project-specific guidance, not an installed Superpowers plugin.

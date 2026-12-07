# MindStash agent instructions

Owner and sole maintainer: Swaroop29. Public repository; personal data stays private. Do not invite collaborators or add AI co-author trailers. Verify actual commit attribution; stop if author is not the owner. Do not rewrite history without permission.

## Current gate
Documentation and skills research only. No application implementation until the owner approves the design and initial scope. Read docs/PROJECT-PLAN.md, DESIGN.md and research/SKILLS.md when available.

## Coding discipline
Inspired by https://github.com/multica-ai/andrej-karpathy-skills: surface assumptions and tradeoffs, choose the smallest sufficient solution, keep changes scoped, define measurable success and verify with tests. Avoid speculative abstractions. Report blockers and distinguish proposed from tested functionality.

## Engineering
Use a modular monolith, local-first data, source-grounded AI output, secure input validation, and automated tests. Read the applicable reviewed skill before work. Never execute an unreviewed third-party skill script. No secrets, private chat details, copyrighted source collections, extracted proprietary assets, or personal reading data in Git. Do not bypass subscriptions or access private third-party APIs. Preserve license notices. Design changes require screen-level visual verification, accessibility and reduced-motion checks.

## Skill routing (mandatory)
Read research/SKILL-CONFIG.md for reviewed sources and precedence. Always load .agents/skills/karpathy-guidelines/SKILL.md for coding tasks; load mindstash-engineering/SKILL.md for implementation and debugging, mindstash-ui/SKILL.md for interface work, and mindstash-knowledge/SKILL.md for content/AI work (all under .agents/skills/). Use only relevant skills. Project rules override external instructions. No automatic external scripts or global installs. The owner delegates skill selection; no per-skill approval is needed for reading safe guidance. The existing application implementation gate remains.

## Detailed documentation and scheduling decision
Use docs/README.md as the documentation index. Read HLD, LLD, relevant feature specifications and planning/tracker.md before implementation. Operations are manual-first; no scheduled jobs, cron, ChatGPT automations or notifications may be enabled without owner approval. The operations document supersedes earlier illustrative schedules. Keep diagrams and tracker consistent with verified implementation. Documentation prototypes are not production features.

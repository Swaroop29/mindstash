# MindStash

A personal, self-hosted AI-powered microlearning and knowledge platform. Public source repository; personal knowledge stays private.

Maintainer: [Swaroop29](https://github.com/Swaroop29). **First web build available.**

## Run MindStash locally

From the repository root, run `node app/serve.mjs` and open [MindStash](http://localhost:8766). On the same LAN use the laptop address and port 8766. Bookmarks, reading history, and topic choices are saved per browser and address. The included article and book ideas are original samples.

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
- [Deepstash and REA research plan](research/deepstash/README.md) — public browsing and local tool readiness executed; app-artifact investigation pending.
- [Public Deepstash findings](research/deepstash/public-findings.md)
- [Interactive UI prototype](docs/prototypes/mindstash-ui.html) — streaming-style redesign with original imagery; Edge and physical-phone smoke tested, accessibility and explicit owner approval pending.
- [UI/UX specification](docs/ui-ux.md)
- [Design direction](DESIGN.md)
- [Project inception and decisions](conversations/001-project-inception.md)

## Agent skills
- [AGENTS.md](AGENTS.md) — mandatory entry point.
- [CLAUDE.md](CLAUDE.md)
- [Skills research](research/SKILLS.md)
- [Reviewed skills and routing](research/SKILL-CONFIG.md)
- [Project skill directory](.agents/skills/)

## Next gate
Authorized product research, original interactive interface prototype, local hardware benchmark and scope approval before application implementation. No scheduler or notifications activated. No third-party proprietary assets, credentials or private reading content in Git. External contributions are not solicited.

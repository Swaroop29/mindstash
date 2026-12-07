# Application interface proposal

The owner requested a Netflix-like browsing interface. The [interactive MindStash prototype](prototypes/mindstash-ui.html) explores that direction with a featured idea, horizontal cover rows, and a focused reader. It uses original sample ideas and generated artwork. This changes the interface proposal; no application features have been implemented.

```mermaid
flowchart TD
  Today[Today: featured idea and browse rows] --> Reader[Reader: idea and practical action]
  Today --> Explore[Explore: search and interests]
  Today --> Library[Library: saved ideas]
  Today --> Review[Review: sample recall question]
  Today --> You[You: session progress and appearance]
  Explore --> Reader
  Library --> Reader
  Reader --> Library
```

## Screen behavior demonstrated

| Screen | Main action | Prototype behavior |
|---|---|---|
| Today | Read a featured or browsed idea | Featured artwork, progress, scrollable topic rows, cover previews, save action |
| Explore | Find an idea | Local sample search and interest toggles |
| Library | Resume a saved idea | Saved covers and an empty state |
| Review | Recall a concept | One sample question with immediate feedback |
| You | Check progress | Session-only seen and saved counts |
| Reader | Understand and act | Compact dialog on mobile; save, previous/next, keyboard arrows and swipe |

## Proposed content types

Keep the existing browse layout. Each card shows what the reader is opening, and each source-backed idea identifies its source in the reader.

| Item | Where it appears | What opens |
|---|---|---|
| Article idea | Today and Explore | One takeaway, with the article title and an original source link |
| Book idea | Today and Explore | One takeaway, with the book title, author, and chapter or page when available |
| Imported PDF idea | Library, under its source document | One takeaway, with the document title and an evidence page link when available |
| Saved collection | Library | A named group of saved ideas |
| Recall question | Review | A question, answer feedback, and a link back to the supporting idea |

Proposed first build: browse, read, save, search, and change topics using labeled sample article and book ideas. Collections, PDF importing, and quiz generation can follow in later slices. Private imports stay in Library by default. The existing eight ideas and their covers are test fixtures.

## Interaction and accessibility

Use semantic navigation, a skip link, visible focus, labeled icon buttons, live status messages, native search and radio inputs, and a native dialog. Every gesture has a button equivalent. The mobile bar stays outside the scrolling content to prevent it shifting with page scroll. Respect reduced motion and phone safe areas. The light appearance is optional, while the featured artwork remains dark for contrast and visual continuity. Covers and sample writing belong to MindStash; production content will need explicit source references.

## Verification and pending work

The [Phase 0 execution report](../research/deepstash/phase-0-execution-2026-12-07.md) separates checks of the earlier editorial prototype from checks of this revised design. Browser verification covers 320 px, 390 px, and desktop widths, navigation, search, save/Library, review feedback, reader controls, theme, and overflow. The owner reviewed the revision on a physical phone and reported that the bar and reader sizing look fixed; one REA phone frame independently shows the redesigned Today screen. Screen-reader and enlarged-text checks, explicit owner approval, and complete loading/error/offline states remain before the production interface gate is met.

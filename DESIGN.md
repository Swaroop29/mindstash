# Design direction (revised proposal)

MindStash now explores a streaming-style browse experience: a featured idea, horizontal rows of image covers, and a focused reading view. This responds to the owner's request for a Netflix-like interface. Keep MindStash's own brand, original sample writing, and generated artwork; use no Netflix or Deepstash assets. The [interactive prototype](docs/prototypes/mindstash-ui.html) demonstrates the proposal. It is documentation, not application implementation or design approval.

## Hierarchy and tokens

- Dark browse surface first: background `#0b0e11`, light text `#f6f7f2`, coral action `#ff7768`. A light appearance is available for reading preference.
- The featured idea provides one clear action: **Read idea**. Secondary save and progress controls stay nearby.
- Poster rows support quick visual scanning. Each cover keeps the title and topic visible over original imagery; hover/focus reveals a short preview. Users can scroll horizontally or use row buttons on larger screens.
- The modal reading view gives the idea, a practical action, save, previous, next, and a close control. The mobile view fills the screen.
- The mobile navigation stays outside the scrolling content to keep it visually stable. The reader uses a compact inset dialog rather than a tall full-screen card.
- Use one semantic token set, visible focus indicators, 44 px or larger controls, reduced-motion support, and button equivalents for swipe gestures. Entrance and hover motion is restrained.

## Navigation and scope

Today is the featured browse view. Explore provides search and interests. Library shows saved ideas. Review holds a sample recall question. You shows session activity. These five destinations are prototype interactions only; saved/seen state resets on reload. Later source citations, imports, audio, notes, downloads, recommendations, notifications, and AI features need their own product designs and implementation approval.

## Phase 0 gate

Browser checks and rendered screenshots for the revised prototype are recorded in the [execution report](research/deepstash/phase-0-execution-2026-12-07.md). The owner also reviewed the revised layout on a physical phone and reported that the bar and reader sizing now look fixed. Screen-reader and enlarged-text checks, explicit design approval, initial scope approval, and a local hardware workload benchmark remain before production application work.

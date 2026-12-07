# Application design
Read DESIGN.md and mindstash-ui skill. Original editorial identity: ink #141816, paper #F4F2E9, sage #B9CF9D, amber #D9A66F, mist #8F9B90 are proposed tokens, not approved accessibility results.
```mermaid
flowchart TD
  Onboarding[Choose topics and goals] --> Today
  Today[Today: daily deck] --> Detail[Idea detail / source / audio]
  Today --> Explore[Explore: topics and search]
  Today --> Library[Library: collections and notes]
  Today --> Review[Review: quiz and spaced repetition]
  Today --> You[You: progress and settings]
  Explore --> Import[Import URL or PDF]
  Library --> Chat[Knowledge chat with citations]
  Detail --> Library
```
Today: large idea title, brief body, practical takeaway, optional licensed illustration, source, save/listen controls, swipe with buttons and position feedback. Explore: topic filters, search, suggested new topics, import. Library: saved cards, collections, notes, offline downloads, export and chat. Review: due count, quiz feedback and spaced repetition. You: streak, statistics, theme, preferences, opt-in notifications, manual generate and backup.
Reference design principles: Readwise Reader typography, Headway editorial illustration, Are.na organization, Duolingo feedback; do not copy their branding/assets. Avoid generic purple gradients, repeated card wrappers, gratuitous animation and decorative labels. Use one token system, native controls, accessible contrast, text scaling, reduced motion, touch targets, focus, screen readers and explicit loading/empty/error/offline states.
Prototype gate: wireframes, interactive navigation and card gestures, light/dark, actual phone-size screenshots, visual critique via Expo/Anthropic/Impeccable guidance. No approved prototype yet.
Browser and physical-phone smoke checks are recorded in the [Phase 0 execution report](../research/deepstash/phase-0-execution-2026-12-07.md). The phone showed readable light and dark layouts after owner-performed navigation, swipe and theme changes. The initial small viewport can place card controls below the fixed bottom navigation until scrolled. Screen-reader, enlarged-text and owner design approval remain pending. The sample progress target was corrected to use the active deck length.

# Personalized recommendation engine
Initial explainable heuristic; not trained or measured. Normalize each signal to [0,1], normalize nonnegative weights to sum 1. If all weights are zero, show an unranked chronological feed.
| Signal | Default | Definition |
|---|---:|---|
| Topic relevance | 35% | Match selected topic weights |
| Semantic similarity | 25% | Similarity to saved/read content; optional embeddings |
| Reading history | 20% | Preference based on reads, saves, skips and explicit ratings |
| Freshness | 15% | Decaying relevance by source age |
| Exploration | 5% | Novel topic bonus |
Score = weighted sum; stable sort by score, publication date, ID. Cold start uses explicit topics and diverse recent cards. Exclude dismissed content, cap repeated topics and avoid near-duplicate ideas. Missing signals renormalize available weights, not silently penalize.
```mermaid
pie title Default recommendation weights
 "Topic relevance" : 35
 "Semantic similarity" : 25
 "Reading history" : 20
 "Freshness" : 15
 "Exploration" : 5
```
```mermaid
flowchart LR
  Preferences --> Candidates
  Library --> Signals
  Activity --> Signals
  Candidates --> Score
  Signals --> Score
  Score --> Diversity --> Feed
  Feed -->|Feedback| Activity
```
Interactive version: [download/open recommendation calculator HTML](prototypes/recommendation-calculator.html). GitHub renders the Markdown chart but does not execute arbitrary HTML scripts in repository previews. Download and open locally; no deployment required. Calculator uses fictional scores and stores nothing.
Evaluate on curated examples, topic coverage, duplicate rate, save rate, skip rate and user judgment; avoid optimizing only engagement. Test zero weights, missing signals, cold start, ties and dismissals.

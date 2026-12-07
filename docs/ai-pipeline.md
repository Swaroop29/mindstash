# AI and content pipeline
Use permitted RSS feeds, public-domain or licensed books, Wikipedia subject to license, arXiv where reuse permitted, authorized URLs and PDFs. No private Deepstash API or subscription circumvention.
```mermaid
flowchart TD
  Sources --> Extract
  Extract --> Dedup
  Dedup --> Chunks
  Chunks --> Structured[Structured LLM generation]
  Structured --> Validation
  Validation -->|Valid| Cards
  Validation -->|Invalid| Quarantine
  Cards --> Search
  Cards --> Quiz
  Search --> RAG[Grounded knowledge chat]
```
Cards include title, one idea, concise explanation, practical takeaway, tags, reading time, author, URL, evidence chunks and model version. Validate schema and citation support; abstain or reject unsupported claims. Store drafts before publishing. Generate quizzes with answer/explanation and supporting chunks; FSRS for review (evaluate library). Chat retrieves authorized chunks and cites source links; no answer if evidence insufficient. Topic discovery uses tags first, clustering only if needed.
Start with small quantized Ollama model, one worker and limited chunks. Measure RAM, latency and faithfulness on a small corpus. External model use is optional, explicitly enabled and avoids private content without consent. TTS uses device voices. Validate prompt injection, malformed files, duplicates, factual support and retrieval relevance.

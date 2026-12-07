# Operations and optional scheduling
**Decision pending owner approval.** No schedules, automations, cron or notifications activated. Manual-first mode is the default development plan.
Why schedule? The requested daily knowledge generation, automatic article discovery, reminders and spaced repetition can benefit from timed execution without opening the app. A scheduler is a convenience, not a separate AI agent or requirement for reading. It consumes laptop resources only while executing, and cannot run if the host is off. Manual Generate Now and Discover Now remain available.
| Job | Manual/default trigger | Optional prior schedule (not approved) |
|---|---|---|
| Content discovery | Discover Now | 06:00 |
| Extraction | After discovery/import | 06:15 illustrative |
| Knowledge generation | Generate Now / after extraction | 06:30 illustrative |
| Validation and quiz | After generation | Event-driven |
| Recommendations | Feed request | On demand |
| Topic discovery | Manual | Weekly |
| Review queue | On app open | Daily if useful |
| Notifications | Off | 08:00 opt-in |
| Backup | Manual | 23:00 |
Do not use independent fixed-time extraction/generation if predecessor incomplete. A single pipeline job with dependency ordering is simpler. If owner later approves, consider APScheduler or OS scheduler, timezone, explicit enable switch, missed-run policy, single-worker lease, retries, logs, cancellation and manual run. Do not create ChatGPT automations. Daily reminders can be device-local; no backend daemon needed for offline reading.

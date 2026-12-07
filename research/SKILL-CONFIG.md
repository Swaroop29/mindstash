# Skill configuration
Status: project-level instruction mode configured, not account-wide installation. Use AGENTS.md to route skills. Reviewed upstream primary instruction files (content inspected; references and executable dependencies not comprehensively audited). Blob IDs identify reviewed content, not installable package versions.
| Source | Reviewed file | Git blob |
|---|---|---|
| anthropics/skills | skills/frontend-design/SKILL.md | a5333457c414d20d625f307df945842c0952ecc3 |
| expo/skills | plugins/expo/skills/expo-native-ui/SKILL.md | 8d18f89a9f9074f9c24809cb6f5d29ab6676f635 |
| expo/skills | plugins/expo/skills/expo-design-system/SKILL.md | dd3da25db22e56b5884b7813d5246f08d39b6f2e |
| expo/skills | plugins/expo/skills/expo-animation/SKILL.md | 4fd970800ec372cbd926d80481d30d0eefc61a18 |
| obra/superpowers | skills/test-driven-development/SKILL.md | 46838cc9e893c06259e3bdad0fc2425b36242f15 |
| obra/superpowers | skills/systematic-debugging/SKILL.md | 62fc752aaef59a8bbed5d305f4cadc60f8ae07ed |
| pbakaus/impeccable | plugin/skills/impeccable/SKILL.md | cadd9be3f1ec63ca182645aa6ea29db858d56e48 |
| multica-ai/andrej-karpathy-skills | skills/karpathy-guidelines/SKILL.md | 6a62d0441753157ca6ca50479e490c2948033adb |
## Selection and precedence
Project rules and user scope first, then Karpathy for all changes, engineering for implementation/debugging, UI for visual work, knowledge for AI/content. Expo guidance is primary for native UI; Anthropic informs aesthetic direction and Impeccable informs critique. Do not run Impeccable's launcher (may download binary) or unpinned npm commands without separate dependency review. Do not import entire overlapping suites. Use official FastAPI, SQLite, Ollama and testing documentation at feature time. Other registry entries are candidates, not configured. Native ChatGPT installation is not verified; repository instructions can be read manually and compatible agents can discover local skills. No app code or runtime tools installed.

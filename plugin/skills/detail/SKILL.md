---
name: detail
description: Shows the details of a catalog design pattern (when to use, benefits, drawbacks, use cases, relationships). Use when the user asks to explain, detail, or "what is" a specific pattern by name or id.
argument-hint: "[pattern name or id]"
---

Detail the pattern: $ARGUMENTS

1. Try `get_pattern_details` from the `design-patterns` MCP with `patternId` as the kebab-case name (e.g. "Circuit Breaker" → `circuit-breaker`).
2. If it does not exist, call `search_patterns` with the name, pick the best result and repeat step 1. If more than one candidate is plausible, list them and ask which one the user wants.
3. Answer in English: what it solves, when to use it, benefits, drawbacks, use cases and related patterns (with `id`).
4. Show code examples only if they come from the catalog details. Do not invent code and present it as from the catalog.

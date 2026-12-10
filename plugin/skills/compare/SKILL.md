---
name: compare
description: Compares two or three design patterns side by side (when to choose each, trade-offs, relationships). Use when the user asks "X or Y", "difference between X and Y", or hesitates between patterns.
argument-hint: "[pattern A] [pattern B] [optional pattern C]"
---

Compare the patterns: $ARGUMENTS

1. For each pattern named, resolve its id (`get_pattern_details`; if that fails, `search_patterns` with the name) in the `design-patterns` MCP.
2. Answer in English with a table: problem solved, when to use, benefits, costs, complexity. Then give the decisive difference and a practical rule of thumb for choosing.
3. If the patterns are related in the catalog (relationships field), say how: one uses the other, one replaces the other, etc.
4. If a name does not exist in the catalog, say which one and continue with the rest.

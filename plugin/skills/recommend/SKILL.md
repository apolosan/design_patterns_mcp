---
name: recommend
description: Recommends design patterns for an architecture or code problem using the design-patterns MCP catalog. Use when the user describes a design problem, asks "which pattern to use", "design pattern for", or compares architectural approaches.
argument-hint: "[problem description] [optional language]"
---

Recommend design patterns for: $ARGUMENTS

1. Call the `find_patterns` tool of the `design-patterns` MCP server with `query` = the described problem (keep technical terms). Use `limit` 5 and, if the user named a language, `language`.
2. For the top 2 or 3 results, call `get_pattern_details` with the returned `patternId`.
3. Answer in English, in this format:
   - **Main recommendation**: name, `id`, why it fits the described problem.
   - **Alternatives**: 1 to 2 patterns, with the decisive difference between them.
   - **Trade-offs**: benefits and costs of the main pattern, taken from the details.
   - **How to apply here**: 3 to 5 steps tied to the user's code or context.
4. If the best result's score is low or no pattern fits, say so instead of forcing a recommendation.
5. If the `design-patterns` MCP tools are not available, tell the user to check `/mcp` and do not invent catalog patterns.

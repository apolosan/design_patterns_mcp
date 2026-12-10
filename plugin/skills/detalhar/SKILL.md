---
name: detalhar
description: Mostra os detalhes de um design pattern do catálogo (quando usar, benefícios, desvios, casos de uso, relações). Use quando o usuário pedir para explicar, detalhar ou "o que é" um pattern específico pelo nome ou id.
argument-hint: "[nome ou id do pattern]"
---

Detalhe o pattern: $ARGUMENTS

1. Tente `get_pattern_details` do MCP `design-patterns` com `patternId` em kebab-case do nome (ex.: "Circuit Breaker" → `circuit-breaker`).
2. Se não existir, chame `search_patterns` com o nome, escolha o melhor resultado e repita o passo 1. Se houver mais de um candidato plausível, liste-os e pergunte qual o usuário quer.
3. Responda em português: o que resolve, quando usar, benefícios, desvantagens, casos de uso e patterns relacionados (com `id`).
4. Mostre exemplos de código só se vierem dos detalhes do catálogo. Não invente código como se fosse do catálogo.

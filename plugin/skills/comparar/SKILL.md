---
name: comparar
description: Compara dois ou três design patterns lado a lado (quando escolher cada um, trade-offs, relações). Use quando o usuário perguntar "X ou Y", "diferença entre X e Y" ou hesitar entre patterns.
argument-hint: "[pattern A] [pattern B] [pattern C opcional]"
---

Compare os patterns: $ARGUMENTS

1. Para cada pattern citado, resolva o id (`get_pattern_details`; se falhar, `search_patterns` com o nome) no MCP `design-patterns`.
2. Responda em português com uma tabela: problema que resolve, quando usar, benefícios, custos, complexidade. Depois, a diferença decisiva e uma regra prática de escolha.
3. Se os patterns se relacionam no catálogo (campo de relações), diga como: um usa o outro, um substitui o outro, etc.
4. Se algum nome não existir no catálogo, diga qual e siga com os demais.

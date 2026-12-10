---
name: recomendar
description: Recomenda design patterns para um problema de arquitetura ou código usando o catálogo do MCP design-patterns. Use quando o usuário descrever um problema de design, pedir "qual pattern usar", "padrão de projeto para", ou comparar abordagens de arquitetura.
argument-hint: "[descrição do problema] [linguagem opcional]"
---

Recomende design patterns para: $ARGUMENTS

1. Chame a tool `find_patterns` do servidor MCP `design-patterns` com `query` = o problema descrito (em inglês rende melhor; mantenha os termos técnicos). Use `limit` 5 e, se o usuário citou uma linguagem, `language`.
2. Para os 2 ou 3 melhores resultados, chame `get_pattern_details` com o `patternId` retornado.
3. Responda em português, no formato:
   - **Recomendação principal**: nome, `id`, por que se encaixa no problema descrito.
   - **Alternativas**: 1 a 2 patterns, com a diferença decisiva entre eles.
   - **Trade-offs**: benefícios e custos do pattern principal, tirados dos detalhes.
   - **Como aplicar aqui**: 3 a 5 passos ligados ao código ou contexto do usuário.
4. Se a pontuação do melhor resultado for baixa ou nenhum pattern servir, diga isso em vez de forçar uma recomendação.
5. Se as tools do MCP `design-patterns` não estiverem disponíveis, avise o usuário para checar `/mcp` e não invente patterns do catálogo.

import { describe, it, expect } from 'vitest';
import { EmbeddingServiceHealthCheck } from '../../src/health/embedding-service-health-check.js';
import { HealthStatus } from '../../src/health/types.js';
import type { EmbeddingServiceAdapter } from '../../src/adapters/embedding-service-adapter.js';

/** Rastreia: plano R2 — sem o modelo, a busca cai para léxico e o health precisa dizer isso (hoje só há console.warn). */
type Strategy = { name: string; model: string; dimensions: number } | null;
const adapter = (strategy: Strategy, ready = true): EmbeddingServiceAdapter =>
  ({
    isReady: () => Promise.resolve(ready),
    generateEmbedding: () => Promise.resolve([0.1, 0.2, 0.3]),
    getStrategyInfo: () => strategy,
    getCircuitBreakerStats: () => ({}),
  }) as unknown as EmbeddingServiceAdapter;

describe('EmbeddingServiceHealthCheck', () => {
  it('HEALTHY quando o modelo transformers está em uso', async () => {
    const r = await new EmbeddingServiceHealthCheck(adapter({ name: 'transformers-js', model: 'm', dimensions: 384 })).check();
    expect(r.status).toBe(HealthStatus.HEALTHY);
  });

  it('DEGRADED, com explicação, quando só o fallback simple-hash está disponível', async () => {
    const r = await new EmbeddingServiceHealthCheck(adapter({ name: 'simple-hash', model: 'h', dimensions: 384 })).check();
    expect(r.status).toBe(HealthStatus.DEGRADED);
    expect(r.message).toMatch(/fallback|lexical|degraded/i);
  });

  it('UNHEALTHY quando o serviço não está pronto', async () => {
    const r = await new EmbeddingServiceHealthCheck(adapter(null, false)).check();
    expect(r.status).toBe(HealthStatus.UNHEALTHY);
  });
});

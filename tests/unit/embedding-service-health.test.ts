import { describe, it, expect } from 'vitest';
import { EmbeddingServiceHealthCheck } from '../../src/health/embedding-service-health-check.js';
import { HealthStatus } from '../../src/health/types.js';
import type { EmbeddingServiceAdapter } from '../../src/adapters/embedding-service-adapter.js';

/** Traces: plan R2 — without the model, search falls back to lexical and health must say so (today there is only a console.warn). */
type Strategy = { name: string; model: string; dimensions: number } | null;
const adapter = (strategy: Strategy, ready = true): EmbeddingServiceAdapter =>
  ({
    isReady: () => Promise.resolve(ready),
    generateEmbedding: () => Promise.resolve([0.1, 0.2, 0.3]),
    getStrategyInfo: () => strategy,
    getCircuitBreakerStats: () => ({}),
  }) as unknown as EmbeddingServiceAdapter;

describe('EmbeddingServiceHealthCheck', () => {
  it('HEALTHY when the transformers model is in use', async () => {
    const r = await new EmbeddingServiceHealthCheck(adapter({ name: 'transformers-js', model: 'm', dimensions: 384 })).check();
    expect(r.status).toBe(HealthStatus.HEALTHY);
  });

  it('DEGRADED, with an explanation, when only the simple-hash fallback is available', async () => {
    const r = await new EmbeddingServiceHealthCheck(adapter({ name: 'simple-hash', model: 'h', dimensions: 384 })).check();
    expect(r.status).toBe(HealthStatus.DEGRADED);
    expect(r.message).toMatch(/fallback|lexical|degraded/i);
  });

  it('UNHEALTHY when the service is not ready', async () => {
    const r = await new EmbeddingServiceHealthCheck(adapter(null, false)).check();
    expect(r.status).toBe(HealthStatus.UNHEALTHY);
  });
});

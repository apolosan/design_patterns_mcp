import { describe, it, expect } from 'vitest';
import { applyModelEnv, type TransformersEnv } from '../../src/strategies/embedding-strategy.js';

/** Traces: plan R2 — the plugin bundles the model and must not depend on a runtime download. */
const freshEnv = (): TransformersEnv => ({ allowRemoteModels: true, allowLocalModels: false, localModelPath: '/models/' });

describe('applyModelEnv', () => {
  it('with PATTERNS_MODEL_DIR uses the local model and blocks downloads', () => {
    const env = freshEnv();
    applyModelEnv(env, '/plugin/models');
    expect(env).toMatchObject({ localModelPath: '/plugin/models', allowLocalModels: true, allowRemoteModels: false });
  });

  it('without PATTERNS_MODEL_DIR (or empty) keeps the default behavior', () => {
    for (const dir of [undefined, '']) {
      const env = freshEnv();
      applyModelEnv(env, dir);
      expect(env).toEqual(freshEnv());
    }
  });
});

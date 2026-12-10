import { describe, it, expect } from 'vitest';
import { applyModelEnv, type TransformersEnv } from '../../src/strategies/embedding-strategy.js';

/** Rastreia: plano R2 — plugin embute o modelo e não pode depender de download em runtime. */
const freshEnv = (): TransformersEnv => ({ allowRemoteModels: true, allowLocalModels: false, localModelPath: '/models/' });

describe('applyModelEnv', () => {
  it('com PATTERNS_MODEL_DIR usa o modelo local e bloqueia download', () => {
    const env = freshEnv();
    applyModelEnv(env, '/plugin/models');
    expect(env).toMatchObject({ localModelPath: '/plugin/models', allowLocalModels: true, allowRemoteModels: false });
  });

  it('sem PATTERNS_MODEL_DIR (ou vazio) mantém o comportamento padrão', () => {
    for (const dir of [undefined, '']) {
      const env = freshEnv();
      applyModelEnv(env, dir);
      expect(env).toEqual(freshEnv());
    }
  });
});

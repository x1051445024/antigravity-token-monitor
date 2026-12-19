import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStepCost, normalizeModel } from './pricing.mjs';

test('normalizes Gemini Helium variants and calculates standard cost', () => {
  for (const raw of ['gemini-helium-high', 'gemini-helium-xhigh', 'Gemini Helium (High)']) {
    const norm = normalizeModel(raw);
    assert.equal(norm.modelKey, 'gemini-helium');
    assert.equal(norm.displayName, 'Gemini Helium');
    assert.equal(norm.isOrchestrator, false);
  }

  const orch = normalizeModel('Orchestrator (Helium)');
  assert.equal(orch.modelKey, 'gemini-helium');
  assert.equal(orch.displayName, 'Helium (Plan)');
  assert.equal(orch.isOrchestrator, true);

  const cost = calculateStepCost('gemini-helium', 1_000_000, 1_000_000, 1_000_000, '2026-12-19');
  assert.equal(cost.priced, true);
  assert.equal(cost.inputUsd, 1.50);
  assert.equal(cost.cacheUsd, 0.075);
  assert.equal(cost.outputUsd, 7.50);
  assert.ok(Math.abs(cost.totalUsd - 9.075) < 1e-9);
});

test('matches Gemini 3.1 Flash-Lite before generic Flash-Lite rule', () => {
  for (const raw of ['gemini-3.1-flash-lite', 'Gemini 3.1 Flash-Lite', 'model_placeholder_m50']) {
    const norm = normalizeModel(raw);
    assert.equal(norm.modelKey, 'gemini-3.1-flash-lite');
  }
  const cost = calculateStepCost('gemini-3.1-flash-lite', 1_000_000, 1_000_000, 1_000_000, '2026-12-19');
  assert.equal(cost.priced, true);
  assert.equal(cost.inputUsd, 0.25);
  assert.equal(cost.cacheUsd, 0.025);
  assert.equal(cost.outputUsd, 1.50);

  assert.equal(normalizeModel('model_placeholder_m198').modelKey, 'gemini-3.5-flash-lite');
  assert.equal(normalizeModel('gemini-3.5-flash-lite').modelKey, 'gemini-3.5-flash-lite');
});

test('normalizes Antigravity MODEL_PLACEHOLDER_Mxxx IDs', () => {
  const cases = [
    ['model_placeholder_m532', 'gemini-4-neon', false, false],
    ['model_placeholder_m533', 'gemini-4-neon', false, false],
    ['model_placeholder_m537', 'gemini-4-neon', false, true],
    ['model_placeholder_m525', 'gemini-4-hydrogen', false, false],
    ['model_placeholder_m531', 'gemini-4-hydrogen', false, false],
    ['model_placeholder_m578', 'gemini-4-hydrogen', false, false],
    ['model_placeholder_m669', 'gemini-4-hydrogen', true, false],
    ['model_placeholder_m670', 'gemini-4-carbon', false, false],
    ['model_placeholder_m667', 'gemini-4-carbon', false, true],
    ['model_placeholder_m427', 'gemini-4-carbon', false, false],
    ['model_placeholder_m104', 'gemini-4-carbon', false, false],
    ['model_placeholder_m668', 'gemini-4-argon', false, true],
    ['model_placeholder_m681', 'gemini-4-argon', false, true],
    ['model_placeholder_m417', 'gemini-4-argon', false, false],
    ['model_placeholder_m105', 'gemini-4-argon', false, false],
    ['model_placeholder_m318', 'gemini-3.8-flash', false, false],
    ['model_placeholder_m322', 'gemini-3.8-flash', false, false],
    ['model_placeholder_m37', 'gemini-3.8-flash', false, false],
    ['model_placeholder_m400', 'claude-opus-5-5', false, false],
    ['model_placeholder_m401', 'claude-opus-5-5', false, false],
    ['model_placeholder_m402', 'claude-opus-5-5', false, false],
    ['model_placeholder_m403', 'claude-sonnet-5-5', false, false],
    ['model_placeholder_m404', 'claude-sonnet-5-5', false, false],
    ['model_placeholder_m405', 'claude-sonnet-5-5', false, false],
    ['gemini-4-hydrogen-tiered-high', 'gemini-4-hydrogen', false, false],
    ['gemini-pro-orchestrator-neon', 'gemini-4-neon', false, true],
    ['gemini-pro-orchestrator', 'gemini-4-argon', false, true],
    ['gemini-flash-worker-agy', 'gemini-4-hydrogen', true, false]
  ];

  for (const [raw, expectedKey, expectedWorker, expectedOrch] of cases) {
    const norm = normalizeModel(raw);
    assert.equal(norm.modelKey, expectedKey, `modelKey mismatch for ${raw}`);
    assert.equal(norm.isWorker, expectedWorker, `isWorker mismatch for ${raw}`);
    assert.equal(norm.isOrchestrator, expectedOrch, `isOrchestrator mismatch for ${raw}`);
  }
});

test('enforces token boundaries on placeholder IDs to avoid false positives', () => {
  assert.equal(normalizeModel('custom-room500').modelKey, 'unknown');
  assert.equal(normalizeModel('model_placeholder_m500').modelKey, 'unknown');
  assert.equal(normalizeModel('foo-m370-bar').modelKey, 'unknown');
});

test('applies dated and prompt-tier pricing rules', () => {
  const argonBefore = calculateStepCost('gemini-4-argon', 1_000_000, 0, 0, '2026-11-30');
  const argonAfter = calculateStepCost('gemini-4-argon', 1_000_000, 0, 0, '2026-12-01');
  assert.equal(argonBefore.inputUsd, 2.00);
  assert.equal(argonAfter.inputUsd, 4.00);

  const flashBefore = calculateStepCost('gemini-3.8-flash', 1_000_000, 0, 0, '2026-12-31');
  const flashAfter = calculateStepCost('gemini-3.8-flash', 1_000_000, 0, 0, '2027-01-01');
  assert.equal(flashBefore.inputUsd, 0.75);
  assert.equal(flashAfter.inputUsd, 1.50);

  const proLow = calculateStepCost('gemini-3.1-pro', 200_000, 0, 0, '2026-12-19');
  const proHigh = calculateStepCost('gemini-3.1-pro', 200_001, 0, 0, '2026-12-19');
  assert.equal(proLow.rate.input, 2.00);
  assert.equal(proHigh.rate.input, 4.00);
});

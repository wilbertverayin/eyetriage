import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runTriage, NO_RESPONSE_ERROR, type RunTriageSteps } from './run-triage.ts';

function record(overrides: Partial<RunTriageSteps<string>> = {}) {
  const calls: string[] = [];
  const processing: boolean[] = [];
  const steps: RunTriageSteps<string> = {
    hasRecentlyRead: () => true,
    hasConsent: true,
    setIsProcessing: (value) => processing.push(value),
    onTriageResult: (result) => calls.push(`result:${JSON.stringify(result)}`),
    onReadExpired: () => calls.push('read-expired'),
    onConsentMissing: () => calls.push('consent-missing'),
    analyse: async () => {
      calls.push('analyse');
      return 'Urgent';
    },
    ...overrides,
  };
  return { steps, calls, processing };
}

test('expired read window reopens the notes and never shows the run as in progress', async () => {
  const { steps, calls, processing } = record({ hasRecentlyRead: () => false });
  await runTriage(steps);
  assert.deepEqual(processing, []);
  assert.deepEqual(calls, ['read-expired']);
});

test('missing consent stops the run without showing it as in progress', async () => {
  const { steps, calls, processing } = record({ hasConsent: false });
  await runTriage(steps);
  assert.deepEqual(processing, []);
  assert.deepEqual(calls, ['consent-missing']);
});

test('a run shows progress, clears the old result, then delivers the new one', async () => {
  const { steps, calls, processing } = record();
  await runTriage(steps);
  assert.deepEqual(calls, ['result:null', 'analyse', 'result:"Urgent"']);
  assert.deepEqual(processing, [true, false]);
});

test('a failed request ends the run with an error result', async () => {
  const { steps, calls, processing } = record({ analyse: () => Promise.reject(new Error('offline')) });
  await runTriage(steps);
  assert.deepEqual(calls, ['result:null', `result:${JSON.stringify({ error: NO_RESPONSE_ERROR })}`]);
  assert.deepEqual(processing, [true, false]);
});

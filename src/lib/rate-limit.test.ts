import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRateLimit, resetRateLimits } from './rate-limit.ts';

const rules = [
  { limit: 2, windowMs: 1000 },
  { limit: 3, windowMs: 10_000 },
];

test('allows up to the limit, then asks to wait', () => {
  resetRateLimits();
  assert.equal(checkRateLimit('a', rules, 0), 0);
  assert.equal(checkRateLimit('a', rules, 100), 0);
  assert.equal(checkRateLimit('a', rules, 200), 1);
  // Other IPs are not affected.
  assert.equal(checkRateLimit('b', rules, 200), 0);
});

test('short window resets, long window still applies', () => {
  resetRateLimits();
  checkRateLimit('a', rules, 0);
  checkRateLimit('a', rules, 100);
  assert.equal(checkRateLimit('a', rules, 1500), 0);
  assert.equal(checkRateLimit('a', rules, 3000), 7);
  assert.equal(checkRateLimit('a', rules, 10_001), 0);
});

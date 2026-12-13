import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionTokenValue, verifySessionToken } from '../src/lib/auth';

test('createSessionTokenValue produces a verifiable signed token and rejects tampered tokens', () => {
  const token = createSessionTokenValue();
  assert.equal(verifySessionToken(token), true);
  assert.equal(verifySessionToken(`${token}x`), false);
  assert.equal(verifySessionToken('invalid'), false);
  assert.equal(verifySessionToken(undefined), false);
});

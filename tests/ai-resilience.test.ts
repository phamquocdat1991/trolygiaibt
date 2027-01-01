import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeOpaqueKey,
  isValidGoogleAiApiKey,
  createGoogleAiClient,
} from '../src/lib/aiClientFactory.ts';
import {
  getFallbackModels,
  normalizeModelId,
  modelSupportsThinking,
} from '../src/lib/models.ts';
import { parseApiError } from '../src/lib/errors.ts';

test('normalizeOpaqueKey trims valid keys and rejects invalid ones', () => {
  assert.equal(normalizeOpaqueKey('  test-opaque-key-123  '), 'test-opaque-key-123');
  assert.equal(isValidGoogleAiApiKey('valid-key-999'), true);
  assert.equal(isValidGoogleAiApiKey(''), false);
  assert.equal(isValidGoogleAiApiKey('short'), false);
  assert.equal(isValidGoogleAiApiKey('bad key with space'), false);
  assert.equal(isValidGoogleAiApiKey('bad\nkey-123'), false);
  assert.equal(isValidGoogleAiApiKey('a'.repeat(4097)), false);
});

test('createGoogleAiClient rejects empty or invalid keys before loading SDK', async () => {
  await assert.rejects(() => createGoogleAiClient(''), /KEY_EMPTY/);
  await assert.rejects(() => createGoogleAiClient('   '), /KEY_EMPTY/);
  await assert.rejects(() => createGoogleAiClient('has space 123'), /KEY_WHITESPACE_OR_CONTROL/);
});

test('fallback chain uses Stable/GA models and normalizes deprecated IDs', () => {
  const chain = getFallbackModels('gemini');
  assert.deepEqual(chain, [
    'gemini-3.8-flash',
    'gemini-3.6-flash',
    'gemini-3.5-flash-lite',
  ]);
  for (const legacy of [
    '',
    'gemini-2.0-flash',
    'gemini-2.5-flash',
    'gemini-3.7-flash',
    'gemini-3.5-flash',
    'gemini-3-flash-preview',
  ]) {
    assert.equal(normalizeModelId(legacy, 'gemini'), 'gemini-3.8-flash');
  }
  assert.equal(normalizeModelId('gemini-3.6-flash', 'gemini'), 'gemini-3.6-flash');
  assert.equal(modelSupportsThinking('gemini-3.8-flash'), true);
  assert.equal(modelSupportsThinking('gemini-3.5-flash-lite'), false);
});

test('parseApiError classifies fatal vs retryable API errors accurately', () => {
  assert.equal(parseApiError(new Error('HTTP 401 API_KEY_INVALID')).type, 'INVALID_API_KEY');
  assert.equal(parseApiError(new Error('403 PERMISSION_DENIED')).type, 'PERMISSION_DENIED');
  assert.equal(parseApiError(new Error('429 RESOURCE_EXHAUSTED quota')).type, 'RATE_LIMIT');
  assert.equal(parseApiError(new Error('503 Service Unavailable')).type, 'MODEL_OVERLOADED');
  assert.equal(parseApiError(new Error('504 deadline_exceeded')).type, 'MODEL_OVERLOADED');
  assert.equal(parseApiError(new Error('404 model not found')).type, 'MODEL_NOT_FOUND');
  assert.equal(parseApiError(new Error('Request aborted by user')).type, 'SERVER_ERROR');
});

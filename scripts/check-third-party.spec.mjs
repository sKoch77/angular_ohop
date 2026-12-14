import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('UC-003 BR-001: check script records compatible and unsupported library states', () => {
  const script = readFileSync(new URL('./check-third-party.mjs', import.meta.url), 'utf8');

  assert.match(script, /Unsupported libraries stay visible/);
  assert.match(script, /does not declare Angular/);
  assert.match(script, /compatibility could not be determined/);
});

test('UC-003 BR-002: development tooling is classified as a third-party library', () => {
  const script = readFileSync(new URL('./check-third-party.mjs', import.meta.url), 'utf8');

  assert.match(script, /isDevelopmentTooling/);
  assert.match(script, /Development tooling follows Angular compatibility/i);
  assert.ok(manifest.devDependencies?.['typescript']);
  assert.ok(manifest.devDependencies?.['jasmine-core']);
});

test('UC-003 Step 6: the verification script runs build, tests and lint', () => {
  assert.equal(
    manifest.scripts?.['verify:third-party'],
    'npm run build && npm test -- --watch=false --browsers=ChromeHeadless && npm run lint'
  );
});

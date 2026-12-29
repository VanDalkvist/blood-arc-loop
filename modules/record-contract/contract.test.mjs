import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { installedReference, probe } from './index.mjs';
const reference = await installedReference();
const cases = JSON.parse(await readFile(new URL('../../fixtures/record-contract.json', import.meta.url), 'utf8'));
for (const fixture of cases) test(fixture.id, () => {
  const observed = probe(reference, fixture.input);
  assert.equal(observed.outcome, fixture.outcome);
  if (fixture.outcome === 'accepted') assert.equal(observed.sha256, fixture.sha256);
  else assert.equal(observed.code, fixture.code);
});

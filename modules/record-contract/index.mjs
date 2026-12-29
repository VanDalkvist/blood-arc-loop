import { readFile } from 'node:fs/promises';

// Source-level research only. Arc Loop does not export the records module as a public SDK.
export async function installedReference() {
  const base = new URL('../../.agent-tools/node_modules/arc-loop/', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('package.json', base), 'utf8'));
  if (manifest.version !== '0.41.1') throw Error('This historical baseline requires Arc Loop 0.41.1; record a new experiment for a later version.');
  return import(new URL('dist/modules/records/index.js', base));
}
export function probe(reference, input) {
  const raw = typeof input === 'string' ? Buffer.from(input, 'utf8') : Buffer.from(input.hex, 'hex');
  try {
    const parsed = reference.parse(raw);
    return {outcome:'accepted', canonical:reference.bytes(parsed), sha256:reference.digest(parsed)};
  } catch (error) {
    return {outcome:'rejected', code:error.code ?? error.name};
  }
}

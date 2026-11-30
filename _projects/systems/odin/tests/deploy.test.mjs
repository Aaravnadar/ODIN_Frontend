import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../../', import.meta.url);
const config = readFileSync(new URL('assets/js/api/config.js', root), 'utf8');

// The addresses config.js gives pythonURI, in the file's order: for localhost, then for the deployed site.
function backendAddresses() {
  const block = config.match(/export var pythonURI;\n([\s\S]*?)\n}\n/);
  assert.ok(block, 'config.js no longer sets pythonURI the way this test reads it');
  assert.match(block[1], /^if \(location\.hostname === "localhost" \|\| location\.hostname === "127\.0\.0\.1"\) \{/);
  return [...block[1].matchAll(/pythonURI = "([^"]+)";/g)].map((match) => match[1]);
}

test('config.js names one backend for localhost and one for the deployed site', () => {
  assert.equal(backendAddresses().length, 2);
});

test('the deployed site asks the ODIN backend, over https', () => {
  assert.equal(backendAddresses()[1], 'https://odin-api.opencodingsociety.com');
});

test('localhost still asks the backend on 8587', () => {
  assert.equal(backendAddresses()[0], 'http://localhost:8587');
});

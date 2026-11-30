import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../../', import.meta.url);
const config = readFileSync(new URL('assets/js/api/config.js', root), 'utf8');

// The addresses config.js gives pythonURI, in the file's order: for localhost, then for the
// deployed site. config.js is the template's file, so a new layout of these lines is reported
// as that, not as a wrong address.
function backendAddresses() {
  const block = config.match(/export var pythonURI;\n([\s\S]*?)\n}\n/);
  assert.ok(block, 'config.js no longer sets pythonURI the way this test reads it');
  assert.match(block[1], /^if \(location\.hostname === "localhost" \|\| location\.hostname === "127\.0\.0\.1"\) \{/,
    'config.js no longer tells localhost from the deployed site the way this test reads it');
  const addresses = [...block[1].matchAll(/pythonURI = "([^"]+)";/g)].map((match) => match[1]);
  assert.equal(addresses.length, 2, 'config.js no longer gives pythonURI one address for localhost and one for the deployed site');
  return addresses;
}

test('the deployed site asks the ODIN backend, over https', () => {
  assert.equal(backendAddresses()[1], 'https://odin-api.opencodingsociety.com');
});

test('localhost asks the backend on 8587', () => {
  assert.equal(backendAddresses()[0], 'http://localhost:8587');
});

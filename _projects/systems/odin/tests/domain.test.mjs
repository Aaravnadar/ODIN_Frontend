import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

test('the CNAME file holds the site\'s address and nothing else', () => {
  assert.equal(read('CNAME'), 'odin.opencodingsociety.com\n');
});

test('the pages workflow builds for the root of the address when a CNAME file is there', () => {
  // With a custom domain the site is served from /, not from /ODIN_Frontend/. The workflow
  // decides that from the CNAME file, so the file and this step have to stay together.
  const workflow = read('.github/workflows/jekyll-gh-pages.yml');
  const step = workflow.match(/if \[ -f "CNAME" \]; then\n\s+BASEURL=""/);
  assert.ok(step, 'the workflow no longer empties the baseurl for a CNAME file');
  assert.match(workflow, /jekyll build --config _config\.yml,_config\.override\.yml/);
});

test('localhost keeps the repository name in its address', () => {
  assert.match(read('_config.yml'), /^baseurl: "\/ODIN_Frontend"\s*$/m);
});

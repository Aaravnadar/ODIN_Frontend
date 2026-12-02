import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// The address itself is set in the repository's settings, under Pages, which no test can
// read. GitHub does not read the CNAME file for a site its workflow builds: the file is there
// for the workflow, and its content only says which address the setting should have.
test('the CNAME file names the address the site is served at, and nothing else', () => {
  assert.equal(read('CNAME'), 'odin.opencodingsociety.com\n');
});

test('the pages workflow builds for the root of the address when a CNAME file is there', () => {
  // With a custom domain the site is served from /, not from /ODIN_Frontend/. The workflow
  // decides that from the CNAME file, so the file and these steps have to stay together.
  const workflow = read('.github/workflows/jekyll-gh-pages.yml');
  assert.match(workflow, /if \[ -f "CNAME" \]; then\n\s+BASEURL=""/, 'the workflow does not empty the baseurl for a CNAME file');
  assert.match(workflow, /echo "baseurl: \\"\$BASEURL\\"" > _config\.override\.yml/, 'the workflow does not write the baseurl it worked out');
  assert.match(workflow, /jekyll build --config _config\.yml,_config\.override\.yml/, 'the build does not read the baseurl the workflow wrote');
});

test('localhost has the repository name in its address', () => {
  // Only the workflow empties the baseurl. An empty one here would move localhost to / too.
  assert.match(read('_config.yml'), /^baseurl: "\/ODIN_Frontend"\s*$/m);
});

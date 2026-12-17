import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { SYNC_PATH, showResources } from '../js/admin-resources.js';
import { NEWS_TAB, RESOURCES_PATH, headlines, safeLink, shown, start } from '../js/vr-news.js';
import { fakeDocument, h } from './fake-dom.mjs';

const kit = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, kit), 'utf8');
const words = read('data/ui.yml');
const has = (section, key) => new RegExp(`^  ${key}: "`, 'm').test(words.split(new RegExp(`^${section}:$`, 'm'))[1].split(/^\S/m)[0]);
const usedWords = (script) => [...new Set([...script.matchAll(/\bsay\.([a-z_]+)/g)].map((match) => match[1]))];

// Each word is its own name, so a test can look for it
const say = Object.fromEntries(['loading', 'offline', 'retry', 'list_title', 'source_before', 'source_after', 'nothing_yet', 'failed',
  'latest', 'read_article', 'more_title', 'sync_title', 'sync_about', 'sync_run', 'sync_running', 'sync_failed'].map((key) => [key, key]));
say.sync_done = 'found {found} added {added}';
say.latest_from = 'latest from {source}';

const SOURCE = { name: 'Example News', url: 'https://example.org/news/' };
const ITEMS = [
  { id: 3, title: 'Third story', url: 'https://example.org/c' },
  { id: 2, title: 'Second story', url: 'https://example.org/b' },
  { id: 1, title: 'First story', url: 'https://example.org/a' },
];
const ok = (resources) => ({ status: 200, body: { source: SOURCE, resources } });
const settled = () => new Promise((done) => { setImmediate(done); });

// The headlines' section for one answer from the backend, in a page of its own
async function page([answer]) {
  const mount = h('div');
  const part = headlines(fakeDocument(mount), answer?.body, say, { title: 'list_title' });
  if (part) mount.append(part);
  return { mount, calls: [RESOURCES_PATH], part };
}

test('only a full https address counts as a link', () => {
  assert.equal(safeLink('https://example.org/a'), 'https://example.org/a');
  for (const bad of ['http://example.org/a', 'javascript:alert(1)', '/a', '', null, 5]) assert.equal(safeLink(bad), null);
});

test('an item with no title or no safe link is left out, and the order is kept', () => {
  const mixed = [ITEMS[0], { id: 3, title: '', url: 'https://example.org/c' }, { id: 4, title: 'Odd', url: 'javascript:alert(1)' }, null, ITEMS[1]];
  assert.deepEqual(shown(mixed).map((item) => item.id), [3, 2]);
});

// The links of the page that have this class, which are the headline cards
const cards = (mount, name) => mount.byTag('a').filter((link) => link.getAttribute('class') === name);
const part = (card, name) => card.byTag('span').find((span) => span.getAttribute('class') === name)?.textContent;

test('the newest headline is the featured card and the others are cards in a grid, in order', async () => {
  const { mount, calls } = await page([ok(ITEMS)]);
  assert.deepEqual(calls, [RESOURCES_PATH]);
  const [featured, ...others] = [...cards(mount, 'ocs__hub-card'), ...cards(mount, 'ocs__nav-card')];
  assert.equal(cards(mount, 'ocs__hub-card').length, 1);
  assert.equal(part(featured, 'ocs__hub-card-title'), 'Third story');
  assert.equal(part(featured, 'ocs__nav-card-kicker'), 'latest from Example News');
  assert.equal(featured.getAttribute('href'), 'https://example.org/c');
  assert.deepEqual(others.map((card) => part(card, 'ocs__nav-card-title')), ['Second story', 'First story']);
  assert.deepEqual(others.map((card) => card.getAttribute('href')), ['https://example.org/b', 'https://example.org/a']);
  for (const card of [featured, ...others]) {
    assert.equal(card.getAttribute('target'), '_blank');
    assert.equal(card.getAttribute('rel'), 'noopener noreferrer');
  }
  const grid = mount.querySelectorAll('[role="list"]')[0];
  assert.equal(grid.getAttribute('class'), 'ocs__nav-grid ocs__nav-grid--in-card');
  assert.equal(grid.querySelectorAll('[role="listitem"]').length, 2);
  assert.equal(mount.byTag('h3')[0].textContent, 'more_title');
});

test('the page names the source with a link, and leaves the link out when it is not safe', async () => {
  const { mount } = await page([ok(ITEMS)]);
  const source = mount.byTag('p')[0].byTag('a')[0];
  assert.equal(source.textContent, 'Example News');
  assert.equal(source.getAttribute('href'), SOURCE.url);
  const unsafe = await page([{ status: 200, body: { source: { name: 'Odd', url: 'http://example.org/' }, resources: ITEMS } }]);
  assert.equal(unsafe.mount.byTag('p').filter((p) => p.byTag('a').length > 0).length, 0);
  assert.equal(cards(unsafe.mount, 'ocs__hub-card').length + cards(unsafe.mount, 'ocs__nav-card').length, 3);
});

test('one headline is only the featured card, and a missing source name still reads well', async () => {
  const { mount } = await page([{ status: 200, body: { resources: [ITEMS[0]] } }]);
  const [featured] = cards(mount, 'ocs__hub-card');
  assert.equal(part(featured, 'ocs__nav-card-kicker'), 'latest');
  assert.equal(cards(mount, 'ocs__nav-card').length, 0);
  assert.equal(mount.byTag('h3').length, 0);
  assert.equal(mount.querySelectorAll('[role="list"]').length, 0);
});

test('no headlines, or an answer without them, gives nothing to show', async () => {
  for (const answer of [ok([]), { status: 200, body: {} }, { status: 200, body: null }]) assert.equal((await page([answer])).part, null);
});

test('the preview shows only the newest few, with no featured card, and its button after them', async () => {
  const mount = h('div');
  const document = fakeDocument(mount);
  const more = h('button', {}, 'more');
  const part = headlines(document, ok(ITEMS).body, say, { title: 'preview', id: 'x', limit: 2, more });
  assert.equal(part.getAttribute('data-odin-vr'), 'preview');
  assert.equal(part.byTag('a').filter((link) => link.getAttribute('class') === 'ocs__hub-card').length, 0);
  assert.deepEqual(part.byTag('a').filter((link) => link.getAttribute('class') === 'ocs__nav-card').map((link) => link.getAttribute('href')),
    ['https://example.org/c', 'https://example.org/b']);
  assert.equal(part.byTag('button')[0], more);
});

test('the old VR news page sends the visitor on to the News page\'s VR news tab, with a link too', () => {
  const mount = h('div');
  const document = fakeDocument(mount);
  const went = [];
  document.defaultView = { location: { replace: (to) => went.push(to) } };
  start({ document, mount, words: { common: {}, page: { moved: 'moved', moved_link: 'go' } }, routes: { news: '/news/' } });
  assert.deepEqual(went, [`/news/${NEWS_TAB}`]);
  assert.equal(NEWS_TAB, '?show=vr');
  const [link] = mount.querySelectorAll('[href="/news/?show=vr"]');
  assert.equal(link.textContent, 'go');
  assert.match(mount.textContent, /moved/);
  // Without a browser to follow, the link is still there
  const still = h('div');
  start({ document: fakeDocument(still), mount: still, words: { common: {}, page: { moved: 'moved', moved_link: 'go' } }, routes: { news: '/news/' } });
  assert.equal(still.querySelectorAll('[href="/news/?show=vr"]').length, 1);
});

// The admin tab with a fake backend that gives `answers` in turn
function tab(answers) {
  const mount = h('div');
  const calls = [];
  const refusals = [];
  const client = { post: async (path, body) => { calls.push({ path, body }); return answers.shift(); } };
  const refused = (given) => { refusals.push(given.status); return [0, 401, 403].includes(given.status); };
  showResources({ document: fakeDocument(mount), mount, client, say, refused });
  const button = () => mount.byTag('button')[0];
  const status = () => mount.querySelectorAll('[role="status"]')[0];
  return { mount, calls, refusals, button, status };
}

test('the admin tab runs the sync and says how many were found and how many were new', async () => {
  const admin = tab([{ status: 200, body: { scraped_count: 27, new_saved_count: 27 } }, { status: 200, body: { scraped_count: 27, new_saved_count: 0 } }]);
  await admin.button().press();
  await settled();
  assert.deepEqual(admin.calls, [{ path: SYNC_PATH, body: {} }]);
  assert.equal(admin.status().textContent, 'found 27 added 27');
  await admin.button().press();
  await settled();
  assert.equal(admin.status().textContent, 'found 27 added 0');
});

test('a sync that is still running is not started twice, and coming back to the tab shows its result', async () => {
  let answer;
  const waiting = new Promise((done) => { answer = done; });
  const first = tab([waiting]);
  first.button().press();
  first.button().press();
  assert.equal(first.calls.length, 1);
  // The Admin leaves the tab and comes back: the tab is drawn again on the same mount
  showResources({ document: fakeDocument(first.mount), mount: first.mount, client: { post: async () => assert.fail('a second sync started') }, say, refused: () => false });
  assert.equal(first.button().getAttribute('disabled'), '');
  assert.equal(first.status().textContent, 'sync_running');
  await first.button().press();
  answer({ status: 200, body: { scraped_count: 5, new_saved_count: 2 } });
  await settled();
  assert.equal(first.status().textContent, 'found 5 added 2');
  assert.equal(first.button().getAttribute('disabled'), null);
});

test('the admin tab says so when the sync fails, and leaves a refusal to the admin page', async () => {
  const failed = tab([{ status: 502, body: { message: 'no' } }]);
  await failed.button().press();
  await settled();
  assert.equal(failed.status().textContent, 'sync_failed');
  assert.equal(failed.button().getAttribute('disabled'), null);
  const signedOut = tab([{ status: 401, body: null }]);
  await signedOut.button().press();
  await settled();
  assert.deepEqual(signedOut.refusals, [401]);
});

test('the page file names the script and has a place for it', () => {
  const file = read('pages/vr-news.md');
  assert.match(file, /^odin_app: vr-news$/m);
  assert.match(file, /^permalink: \/vr-news\/$/m);
  assert.match(file, /data-odin-app/);
});

test('both scripts use only ocs__ classes and have every word they show', () => {
  for (const [path, section] of [['js/vr-news.js', 'vr-news'], ['js/admin-resources.js', 'admin']]) {
    const script = read(path);
    for (const name of new Set(script.match(/\b[a-z]+__[\w-]+/g))) assert.match(name, /^ocs__/, `${name} is not an ocs__ class`);
    // The headlines are shown on the News page, so their words are the News page's
    for (const key of usedWords(script)) assert.ok(has(section, key) || has('news', key) || has('app', key), `ui.yml has no word for ${key}`);
  }
  assert.ok(has('admin', 'tab_resources'));
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { SECTIONS, VIEWS, inboxCounts, sectionCount, start } from '../js/admin.js';
import { MESSAGES_PATH, toggled } from '../js/admin-messages.js';
import { fakeDocument, h } from './fake-dom.mjs';

const kit = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, kit), 'utf8');

// The admin page's words from the interface file, each set to its own name so a test can look for
// it. A word with {placeholders} keeps them. Reading the file also proves each word the page uses is there.
const ADMIN_WORDS = read('data/ui.yml').split(/^admin:$/m)[1].split(/^\S/m)[0];
const say = Object.fromEntries([...ADMIN_WORDS.matchAll(/^ {2}([a-z_]+): "(.*)"$/gm)].map(([, key, value]) =>
  [key, /\{[a-z_]+\}/.test(value) ? value : key]));
for (const key of ['sign_in', 'offline', 'retry', 'loading']) say[key] = key;

const MESSAGES = [
  { id: 2, name: 'Grace Hopper', email: 'hop@example.com', message: 'Second message', created_at: '2026-12-02T10:00:00Z', status: 'new', handled_at: null },
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', message: 'First message', created_at: '2026-12-01T10:00:00Z', status: 'handled', handled_at: '2026-12-01T11:00:00Z' },
];
const settled = () => new Promise((done) => { setImmediate(done); });

// The admin page with a fake backend. `routes` maps "METHOD path" to a function of the body that
// gives the answer; `calls` lists every request.
async function adminPage(routes) {
  const mount = h('div');
  const calls = [];
  const answer = (method) => async (path, body) => {
    calls.push({ method, path, body });
    const route = routes[`${method} ${path}`];
    return route ? route(body) : { status: 404, body: { message: 'not here' } };
  };
  const client = { get: answer('GET'), post: answer('POST'), put: answer('PUT') };
  start({ document: fakeDocument(mount), mount, client, words: { common: {}, page: say }, routes: { login: '/login' } });
  await settled();
  const tab = (view) => mount.querySelectorAll(`[data-view="${view}"]`)[0];
  const buttons = () => mount.querySelectorAll('[type="button"]');
  const button = (text) => buttons().find((found) => found.textContent === text);
  const open = async (view) => { await tab(view).press(); await settled(); };
  return { mount, calls, tab, button, buttons, open };
}

const ACCOUNTS = { 'GET /api/odin/admin': () => ({ status: 200, body: { account_count: 0, active_count: 0, run_count: 0,
  signups: { total: 0, last_7_days: 0, by_day: [], latest: [] }, accounts: [] } }) };

test('the admin page has three sections, accounts, inbox and news, and opens on the accounts', async () => {
  const page = await adminPage(ACCOUNTS);
  assert.deepEqual(SECTIONS.map((section) => section.name), ['accounts', 'inbox', 'news']);
  assert.deepEqual(VIEWS, ['accounts', 'messages', 'feedback', 'pilots', 'updates', 'resources']);
  assert.ok(!VIEWS.includes('content'), 'the site content tab is still there');
  for (const section of SECTIONS) {
    const button = page.mount.querySelectorAll(`[data-section="${section.name}"]`)[0];
    assert.match(button.textContent, new RegExp(`nav_${section.name}`));
  }
  for (const view of VIEWS) {
    assert.equal(page.tab(view).getAttribute('role'), 'tab');
    assert.match(page.tab(view).textContent, new RegExp(`^tab_${view}`));
  }
  assert.equal(page.mount.querySelectorAll('[data-section="accounts"]')[0].getAttribute('aria-current'), 'true');
  assert.equal(page.tab('accounts').getAttribute('aria-selected'), 'true');
  assert.match(page.tab('accounts').getAttribute('class'), /\bocs__tabs-btn active\b/);
  // Accounts has one part, so no tabs show; the other sections' tabs are hidden
  assert.ok(page.mount.querySelectorAll('[role="tablist"]')[0].hidden);
  assert.ok(page.tab('messages').hidden && page.tab('updates').hidden);
  assert.ok(page.calls.some((call) => call.path === '/api/odin/admin'));
});

test('the inbox holds messages, feedback and pilot requests, each with its number, and news holds both news tabs', async () => {
  const page = await adminPage({ ...ACCOUNTS,
    [`GET ${MESSAGES_PATH}`]: () => ({ status: 200, body: { new_count: 2, handled_count: 1, messages: MESSAGES } }),
    'GET /api/odin/feedback': () => ({ status: 200, body: { limit: 50, total: 10, pages: [], notes: [] } }),
    'GET /api/odin/pilots': () => ({ status: 200, body: { requests: [], attention: [4] } }) });
  await page.mount.querySelectorAll('[data-section="inbox"]')[0].press();
  await settled();
  assert.equal(page.tab('messages').getAttribute('aria-selected'), 'true');
  assert.ok(!page.tab('messages').hidden && !page.tab('feedback').hidden && !page.tab('pilots').hidden);
  assert.ok(page.tab('accounts').hidden && page.tab('updates').hidden);
  assert.equal(page.mount.querySelectorAll('[role="tablist"]')[0].hidden, false);
  assert.match(page.tab('messages').textContent, /2$/);
  assert.match(page.tab('feedback').textContent, /10$/);
  assert.match(page.tab('pilots').textContent, /1$/);
  // The inbox's number is its new messages, votes and requests together
  assert.match(page.mount.querySelectorAll('[data-section="inbox"]')[0].textContent, /13$/);
  await page.mount.querySelectorAll('[data-section="news"]')[0].press();
  await settled();
  assert.equal(page.tab('updates').getAttribute('aria-selected'), 'true');
  assert.ok(!page.tab('resources').hidden && page.tab('messages').hidden);
});

test('a part the backend does not have gets no number, and the rest still count', () => {
  const counts = inboxCounts({ messages: { status: 200, body: { new_count: 3 } }, feedback: { status: 404, body: null }, pilots: { status: 0, body: null } });
  assert.deepEqual(counts, { messages: 3, feedback: null, pilots: null });
  assert.equal(sectionCount(SECTIONS[1], counts), 3);
  assert.equal(sectionCount(SECTIONS[1], { messages: null, feedback: null, pilots: null }), null);
});

test('the messages tab lists each message with its status, and the counts', async () => {
  const page = await adminPage({ ...ACCOUNTS,
    [`GET ${MESSAGES_PATH}`]: () => ({ status: 200, body: { new_count: 1, handled_count: 1, messages: MESSAGES } }) });
  await page.open('messages');
  assert.equal(page.tab('messages').getAttribute('aria-selected'), 'true');
  const text = page.mount.textContent;
  assert.ok(text.indexOf('Grace Hopper') < text.indexOf('Ada Lovelace'), 'newest first, as the backend sends them');
  assert.match(text, /Second message/);
  assert.match(text, /status_new/);
  assert.match(text, /status_handled/);
  assert.ok(page.mount.querySelectorAll('[href="mailto:hop@example.com"]').length === 1);
  assert.ok(page.button('mark_handled') && page.button('mark_new'));
});

test('marking a message sends the other status and shows the list again with it', async () => {
  let messages = MESSAGES.map((message) => ({ ...message }));
  const page = await adminPage({ ...ACCOUNTS,
    [`GET ${MESSAGES_PATH}`]: () => ({ status: 200, body: { new_count: messages.filter((m) => m.status === 'new').length,
      handled_count: messages.filter((m) => m.status === 'handled').length, messages } }),
    [`PUT ${MESSAGES_PATH}`]: (body) => {
      messages = messages.map((message) => (message.id === body.id ? { ...message, status: body.status } : message));
      return { status: 200, body: messages.find((message) => message.id === body.id) };
    } });
  await page.open('messages');
  await page.button('mark_handled').press();
  await settled();
  assert.deepEqual(page.calls.at(-2), { method: 'PUT', path: MESSAGES_PATH, body: { id: 2, status: 'handled' } });
  assert.equal(page.buttons().filter((button) => button.textContent === 'mark_new').length, 2);
  assert.equal(toggled('handled'), 'new');
  assert.equal(toggled('new'), 'handled');
});

test('a message that cannot be marked says why, and its button works again', async () => {
  const page = await adminPage({ ...ACCOUNTS,
    [`GET ${MESSAGES_PATH}`]: () => ({ status: 200, body: { new_count: 1, handled_count: 1, messages: MESSAGES } }),
    [`PUT ${MESSAGES_PATH}`]: () => ({ status: 404, body: { message: 'No message has that number.' } }) });
  await page.open('messages');
  const button = page.button('mark_handled');
  await button.press();
  assert.match(page.mount.textContent, /No message has that number\./);
  assert.equal(button.disabled, false);
});

test('a visitor who is not signed in, or not an Admin, sees no message', async () => {
  for (const [status, words] of [[401, /sign_in_needed/], [403, /forbidden/], [0, /offline/]]) {
    const page = await adminPage({ ...ACCOUNTS, [`GET ${MESSAGES_PATH}`]: () => ({ status, body: null }) });
    await page.open('messages');
    assert.match(page.mount.textContent, words);
    assert.doesNotMatch(page.mount.textContent, /Grace Hopper/);
  }
});

test('the console\'s new parts use only ocs__ classes', () => {
  const scripts = ['js/admin-messages.js', 'js/admin-feedback.js', 'js/contact.js'].map(read).join('\n');
  // Every BEM-style class name in them (block__element) is an OCS one
  const named = [...new Set(scripts.match(/\b[a-z]+__[\w-]+/g))];
  assert.ok(named.includes('ocs__input') && named.includes('ocs__field'));
  for (const name of named) assert.match(name, /^ocs__/, `${name} is not an ocs__ class`);
  // The tabs, which admin.js builds, too
  assert.match(read('js/admin.js'), /'ocs__tabs-btn active text-blue-500 border-blue-500'/);
});

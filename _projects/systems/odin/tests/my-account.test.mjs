import assert from 'node:assert/strict';
import { test } from 'node:test';

import { details, initials, start } from '../js/my-account.js';
import { pageContext } from '../js/page.js';
import { showPart, withReturn } from '../js/sign-in.js';
import { fakeDocument, h } from './fake-dom.mjs';

const page = Object.fromEntries(['sign_in_needed', 'sign_in', 'failed', 'profile_title', 'runs_title', 'logout', 'logout_failed', 'col_name', 'col_uid', 'col_email',
  'col_role', 'col_school', 'empty', 'try_demo', 'signed_in_as', 'loading', 'retry'].map((key) => [key, key]));

async function shown(answers, removed = 200) {
  const mount = h('div');
  const location = { href: '' };
  const client = { get: async (path) => answers[path], remove: async () => ({ status: removed }) };
  await start({ document: fakeDocument(mount), mount, client, words: { common: {}, page }, routes: { home: '/', login: '/login', eye_test: '/product/#odin-demo' }, location });
  await new Promise((done) => { setImmediate(done); });
  return { mount, location };
}
const HOP = { uid: 'hop', name: 'Grace Hopper', email: '?', role: 'User', school: '' };
const IN = { '/api/id': { status: 200, body: HOP }, '/api/odin/assessments': { status: 200, body: { uid: 'hop', name: 'Grace Hopper', runs: [] } } };

test('a detail the account does not have is left out', () => {
  assert.deepEqual(details(HOP, page), [['col_name', 'Grace Hopper'], ['col_uid', 'hop'], ['col_role', 'User']]);
});

test('initials are the first and last words of a name', () => {
  assert.deepEqual(['Grace Hopper', 'Ada B Lovelace', 'toby'].map(initials), ['GH', 'AL', 'T']);
});

test('the account shows its details and its runs, and log out is at the end of the profile and goes home', async () => {
  const { mount, location } = await shown(IN);
  assert.match(mount.textContent, /Grace Hopper[\s\S]*empty/);
  // Log out is the last thing in the profile's own column
  await mount.children[0].children[0].children[1].children[0].press();
  assert.equal(location.href, '/');
});

test('a log out that fails says so and stays', async () => {
  const { mount, location } = await shown(IN, 500);
  await mount.children[0].children[0].children[1].children[0].press();
  assert.equal(location.href, '');
  assert.match(mount.textContent, /logout_failed/);
});

test('a visitor who is not signed in is asked to log in', async () => {
  const { mount } = await shown({ '/api/id': { status: 401, body: null } });
  assert.match(mount.textContent, /sign_in_needed/);
  assert.doesNotMatch(mount.textContent, /logout/);
});

test('the sign-in page shows one part at a time and goes to the account unless it was given a place', () => {
  const login = h('section', { 'data-sign-in-part': 'login' });
  const signup = h('section', { 'data-sign-in-part': 'signup' });
  const tab = h('button', { 'data-sign-in-tab': 'signup' });
  showPart(h('div', {}, login, signup, tab), 'signup');
  assert.deepEqual([login.hidden, signup.hidden, tab.getAttribute('aria-pressed')], [true, false, 'true']);
  assert.equal(withReturn('http://x/login', '/account/'), 'http://x/login?returnTo=%2Faccount%2F');
  assert.equal(withReturn('http://x/login?returnTo=%2Fabout%2F', '/account/'), 'http://x/login?returnTo=%2Fabout%2F');
});

test('the menu, the hubs and the footer follow the lists in the config, in their order', () => {
  const pages = ['home', 'about', 'product', 'contact'].map((name) => ({ name, title: name, menu: name }));
  const routes = Object.fromEntries(pages.map(({ name }) => [name, `/${name}/`]));
  const context = pageContext({ site: { name: 'ODIN' }, pages, page: { title: 'About', sections: [{ name: 'team' }, { name: 'team_one' }] }, name: 'about', routes,
    lists: { menu: ['home', 'product', 'about'], hubs: ['product', 'about', 'missing'], footer: ['contact'] } });
  assert.deepEqual(context.menu.map(({ name }) => name), ['home', 'product', 'about']);
  assert.deepEqual(context.hubs.map(({ name }) => name), ['product']);
  assert.deepEqual(context.more.map(({ name }) => name), ['contact']);
  assert.deepEqual(context.team.map(({ name }) => name), ['team_one']);
});

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../../', import.meta.url);
const config = readFileSync(new URL('_config.yml', root), 'utf8');

// The entries of the exclude list in _config.yml, without quotes.
function excluded() {
  const block = config.match(/^exclude:\n((?: {2}.*\n)+)/m);
  assert.ok(block, '_config.yml has no exclude list');
  const entries = [];
  for (const line of block[1].split('\n').filter((text) => text.trim() !== '' && !text.trim().startsWith('#'))) {
    // One entry to a line, bare or in double quotes, with nothing after it
    const entry = line.match(/^ {2}- (?:"([^"]+)"|([^\s"'#]+))$/);
    assert.ok(entry, `the exclude list has a line this test cannot read: ${line}`);
    entries.push(entry[1] ?? entry[2]);
  }
  return entries;
}

// Jekyll leaves a path out when an entry names it or names a folder above it, and also when the
// path merely starts with the entry's letters.
const leftOut = (path) => excluded().some((entry) => path === entry || path.startsWith(entry));

const names = (path) => readdirSync(new URL(path, root));

// The template's account kits. ODIN's header links to their pages, so they are built with it.
const ACCOUNT_KITS = ['systems/profile:dev', 'systems/login:dev'];
// What the account pages load from the template, next to what ODIN's own pages load.
const ACCOUNT_SCRIPTS = ['login', 'profile', 'pages', 'course-entry.js'];
const ACCOUNT_API_SCRIPTS = ['login-return.js', 'logout.js', 'passwordFields.js', 'passwordRules.js', 'profile.js', 'reverify.js'];

test('the build publishes odin and the template\'s account kits, and no other project', () => {
  const registered = readFileSync(new URL('_projects/.makeprojects', root), 'utf8')
    .split('\n').map((line) => line.trim()).filter((line) => line !== '' && !line.startsWith('#'));
  assert.deepEqual(registered, [...ACCOUNT_KITS, 'systems/odin:dev']);
});

test('the exclude list keeps the defaults Jekyll would use without one', () => {
  for (const entry of ['Gemfile', 'Gemfile.lock', 'node_modules', 'vendor/bundle/', 'vendor/cache/', 'vendor/gems/', 'vendor/ruby/']) {
    assert.ok(excluded().includes(entry), `${entry} is not excluded`);
  }
});

// The template's pages the redesign had deleted or left out of the build. Aryan asked for them
// back (To_Ryden_05, fix 9).
const TEMPLATE_PAGES = ['navigation/blog.md', 'navigation/users.md', 'navigation/authentication',
  'navigation/toolkit', '_posts', '_notebooks', 'hacks', 'exam-predictor.html', 'grade-predictor.html', 'testing.html'];
// Restored template pages that would take an address an ODIN page has: /, /about/, /404.html and
// /admin (ODIN's /admin/ with the last slash left off). They stay in the repo, out of the build,
// until Aryan decides where they go.
const CLASHING = ['index.md', 'navigation/about.md', '404.html', 'navigation/authentication/admin.md'];

test('the template files the redesign deleted are back in the repo', () => {
  for (const path of CLASHING) assert.ok(existsSync(new URL(path, root)), `${path} is missing`);
  assert.ok(names('images/about').length > 0, 'images/about is missing or empty');
});

test('the template\'s pages build again', () => {
  for (const path of TEMPLATE_PAGES) assert.ok(!leftOut(path), `${path} is still left out of the build`);
});

test('a template page that would take an ODIN page\'s address stays out of the build', () => {
  for (const path of CLASHING) assert.ok(excluded().includes(path), `${path} would take an ODIN page's address`);
});

test('no template page under navigation takes an ODIN page\'s address, with or without its last slash', () => {
  const routes = config.match(/^ {2}routes:\n((?: {4}.*\n)+)/m);
  assert.ok(routes, '_config.yml has no odin.routes');
  // One address however it is written: /admin, /admin/, /admin.html and /admin/index.html are
  // the same page to a visitor. /404.html is the one route that is a file name itself.
  const bare = (address) => (address === '/404.html' ? address : address.replace(/(\/index)?\.html$/, '').replace(/\/$/, ''));
  const lines = routes[1].split('\n').filter((line) => line.trim() !== '' && !line.trim().startsWith('#'));
  const taken = [...routes[1].matchAll(/^ {4}\w+: "([^"]+)"$/gm)].map((line) => bare(line[1]));
  assert.equal(taken.length, lines.length, 'odin.routes has a line this test cannot read');
  // navigation/projects holds what the kits publish, ODIN's own pages among them
  const walk = (folder) => readdirSync(new URL(`${folder}/`, root), { withFileTypes: true }).flatMap((entry) => {
    const path = `${folder}/${entry.name}`;
    if (entry.isDirectory()) return path === 'navigation/projects' ? [] : walk(path);
    return /\.(md|html)$/.test(entry.name) ? [path] : [];
  });
  for (const path of walk('navigation')) {
    const address = readFileSync(new URL(path, root), 'utf8').match(/^permalink:\s*["']?([^\s"'#]+)["']?\s*(?:#.*)?$/m)?.[1];
    if (address === undefined || !taken.includes(bare(address))) continue;
    assert.ok(leftOut(path), `${path} is built at ${address}, an ODIN page's address`);
  }
});

test('of the template\'s scripts, only config.js, the theme script and what the account pages load are published', () => {
  const kept = ['api', 'projects', 'user-preferences.js', ...ACCOUNT_SCRIPTS];
  for (const name of names('assets/js').filter((entry) => !kept.includes(entry))) {
    assert.ok(excluded().includes(`assets/js/${name}`), `assets/js/${name} would be published`);
  }
  for (const name of names('assets/js/api').filter((entry) => entry !== 'config.js' && !ACCOUNT_API_SCRIPTS.includes(entry))) {
    assert.ok(excluded().includes(`assets/js/api/${name}`), `assets/js/api/${name} would be published`);
  }
});

test('nothing the account pages load is left out, by its own name or by an entry it starts with', () => {
  const needed = [...ACCOUNT_SCRIPTS.map((name) => `assets/js/${name}`), ...ACCOUNT_API_SCRIPTS.map((name) => `assets/js/api/${name}`),
    'assets/js/login/login-page.js', 'assets/js/login/session.js', 'assets/js/pages/dashboard/preferences.js',
    'assets/js/profile/profile-page.js', 'navigation/authentication/login.md', 'navigation/authentication/logout.md',
    'navigation/authentication/profile.md'];
  for (const path of needed) {
    const by = excluded().find((entry) => path === entry || path.startsWith(entry));
    assert.equal(by, undefined, `${path} is left out by the entry ${by}`);
  }
});

test('spring is off in _config.yml: ODIN has no Spring backend', () => {
  assert.match(config, /^spring: false\s*$/m);
});

test('the two account pages that send a password to Spring whatever that setting says stay out of the build', () => {
  // Their own scripts call javaURI directly. If the template changes that, this list can shrink.
  const pages = { 'navigation/signup.md': 'navigation/signup.md', 'navigation/authentication/guestlogin.md': '_projects/systems/login/pages/guestlogin.md' };
  for (const [published, source] of Object.entries(pages)) {
    assert.match(readFileSync(new URL(source, root), 'utf8'), /\$\{javaURI\}\/(authenticate|api\/person\/create)/, `${source} no longer posts to Spring: it may be published again`);
    assert.ok(excluded().includes(published), `${published} would be published`);
  }
});

test('of assets/js/pages, only the dashboard\'s scripts are published', () => {
  for (const name of names('assets/js/pages').filter((entry) => entry !== 'dashboard')) {
    assert.ok(excluded().includes(`assets/js/pages/${name}`), `assets/js/pages/${name} would be published`);
  }
});

test('the notes a registered kit publishes as posts stay out of the build', () => {
  assert.ok(excluded().includes('_posts/projects'));
});

test('of assets, only the stylesheets and scripts ODIN uses are published', () => {
  for (const name of names('assets').filter((entry) => !['css', 'js'].includes(entry))) {
    assert.ok(excluded().includes(`assets/${name}`), `assets/${name} would be published`);
  }
  // The one stylesheet comes from the theme, so nothing in assets/css is published
  for (const name of names('assets/css')) {
    assert.ok(excluded().includes(`assets/css/${name}`), `assets/css/${name} would be published`);
  }
});

test('nothing the site needs is left out, by its own name or by an entry it starts with', () => {
  const needed = ['assets/js/api/config.js', 'assets/js/user-preferences.js', 'assets/js/projects/odin/page.js',
    'assets/js/projects/odin/content.js', 'assets/js/projects/odin/bind.js', 'assets/js/projects/odin/tone.js',
    'navigation/projects/odin/home.md', '_layouts/projects/odin/site.html', '_data/projects/odin/ui.yml', '_sass/projects/odin/main.scss'];
  for (const path of needed) {
    const by = excluded().find((entry) => path === entry || path.startsWith(entry));
    assert.equal(by, undefined, `${path} is left out by the entry ${by}`);
  }
  assert.ok(leftOut('assets/js/api/gemini.js'));
});

test('a kit that is no longer registered has left no copy behind to be published', () => {
  // These folders are where kits publish. Git ignores them, so a used clone can hold old copies
  for (const folder of ['navigation/projects', 'assets/js/projects', '_sass/projects', '_layouts/projects', '_data/projects', '_plugins/projects']) {
    let held;
    try {
      held = names(folder);
    } catch {
      continue; // not built yet on this machine
    }
    const others = held.filter((entry) => entry !== 'odin' && entry !== '_all.scss');
    assert.deepEqual(others, [], `${folder} holds copies from another kit: remove them as the README says`);
  }
});

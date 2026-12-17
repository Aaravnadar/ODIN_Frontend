import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FEEDBACK_PATH, showFeedback } from '../js/admin-feedback.js';
import { fakeDocument, h } from './fake-dom.mjs';

const say = new Proxy({ feedback_rule: 'under {limit}%' }, { get: (words, key) => (key in words ? words[key] : key) });

async function tab(answer) {
  const mount = h('div');
  const asked = [];
  const client = { get: async (path) => { asked.push(path); return answer; } };
  let refusedWith = null;
  const refused = (reply) => {
    if ([401, 403, 0].includes(reply.status)) { refusedWith = reply.status; return true; }
    return false;
  };
  await showFeedback({ document: fakeDocument(mount), mount, client, say, locale: 'en-US', refused });
  return { mount, asked, refused: () => refusedWith };
}

const SUMMARY = {
  status: 200,
  body: {
    limit: 50,
    total: 3,
    pages: [
      { page: 'home', yes: 2, total: 2, status: 'fine' },
      { page: 'product', yes: 0, total: 1, status: 'needs work' },
      { page: 'about', yes: 0, total: 0, status: 'no votes yet' },
    ],
    notes: [{ id: 3, page: 'product', helpful: false, note: 'The steps were hard to follow.', created_at: '2026-12-15T10:00:00Z' }],
  },
};

test('the Feedback tab shows the votes and status of each page that has votes, the rule, and the notes', async () => {
  const page = await tab(SUMMARY);
  assert.deepEqual(page.asked, [FEEDBACK_PATH]);
  const text = page.mount.textContent;
  for (const word of ['feedback_votes', 'feedback_needs_work', 'under 50%', 'status_fine', 'status_needs_work',
    'The steps were hard to follow.', 'vote_not_helpful']) {
    assert.ok(text.includes(word), `${word} is missing`);
  }
  // A page with no votes gets no row
  assert.ok(!text.includes('status_no_votes') && !text.includes('about'), 'a page with no votes is listed');
  const rows = page.mount.byTag('tr');
  assert.equal(rows.length, 3, 'a heading row and a row for each page with votes');
  // The notes sit side by side
  assert.equal(page.mount.querySelectorAll('[class="ocs__card-grid"]').length, 1);
  assert.ok(rows[2].textContent.includes('product') && rows[2].textContent.includes('status_needs_work'));
  assert.equal(page.mount.querySelectorAll('[class="ocs__status-pill ocs__status-pill--warn"]').length, 2);
});

test('the Feedback tab says when there are no notes yet, or no votes at all', async () => {
  const page = await tab({ status: 200, body: { ...SUMMARY.body, total: 0, notes: [] } });
  assert.ok(page.mount.textContent.includes('feedback_no_notes'));
  const empty = await tab({ status: 200, body: { ...SUMMARY.body, total: 0, notes: [],
    pages: SUMMARY.body.pages.map((line) => ({ ...line, yes: 0, total: 0, status: 'no votes yet' })) } });
  assert.ok(empty.mount.textContent.includes('feedback_no_votes'));
  assert.equal(empty.mount.byTag('tr').length, 0);
});

test('a refused or failed read shows the page\'s message, or offers to try again', async () => {
  assert.equal((await tab({ status: 403, body: null })).refused(), 403);
  const failed = await tab({ status: 500, body: null });
  assert.ok(failed.mount.textContent.includes('feedback_failed'));
  assert.equal(failed.mount.byTag('button')[0].textContent, 'retry');
});

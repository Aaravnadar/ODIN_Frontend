// The admin page's feedback: the "Was this page helpful?" votes sent from the chat, from
// GET /api/odin/feedback, which only an Admin may read. Each page that has votes gets a line with
// its helpful votes, all its votes and a status, and the notes visitors left are shown newest
// first, side by side.
// Written with the help of an AI tool.

import { fill, h, messageBox, table, tiles, when } from './dom.js';

export const FEEDBACK_PATH = '/api/odin/feedback';

// The pill each status the backend sends is shown with, and its word
export const STATUS = {
  fine: ['ocs__status-pill ocs__status-pill--good', 'status_fine'],
  'needs work': ['ocs__status-pill ocs__status-pill--warn', 'status_needs_work'],
  'no votes yet': ['ocs__status-pill ocs__status-pill--neutral', 'status_no_votes'],
};

// `refused(answer)` shows the page's own message for a request that was not answered (sign in,
// not an Admin, no connection) and says whether it did.
export async function showFeedback({ document, mount, client, say, locale, refused }) {
  const make = (tag, attributes, ...children) => h(document, tag, attributes, ...children);
  const reload = () => showFeedback({ document, mount, client, say, locale, refused });

  mount.replaceChildren(make('p', { role: 'status' }, say.loading));
  const answer = await client.get(FEEDBACK_PATH);
  if (refused(answer, reload)) return;
  if (answer.status !== 200 || !Array.isArray(answer.body?.pages) || !Array.isArray(answer.body?.notes)) {
    mount.replaceChildren(messageBox(document, say.feedback_failed, { label: say.retry, onClick: reload }));
    return;
  }
  const { pages, notes, total, limit } = answer.body;
  const refresh = make('button', { class: 'ocs__btn small accent', type: 'button' }, say.refresh);
  refresh.addEventListener('click', reload);
  const pill = (status) => {
    const [style, word] = STATUS[status] ?? STATUS['no votes yet'];
    return make('span', { class: style }, say[word] ?? status);
  };
  const needs = pages.filter((line) => line.status === 'needs work').length;
  // Only the pages someone voted on: a page with no votes has nothing to say yet
  const voted = pages.filter((line) => Number(line.total) > 0);

  mount.replaceChildren(make('div', { class: 'ocs__stack' },
    make('p', { class: 'ocs__links' }, refresh),
    tiles(document, [
      { label: say.feedback_votes, value: total ?? 0 },
      { label: say.feedback_needs_work, value: needs },
      { label: say.feedback_notes, value: notes.length },
    ]),
    make('p', {}, fill(say.feedback_rule, { limit })),
    voted.length === 0
      ? make('p', {}, say.feedback_no_votes)
      : table(document, say.feedback_table, [say.col_page, say.col_helpful, say.col_votes, say.col_status],
        voted.map((line) => [line.page, String(line.yes), String(line.total), pill(line.status)])),
    make('h3', {}, say.feedback_notes),
    notes.length === 0
      ? make('p', {}, say.feedback_no_notes)
      : make('div', { class: 'ocs__card-grid' }, notes.map((vote) => make('article', { class: 'ocs__card ocs__stack' },
        make('p', { class: 'ocs__links' },
          make('span', { class: `ocs__status-pill ${vote.helpful ? 'ocs__status-pill--good' : 'ocs__status-pill--warn'}` },
            vote.helpful ? say.vote_helpful : say.vote_not_helpful),
          make('span', {}, vote.page),
          make('span', {}, when(vote.created_at, locale))),
        make('p', {}, vote.note))))));
}

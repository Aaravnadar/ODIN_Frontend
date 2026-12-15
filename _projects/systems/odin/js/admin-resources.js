// The admin page's VR news tab: one button that has the backend read its source page again
// (POST /api/odin/resources/sync) and a line that says how many headlines it found and how many
// were new. Only an Admin may run it. A second run right after the first saves 0 new ones,
// because a headline whose link is already saved is skipped.
// Written with the help of an AI tool (Claude Code).

import { fill, h } from './dom.js';
import { RESOURCES_PATH } from './vr-news.js';

export const SYNC_PATH = `${RESOURCES_PATH}/sync`;

// The sync that is running, if one is, and the number of the newest draw of the tab. They are
// kept outside the tab so that leaving it and coming back shows the same sync instead of a fresh
// button that could start a second one.
let running = null;
let drawn = 0;

// `refused(answer, retry)` shows the admin page's own message for a request that was not answered
// (sign in, not an Admin, no connection) and says whether it did. `isShown()` says whether this
// tab is still the one on screen.
export function showResources({ document, mount, client, say, refused, isShown = () => true }) {
  const make = (tag, attributes, ...children) => h(document, tag, attributes, ...children);
  const draw = () => showResources({ document, mount, client, say, refused, isShown });
  const mine = ++drawn;

  const status = make('p', { role: 'status', tabindex: '-1' });
  const button = make('button', { class: 'ocs__btn medium accent fill', type: 'button' }, say.sync_run);

  // Shows that a sync is running, then its result. Only the newest draw of the tab shows it.
  async function follow(sync) {
    button.setAttribute('disabled', '');
    status.textContent = say.sync_running;
    const answer = await sync;
    if (running === sync) running = null;
    if (mine !== drawn || !isShown()) return;
    if (refused(answer, draw)) return;
    button.removeAttribute('disabled');
    const counts = answer.body;
    if (answer.status !== 200 || typeof counts?.scraped_count !== 'number' || typeof counts?.new_saved_count !== 'number') {
      status.textContent = say.sync_failed;
    } else {
      status.textContent = fill(say.sync_done, { found: counts.scraped_count, added: counts.new_saved_count });
    }
    status.focus();
  }

  button.addEventListener('click', () => {
    // One request at a time, so a second press cannot ask the source page twice
    if (running) return undefined;
    running = client.post(SYNC_PATH, {});
    return follow(running);
  });

  mount.replaceChildren(make('section', { class: 'ocs__card ocs__stack', 'aria-labelledby': 'odin-admin-resources-title' },
    make('h2', { id: 'odin-admin-resources-title' }, say.sync_title),
    make('p', {}, say.sync_about),
    make('p', {}, button),
    status));

  if (running) follow(running);
}

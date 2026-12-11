// The admin page's VR news tab: one button that has the backend read its source page again
// (POST /api/odin/resources/sync) and a line that says how many headlines it found and how many
// were new. Only an Admin may run it. A second run right after the first saves 0 new ones,
// because a headline whose link is already saved is skipped.
// Written with the help of an AI tool (Claude Code).

import { fill, h } from './dom.js';
import { RESOURCES_PATH } from './vr-news.js';

export const SYNC_PATH = `${RESOURCES_PATH}/sync`;

// `refused(answer, retry)` shows the admin page's own message for a request that was not answered
// (sign in, not an Admin, no connection) and says whether it did. `isShown()` says whether this
// tab is still the one on screen.
export function showResources({ document, mount, client, say, refused, isShown = () => true }) {
  const make = (tag, attributes, ...children) => h(document, tag, attributes, ...children);
  const draw = () => showResources({ document, mount, client, say, refused, isShown });

  const status = make('p', { role: 'status', tabindex: '-1' });
  const button = make('button', { class: 'ocs__btn medium accent fill', type: 'button' }, say.sync_run);

  let running = false;

  button.addEventListener('click', async () => {
    // One request at a time, so a second press cannot ask the source page twice
    if (running) return;
    running = true;
    button.setAttribute('disabled', '');
    status.textContent = say.sync_running;
    const answer = await client.post(SYNC_PATH, {});
    if (!isShown()) return;
    if (refused(answer, draw)) return;
    running = false;
    button.removeAttribute('disabled');
    const counts = answer.body;
    if (answer.status !== 200 || typeof counts?.scraped_count !== 'number' || typeof counts?.new_saved_count !== 'number') {
      status.textContent = say.sync_failed;
    } else {
      status.textContent = fill(say.sync_done, { found: counts.scraped_count, added: counts.new_saved_count });
    }
    status.focus();
  });

  mount.replaceChildren(make('section', { class: 'ocs__card ocs__stack', 'aria-labelledby': 'odin-admin-resources-title' },
    make('h2', { id: 'odin-admin-resources-title' }, say.sync_title),
    make('p', {}, say.sync_about),
    make('p', {}, button),
    status));
}

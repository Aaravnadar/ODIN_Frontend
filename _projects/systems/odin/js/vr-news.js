// The VR news page: headlines the backend collected from one public page with its web scraper,
// from GET /api/odin/resources. Each headline is a link to the original article, and the page
// names the site they come from. Nothing but the headline and the link is kept.
// Written with the help of an AI tool (Claude Code).

import { h, messageBox } from './dom.js';

export const RESOURCES_PATH = '/api/odin/resources';

// The address when it is a full https one, as the backend already requires. Otherwise null.
export function safeLink(url) {
  return typeof url === 'string' && url.startsWith('https://') ? url : null;
}

// The items that can be shown: each needs a title and a safe link.
export function shown(resources) {
  const items = [];
  for (const item of resources) {
    if (typeof item?.title === 'string' && item.title !== '' && safeLink(item.url)) items.push(item);
  }
  return items;
}

export function start({ document, mount: root, client, words }) {
  const say = { ...words.common, ...words.page };
  const make = (tag, attributes, ...children) => h(document, tag, attributes, ...children);

  async function load() {
    root.replaceChildren(make('p', { role: 'status' }, say.loading));
    const answer = await client.get(RESOURCES_PATH);

    if (answer.status !== 200 || !Array.isArray(answer.body?.resources)) {
      root.replaceChildren(messageBox(document, answer.status === 0 ? say.offline : say.failed,
        { label: say.retry, onClick: load }));
      return;
    }
    const items = shown(answer.body.resources);
    if (items.length === 0) {
      root.replaceChildren(messageBox(document, say.nothing_yet));
      return;
    }
    const source = answer.body.source;
    const sourceLink = safeLink(source?.url);
    root.replaceChildren(make('section', { class: 'ocs__card ocs__stack', 'aria-labelledby': 'odin-vr-news-title' },
      make('h2', { id: 'odin-vr-news-title' }, say.list_title),
      sourceLink && make('p', {}, say.source_before, ' ',
        make('a', { href: sourceLink, target: '_blank', rel: 'noopener noreferrer' }, source.name || sourceLink),
        say.source_after),
      make('ul', {}, items.map((item) => make('li', {},
        make('a', { href: item.url, target: '_blank', rel: 'noopener noreferrer' }, item.title))))));
  }

  return load();
}

// The VR news page: headlines the backend collected from one public page with its web scraper,
// from GET /api/odin/resources. Each headline is a link to the original article, and the page
// names the site they come from. Nothing but the headline and the link is kept. The newest
// headline is shown large, as a featured card, and the others in a grid of smaller cards.
// Written with the help of an AI tool (Claude Code).

import { fill, h, messageBox } from './dom.js';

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
    const sourceName = source?.name || null;
    const [featured, ...rest] = items;
    // Each card is one link to the article, opened in a new tab. The ODIN theme gives every
    // nav card an arrow, so the small cards need no words of their own to say they are links.
    const article = (item, attributes, ...children) => make('a',
      { ...attributes, href: item.url, target: '_blank', rel: 'noopener noreferrer' }, ...children);

    root.replaceChildren(make('section', { class: 'ocs__stack', 'aria-labelledby': 'odin-vr-news-title' },
      make('h2', { id: 'odin-vr-news-title' }, say.list_title),
      sourceLink && make('p', {}, say.source_before, ' ',
        make('a', { href: sourceLink, target: '_blank', rel: 'noopener noreferrer' }, sourceName || sourceLink),
        say.source_after),
      article(featured, { class: 'ocs__hub-card' },
        make('span', { class: 'ocs__nav-card-kicker' }, sourceName ? fill(say.latest_from, { source: sourceName }) : say.latest),
        make('span', { class: 'ocs__hub-card-title' }, featured.title),
        make('p', {}, say.read_article)),
      rest.length > 0 && make('h3', { id: 'odin-vr-news-more' }, say.more_title),
      rest.length > 0 && make('div', { class: 'ocs__nav-grid ocs__nav-grid--in-card', role: 'list', 'aria-labelledby': 'odin-vr-news-more' },
        rest.map((item) => make('div', { role: 'listitem' },
          article(item, { class: 'ocs__nav-card' },
            sourceName && make('span', { class: 'ocs__nav-card-kicker' }, sourceName),
            make('span', { class: 'ocs__nav-card-title' }, item.title)))))));
  }

  return load();
}

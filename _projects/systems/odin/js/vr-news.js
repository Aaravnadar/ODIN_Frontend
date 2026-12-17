// The VR news headlines: the ones the backend collected from one public page with its web scraper,
// from GET /api/odin/resources. Each headline is a link to the original article, and the list
// names the site they come from. Nothing but the headline and the link is kept. The newest
// headline is shown large, as a featured card, and the others in a grid of smaller cards.
// They are shown on the News page (js/news.js): all of them in its VR news tab, and the newest few
// under ODIN's own items. The old VR news page only sends a visitor on to that tab.
// Written with the help of an AI tool (Claude Code).

import { fill, h, messageBox } from './dom.js';

export const RESOURCES_PATH = '/api/odin/resources';

// What the News page's address ends with to open its VR news tab
export const NEWS_TAB = '?show=vr';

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

// The headlines in the backend's answer `body`, as one section under the heading `title`.
// With `limit`, only the newest few, with no featured card, for the preview under ODIN's own
// items, and `more` (a button) after them. Null when there is nothing to show.
export function headlines(document, body, say, { title, id = 'odin-vr-news-title', limit = null, more = null } = {}) {
  const make = (tag, attributes, ...children) => h(document, tag, attributes, ...children);
  const items = shown(Array.isArray(body?.resources) ? body.resources : []);
  if (items.length === 0) return null;
  const source = body.source;
  const sourceLink = safeLink(source?.url);
  const sourceName = source?.name || null;
  // Each card is one link to the article, opened in a new tab. The ODIN theme gives every
  // nav card an arrow, so the small cards need no words of their own to say they are links.
  const article = (item, attributes, ...children) => make('a',
    { ...attributes, href: item.url, target: '_blank', rel: 'noopener noreferrer' }, ...children);
  const grid = (list, labelledBy) => make('div', { class: 'ocs__nav-grid ocs__nav-grid--in-card', role: 'list', 'aria-labelledby': labelledBy },
    list.map((item) => make('div', { role: 'listitem' },
      article(item, { class: 'ocs__nav-card' },
        sourceName && make('span', { class: 'ocs__nav-card-kicker' }, sourceName),
        make('span', { class: 'ocs__nav-card-title' }, item.title)))));
  const named = sourceLink && make('p', {}, say.source_before, ' ',
    make('a', { href: sourceLink, target: '_blank', rel: 'noopener noreferrer' }, sourceName || sourceLink),
    say.source_after);

  if (limit !== null) {
    return make('section', { class: 'ocs__stack', 'aria-labelledby': id, 'data-odin-vr': 'preview' },
      make('h2', { id }, title), named, grid(items.slice(0, limit), id), more && make('p', {}, more));
  }
  const [featured, ...rest] = items;
  return make('section', { class: 'ocs__stack', 'aria-labelledby': id, 'data-odin-vr': 'all' },
    make('h2', { id }, title),
    named,
    article(featured, { class: 'ocs__hub-card' },
      make('span', { class: 'ocs__nav-card-kicker' }, sourceName ? fill(say.latest_from, { source: sourceName }) : say.latest),
      make('span', { class: 'ocs__hub-card-title' }, featured.title),
      make('p', {}, say.read_article)),
    rest.length > 0 && make('h3', { id: 'odin-vr-news-more' }, say.more_title),
    rest.length > 0 && grid(rest, 'odin-vr-news-more'));
}

// The old VR news page sends the visitor on to the News page's VR news tab, so an old link still
// works. It says so with a link too, for a browser that does not follow.
export function start({ document, mount: root, words, routes }) {
  const say = { ...words.common, ...words.page };
  const target = `${routes.news}${NEWS_TAB}`;
  root.replaceChildren(messageBox(document, say.moved, { label: say.moved_link, href: target }));
  document.defaultView?.location?.replace(target);
}

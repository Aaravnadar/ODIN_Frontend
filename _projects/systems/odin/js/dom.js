// Small helpers the demo, records and admin pages build their parts with. Every value goes in as
// text or an attribute, never as HTML, the same as bind.js.

// An element with attributes and children. A child is an element, text or a number; null and
// false are skipped, so a part can be left out with a condition. An attribute set to null or false
// is left off, and true sets it empty.
export function h(document, tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue;
    element.setAttribute(name, value === true ? '' : String(value));
  }
  append(element, children);
  return element;
}

const SVG = 'http://www.w3.org/2000/svg';

// The same for an SVG element.
export function s(document, tag, attributes = {}, ...children) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue;
    element.setAttribute(name, String(value));
  }
  append(element, children);
  return element;
}

function append(element, children) {
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    element.append(typeof child === 'object' ? child : String(child));
  }
}

// Words with {name} placeholders filled in, such as "Task {n} of {total}".
export function fill(words, values) {
  return String(words).replace(/\{([a-z_]+)\}/g, (whole, key) => (Object.hasOwn(values, key) ? String(values[key]) : whole));
}

// A date and time the backend sent (ISO, in UTC) in the visitor's own format.
export function when(iso, locale) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
}

// A message in a box, with an optional link or button under it: for a visitor who must sign in,
// a page the visitor may not see, or a request that failed. `action` is { label, href } for a
// link or { label, onClick } for a button.
export function messageBox(document, text, action) {
  const box = h(document, 'div', { class: 'ocs__callout', role: 'status' }, h(document, 'p', {}, text));
  if (action?.href) {
    box.append(h(document, 'p', {}, h(document, 'a', { class: 'ocs__btn medium accent fill', href: action.href }, action.label)));
  } else if (action?.onClick) {
    const button = h(document, 'button', { class: 'ocs__btn medium accent', type: 'button' }, action.label);
    button.addEventListener('click', action.onClick);
    box.append(h(document, 'p', {}, button));
  }
  return box;
}

// A row of figures, each a name and its value: { label, value }.
export function tiles(document, figures) {
  return h(document, 'dl', { class: 'ocs__stats' },
    figures.map(({ label, value }) => h(document, 'div', { class: 'ocs__stat' },
      h(document, 'dt', { class: 'ocs__stat-label' }, label), h(document, 'dd', {}, h(document, 'span', { class: 'ocs__stat-value' }, value)))));
}

// A table with a caption, its column headings and its rows, each row a list of cells.
export function table(document, caption, headings, rows) {
  return h(document, 'div', { class: 'ocs__table-wrap', tabindex: '0', role: 'region', 'aria-label': caption },
    h(document, 'table', { class: 'ocs__table' },
      h(document, 'caption', {}, caption),
      h(document, 'thead', {}, h(document, 'tr', {}, headings.map((heading) => h(document, 'th', { scope: 'col' }, heading)))),
      h(document, 'tbody', {}, rows.map((cells) => h(document, 'tr', {}, cells.map((cell) => h(document, 'td', {}, cell)))))));
}

// A short date such as "Dec 1", for a chart's axis.
export function day(iso, locale) {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
}

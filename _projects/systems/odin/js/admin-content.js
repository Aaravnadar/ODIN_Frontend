// The admin page's content editor: the site basics, and one page at a time with its sections. It
// reads what the public pages read (GET /api/odin/site, /pages and /page) and saves with PUT
// /api/odin/site, /page and /section, which only an Admin may send. Each form sends only the
// fields that changed. The backend checks every value, and a refused save changes nothing, so the
// form shows the backend's reason beside each field it names and keeps what was typed.

import { fill, h, messageBox } from './dom.js';

// The site basics an Admin can change, in the order the form shows them. Every one is required.
// `kind` picks the control; `max` matches the backend's limit (model/odin_site.py).
export const SITE_FIELDS = [
  { key: 'name', max: 100 }, { key: 'tagline', max: 255 }, { key: 'phone', max: 40 },
  { key: 'email', max: 255, kind: 'email' }, { key: 'address', max: 255 }, { key: 'copyright', max: 255 },
  { key: 'instagram', max: 255, kind: 'url' }, { key: 'linkedin', max: 255, kind: 'url' },
  { key: 'logo_dark', max: 100, kind: 'image' }, { key: 'logo_light', max: 100, kind: 'image' },
  { key: 'icon', max: 100, kind: 'image' }, { key: 'notice_title', max: 100 },
  { key: 'notice', max: 1000, kind: 'long' }, { key: 'notice_short', max: 100 },
];

// A page's own details (model/odin_page.py). Only the title is required.
export const PAGE_FIELDS = [{ key: 'title', max: 100 }, { key: 'description', max: 255 }, { key: 'menu', max: 40 }];

// A section's parts (model/odin_section.py), all optional. Its items are edited below them.
export const SECTION_FIELDS = [
  { key: 'kicker', max: 100 }, { key: 'title', max: 255 }, { key: 'text', max: 4000, kind: 'long' },
  { key: 'action', max: 100 }, { key: 'image', max: 100, kind: 'image' }, { key: 'image_alt', max: 255 },
  { key: 'image_link', max: 255, kind: 'url' },
];
export const ITEM_FIELDS = [{ key: 'title', max: 100 }, { key: 'text', max: 500, kind: 'long' }];

// What a form sends: each field whose value differs from the saved one. An emptied field is null,
// which clears it (and which the backend refuses for a field that is required).
export function changes(saved, typed) {
  const out = {};
  for (const [key, value] of Object.entries(typed)) {
    const now = value.trim() === '' ? null : value.trim();
    if (now !== (saved[key] ?? null)) out[key] = now;
  }
  return out;
}

// A section's items as the form holds them, or null when none of them changed.
export function changedItems(saved, typed) {
  const now = typed.map((item) => ({ title: item.title.trim(), text: item.text.trim() }));
  const before = (saved ?? []).map((item) => ({ title: item.title, text: item.text }));
  return JSON.stringify(now) === JSON.stringify(before) ? null : now;
}

export async function showContent({ document, mount, client, say, refused }) {
  const make = (tag, attributes, ...children) => h(document, tag, attributes, ...children);
  const reload = () => showContent({ document, mount, client, say, refused });
  let formCount = 0;

  // One control in a field, with its label and a place for the backend's reason
  function field(prefix, { key, max, kind }, value, label) {
    const id = `odin-edit-${prefix}-${key}`;
    const attributes = { class: 'ocs__input', id, maxlength: max, 'aria-describedby': `${id}-help ${id}-problem` };
    const control = kind === 'long'
      ? make('textarea', { ...attributes, rows: max > 1000 ? 8 : 4 })
      : make('input', { ...attributes, type: kind === 'url' ? 'url' : kind === 'email' ? 'email' : 'text' });
    control.value = value ?? '';
    const problem = make('small', { id: `${id}-problem`, hidden: true });
    const help = kind === 'image' ? say.help_image : kind === 'url' ? say.help_link : null;
    return {
      key, control, problem,
      element: make('div', { class: 'ocs__field' },
        make('label', { class: 'ocs__label', for: id }, label ?? say[`field_${key}`] ?? key),
        control,
        help ? make('small', { id: `${id}-help` }, help) : null,
        problem),
    };
  }

  // A form with a heading, its fields and a save button. `save(typed)` sends the change and
  // resolves to the backend's answer, or to null when nothing changed.
  function editForm({ title, fields, extra = [], save }) {
    formCount += 1;
    const titleId = `odin-edit-form-${formCount}`;
    const button = make('button', { class: 'ocs__btn medium accent', type: 'submit' }, say.save);
    const status = make('p', { role: 'status' });
    const form = make('form', { class: 'ocs__card ocs__stack', 'aria-labelledby': titleId },
      make('h3', { id: titleId }, title),
      fields.map((part) => part.element),
      extra,
      make('p', { class: 'ocs__links' }, button),
      status);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      for (const part of fields) {
        part.problem.hidden = true;
        part.problem.textContent = '';
        part.control.removeAttribute('aria-invalid');
      }
      button.disabled = true;
      status.textContent = say.saving;
      const typed = Object.fromEntries(fields.map((part) => [part.key, String(part.control.value ?? '')]));
      const answer = await save(typed);
      button.disabled = false;
      status.textContent = '';
      if (answer === null) { status.textContent = say.nothing_changed; return; }
      if (answer.status === 200) { status.textContent = say.saved; return; }
      if (refused(answer, reload)) return;
      status.append(make('span', { role: 'alert' }, answer.body?.message || say.save_failed));
      const errors = answer.status === 400 && answer.body?.errors ? answer.body.errors : {};
      for (const [key, problem] of Object.entries(errors)) {
        const part = fields.find((candidate) => candidate.key === key);
        if (part) {
          part.problem.textContent = fill(say.field_problem, { field: say[`field_${key}`] ?? key, problem });
          part.problem.hidden = false;
          part.control.setAttribute('aria-invalid', 'true');
        } else {
          status.append(' ', make('span', {}, problem));
        }
      }
    });
    return form;
  }

  function siteForm(site) {
    const fields = SITE_FIELDS.map((spec) => field('site', spec, site[spec.key]));
    let saved = { ...site };
    return editForm({
      title: say.site_title,
      fields,
      save: async (typed) => {
        const body = changes(saved, typed);
        if (Object.keys(body).length === 0) return null;
        const answer = await client.put('/api/odin/site', body);
        if (answer.status === 200 && answer.body) saved = answer.body;
        return answer;
      },
    });
  }

  function pageForm(name, details) {
    const fields = PAGE_FIELDS.map((spec) => field(`page-${name}`, spec, details[spec.key]));
    let saved = { ...details };
    return editForm({
      title: say.page_details,
      fields,
      save: async (typed) => {
        const body = changes(saved, typed);
        if (Object.keys(body).length === 0) return null;
        const answer = await client.put(`/api/odin/page?name=${encodeURIComponent(name)}`, body);
        if (answer.status === 200 && answer.body) saved = answer.body;
        return answer;
      },
    });
  }

  function sectionForm(page, section) {
    const prefix = `section-${page}-${section.name}`;
    const fields = SECTION_FIELDS.map((spec) => field(prefix, spec, section[spec.key]));
    // Each item's title and text, as a pair of fields under a heading with its number
    const items = (section.items ?? []).map((item, index) => ITEM_FIELDS.map((spec) =>
      field(`${prefix}-item${index}`, spec, item[spec.key], fill(say[`item_${spec.key}`], { n: index + 1 }))));
    const itemsProblem = make('small', { hidden: true });
    const extra = items.length
      ? [make('fieldset', { class: 'ocs__stack' }, make('legend', {}, say.items), items.flat().map((part) => part.element)), itemsProblem]
      : [];
    let saved = { ...section };
    // The items' problem is shown under them: it names the list, not one field
    const itemsPart = { key: 'items', control: { removeAttribute() {}, setAttribute() {}, value: '' }, problem: itemsProblem, element: null };
    const form = editForm({
      title: fill(say.section_title, { name: section.name }),
      fields: [...fields, itemsPart],
      extra,
      save: async (typed) => {
        delete typed.items;
        const body = changes(saved, typed);
        const changedList = changedItems(saved.items, items.map(([title, text]) => ({
          title: String(title.control.value ?? ''), text: String(text.control.value ?? ''),
        })));
        if (changedList !== null) body.items = changedList;
        if (Object.keys(body).length === 0) return null;
        const answer = await client.put(`/api/odin/section?page=${encodeURIComponent(page)}&name=${encodeURIComponent(section.name)}`, body);
        if (answer.status === 200 && answer.body) saved = answer.body;
        return answer;
      },
    });
    return form;
  }

  // The page chooser and the chosen page's forms
  async function showPage(name, holder) {
    holder.replaceChildren(make('p', { role: 'status' }, say.loading));
    const answer = await client.get(`/api/odin/page?name=${encodeURIComponent(name)}`);
    if (answer.status !== 200 || !Array.isArray(answer.body?.sections)) {
      holder.replaceChildren(messageBox(document, answer.status === 0 ? say.offline : say.content_failed,
        { label: say.retry, onClick: () => showPage(name, holder) }));
      return;
    }
    const listed = pages.find((page) => page.name === name) ?? {};
    holder.replaceChildren(
      pageForm(name, { title: listed.title ?? answer.body.title, description: listed.description ?? answer.body.description, menu: listed.menu ?? null }),
      ...answer.body.sections.map((section) => sectionForm(name, section)));
  }

  mount.replaceChildren(make('p', { role: 'status' }, say.loading));
  const [siteAnswer, pagesAnswer] = await Promise.all([client.get('/api/odin/site'), client.get('/api/odin/pages')]);
  const failed = [siteAnswer, pagesAnswer].find((answer) => answer.status !== 200);
  if (failed || !siteAnswer.body?.name || !Array.isArray(pagesAnswer.body?.pages)) {
    mount.replaceChildren(messageBox(document, failed?.status === 0 ? say.offline : say.content_failed, { label: say.retry, onClick: reload }));
    return;
  }
  const { pages } = pagesAnswer.body;
  const chooser = make('select', { class: 'ocs__input', id: 'odin-edit-page' },
    pages.map((page) => make('option', { value: page.name }, page.title)));
  const holder = make('div', { class: 'ocs__stack' });
  chooser.addEventListener('change', () => showPage(chooser.value, holder));

  // One stack holds the note and both parts, so each has room around it
  mount.replaceChildren(make('div', { class: 'ocs__stack' },
    make('p', {}, say.content_note),
    make('section', { class: 'ocs__stack', 'aria-labelledby': 'odin-edit-site' },
      make('h2', { id: 'odin-edit-site' }, say.site_heading),
      siteForm(siteAnswer.body)),
    make('section', { class: 'ocs__stack', 'aria-labelledby': 'odin-edit-pages' },
      make('h2', { id: 'odin-edit-pages' }, say.pages_heading),
      make('div', { class: 'ocs__field' }, make('label', { class: 'ocs__label', for: 'odin-edit-page' }, say.choose_page), chooser),
      holder),
  ));
  await showPage(pages[0].name, holder);
}

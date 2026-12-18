import { fill, h } from './dom.js';

const STATUSES = ['new', 'contacted', 'closed'];

export async function showPilots({ document, panel, client, say }) {
  const make = (tag, attrs, ...children) => h(document, tag, attrs, ...children);
  const filter = make('select', { class: 'ocs__input' },
    make('option', { value: 'attention' }, say.attention),
    make('option', { value: 'all' }, say.all_pilots),
    STATUSES.map(value => make('option', { value }, say['pilot_' + value])));
  const search = make('input', { class: 'ocs__input', type: 'search' });
  panel.classList.add('odin__pilots');
  const notice = make('p', { role: 'status' });
  const count = make('p', { role: 'status' });
  const list = make('div', { class: 'ocs__stack' });
  // The Inbox tab already names this part, so it has no heading of its own
  panel.replaceChildren(
    make('div', { class: 'odin__pilot-fields' },
      make('label', {}, say.pilot_search, search),
      make('label', {}, say.pilot_filter, filter)),
    notice, count, list);
  let data;
  let entries;

  // The kind of organization, about how many athletes and when the season starts, for a request
  // that gave them; nothing for an older one
  function details(row) {
    const facts = [
      row.kind && [say.pilot_kind, say.pilot_kind_names?.[row.kind] ?? row.kind],
      row.athletes && [say.pilot_athletes, String(row.athletes)],
      row.season && [say.pilot_season, row.season],
    ].filter(Boolean);
    if (!facts.length) return null;
    return make('dl', { class: 'ocs__facts' }, facts.map(([term, value]) => make('div', {}, make('dt', {}, term), make('dd', {}, value))));
  }

  function card(row) {
    const status = make('select', { class: 'ocs__input' }, STATUSES.map(value =>
      make('option', { value, selected: row.status === value }, say['pilot_' + value])));
    const date = make('input', { type: 'date', class: 'ocs__input', value: row.follow_up || '' });
    function syncDate() {
      date.disabled = status.value !== 'contacted';
      date.required = !date.disabled;
    }
    syncDate();
    status.addEventListener('change', syncDate);
    const save = make('button', { type: 'submit', class: 'ocs__btn small accent' }, say.save_pilot);
    const error = make('p', { role: 'alert' });
    const form = make('form', { class: 'ocs__stack odin__pilot-detail' },
      make('p', {}, row.name, ' · ', make('a', { href: 'mailto:' + row.email }, row.email)),
      make('p', {}, row.message), details(row), make('div', { class: 'odin__pilot-fields' },
        make('label', {}, say.pilot_status, status),
        make('label', {}, say.follow_up, date)),
      make('div', { class: 'ocs__links' }, save), error);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (save.disabled) return;
      save.disabled = true;
      save.textContent = say.pilot_saving;
      error.textContent = '';
      const answer = await client.put('/api/odin/pilots/' + row.id,
        { status: status.value, follow_up: date.disabled ? null : date.value });
      if (answer.status === 200) {
        notice.textContent = say.pilot_saved;
        await load();
      }
      else {
        error.textContent = answer.body?.message || say.pilot_update_failed;
        save.disabled = false;
        save.textContent = say.save_pilot;
      }
    });
    return make('li', {}, make('details', { class: 'odin__pilot-card' },
      make('summary', { class: 'odin__pilot-summary' },
        make('strong', {}, row.organization), ' · ', row.name, ' ',
        make('span', { class: 'odin__pilot-badge' }, say['pilot_' + row.status])),
      form));
  }

  function render() {
    if (!data) return;
    const query = search.value.trim().toLowerCase();
    const candidates = filter.value === 'attention'
      ? data.attention.map(id => entries.get(id)?.row).filter(Boolean)
      : data.requests.filter(row => filter.value === 'all' || row.status === filter.value);
    const rows = candidates.filter(row => [row.organization, row.name, row.email]
      .some(value => String(value ?? '').toLowerCase().includes(query)));
    count.textContent = fill(say.pilot_count, { shown: rows.length, total: data.requests.length });
    list.replaceChildren(rows.length
      ? make('ul', { class: 'odin__pilot-list' }, rows.map(row => entries.get(row.id).element))
      : make('p', {}, data.requests.length ? say.pilot_no_matches : say.no_pilots));
  }
  async function load() {
    const answer = await client.get('/api/odin/pilots');
    if (answer.status === 200) {
      data = answer.body;
      entries = new Map(data.requests.map(row => [row.id, { row, element: card(row) }]));
      render();
    } else {
      data = null;
      count.textContent = '';
      const retry = make('button', { type: 'button', class: 'ocs__btn small' }, say.retry);
      retry.addEventListener('click', load);
      list.replaceChildren(make('p', {}, say.pilot_failed), retry);
    }
  }
  filter.addEventListener('change', render);
  search.addEventListener('input', render);
  await load();
}

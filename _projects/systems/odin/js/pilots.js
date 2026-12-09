import { h } from './dom.js';

export async function showPilots({ document, panel, client, say }) {
  const make = (tag, attrs, ...children) => h(document, tag, attrs, ...children);
  const filter = make('select', { class: 'ocs__input' },
    make('option', { value: 'attention' }, say.attention),
    make('option', { value: 'all' }, say.all_pilots));
  panel.classList.add('odin__pilots');
  const notice = make('p', { role: 'status' });
  const list = make('div', { class: 'ocs__stack', 'aria-live': 'polite' });
  panel.replaceChildren(make('h2', {}, say.tab_pilots), make('label', {}, say.tab_pilots, ' ', filter), notice, list);
  let data;

  function card(row) {
    const status = make('select', { class: 'ocs__input' }, ['new', 'contacted', 'closed'].map(value =>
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
    const form = make('form', { class: 'ocs__stack odin__pilot-card' },
      make('div', { class: 'odin__pilot-heading' }, make('h3', {}, row.organization),
        make('span', { class: 'odin__pilot-badge' }, say['pilot_' + row.status])),
      make('p', {}, row.name, ' · ', make('a', { href: 'mailto:' + row.email }, row.email)),
      make('p', {}, row.message), make('div', { class: 'odin__pilot-fields' },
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
    return form;
  }

  function render() {
    if (!data) return;
    const byId = new Map(data.requests.map(row => [row.id, row]));
    const rows = filter.value === 'all' ? data.requests : data.attention.map(id => byId.get(id));
    list.replaceChildren(...(rows.length ? rows.map(card) : [make('p', {}, say.no_pilots)]));
  }
  async function load() {
    const answer = await client.get('/api/odin/pilots');
    if (answer.status === 200) {
      data = answer.body;
      render();
    } else {
      data = null;
      const retry = make('button', { type: 'button', class: 'ocs__btn small' }, say.retry);
      retry.addEventListener('click', load);
      list.replaceChildren(make('p', {}, say.pilot_failed), retry);
    }
  }
  filter.addEventListener('change', render);
  await load();
}

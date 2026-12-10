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
    const reply = make('div', { class: 'ocs__links' });
    if (row.ocs_person_id) {
      const openChat = make('button', { type: 'button', class: 'ocs__btn small accent' }, 'Open chat');
      const signIn = make('a', { href: 'https://pages.opencodingsociety.com/login', target: '_blank', rel: 'noopener noreferrer', hidden: true }, 'Sign in to OCS, then try Open chat again');
      openChat.addEventListener('click', async () => {
        if (openChat.disabled) return;
        openChat.disabled = true;
        openChat.textContent = 'Opening chat…';
        error.textContent = '';
        signIn.hidden = true;
        const answer = await client.post(`/api/odin/pilots/${row.id}/chat`);
        if (answer.status === 200 && /^https:\/\/pages\.opencodingsociety\.com\/dm\?dm=\d+$/.test(answer.body?.url)) {
          document.defaultView.location.assign(answer.body.url);
        } else {
          error.textContent = answer.body?.message || 'Could not open OCS chat. Please try again.';
          signIn.hidden = answer.status !== 401;
        }
        openChat.disabled = false;
        openChat.textContent = 'Open chat';
      });
      reply.append(openChat, signIn);
    } else {
      reply.append(make('a', { class: 'ocs__btn small', href: 'mailto:' + row.email }, 'Reply by email'));
    }
    const form = make('form', { class: 'ocs__stack odin__pilot-card' },
      make('div', { class: 'odin__pilot-heading' }, make('h3', {}, row.organization),
        make('span', { class: 'odin__pilot-badge' }, say['pilot_' + row.status])),
      make('p', {}, row.name, ' · ', make('a', { href: 'mailto:' + row.email }, row.email)),
      reply, make('p', {}, row.message), make('div', { class: 'odin__pilot-fields' },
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

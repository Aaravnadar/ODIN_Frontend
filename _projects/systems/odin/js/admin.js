// The admin page: every account, its demo runs and how many people have signed up
// (GET /api/odin/admin, which only an Admin may read). An account still waiting for verification
// can be activated here, through the template's own POST /api/user/<uid>/verify.

import { day, fill, h, messageBox, s, table, tiles, when } from './dom.js';

// The sign-ups chart's geometry, and each day's bar: one series, so one colour, from a zero line.
export const CHART = { width: 640, height: 200, left: 28, right: 8, top: 12, bottom: 28, gap: 2 };

export function signupBars(days, chart = CHART) {
  const most = Math.max(1, ...days.map((entry) => entry.count));
  const span = chart.width - chart.left - chart.right;
  const rise = chart.height - chart.top - chart.bottom;
  const slot = days.length ? span / days.length : span;
  return days.map((entry, index) => {
    const height = rise * (entry.count / most);
    return { ...entry, x: chart.left + index * slot + chart.gap / 2, width: Math.max(1, slot - chart.gap), y: chart.top + rise - height, height };
  });
}

function signupChart(document, days, say, locale) {
  const svg = (tag, attributes, ...children) => s(document, tag, attributes, ...children);
  const bars = signupBars(days);
  const most = Math.max(1, ...days.map((entry) => entry.count));
  const base = CHART.height - CHART.bottom;
  const marks = bars.map((bar, index) => {
    const label = fill(say.chart_bar, { date: day(bar.date, locale), count: bar.count });
    // Every other day is named under the axis, so the names do not run into each other
    const name = index % 2 === 0 || index === bars.length - 1
      ? svg('text', { class: 'odin__chart-axis', x: bar.x + bar.width / 2, y: base + 18, 'text-anchor': 'middle' }, day(bar.date, locale))
      : null;
    return svg('g', { class: 'odin__chart-mark', tabindex: '0', role: 'img', 'aria-label': label },
      svg('title', {}, label),
      svg('rect', { class: 'odin__chart-hit', x: bar.x, y: CHART.top, width: bar.width, height: base - CHART.top }),
      bar.count > 0 ? svg('rect', { class: 'odin__chart-bar', x: bar.x, y: bar.y, width: bar.width, height: bar.height, rx: 2 }) : null,
      name);
  });
  return h(document, 'figure', { class: 'odin__chart' },
    h(document, 'figcaption', {}, say.chart_title),
    svg('svg', { viewBox: `0 0 ${CHART.width} ${CHART.height}`, role: 'group', 'aria-label': say.chart_title },
      svg('g', { class: 'odin__chart-grid' },
        svg('line', { x1: CHART.left, x2: CHART.width - CHART.right, y1: base, y2: base }),
        svg('text', { x: CHART.left - 6, y: base, 'text-anchor': 'end', 'dominant-baseline': 'middle' }, 0),
        svg('line', { x1: CHART.left, x2: CHART.width - CHART.right, y1: CHART.top, y2: CHART.top }),
        svg('text', { x: CHART.left - 6, y: CHART.top, 'text-anchor': 'end', 'dominant-baseline': 'middle' }, most)),
      marks));
}

export function start({ document, mount, client, words, routes }) {
  const say = { ...words.common, ...words.page };
  const locale = document.documentElement.lang || undefined;
  const make = (tag, attributes, ...children) => h(document, tag, attributes, ...children);
  const band = (run) => say[`band_${run.band}`] ?? run.band;

  // An account's runs, folded away under their count
  function runsCell(account) {
    if (account.run_count === 0) return '0';
    return make('details', { class: 'odin__runs' },
      make('summary', { 'aria-label': fill(say.show_runs, { name: account.name }) }, account.run_count),
      make('ul', {}, account.runs.map((run) => make('li', {},
        `${when(run.taken_at, locale)}: ${run.score}${say.score_unit} (${band(run)}) · ${say.col_follow} ${run.pursuit_score}, ${say.col_jump} ${run.saccade_score}, ${say.col_hold} ${run.fixation_score}`))));
  }

  function statusCell(account) {
    if (account.active) return say.status_active;
    const button = make('button', { class: 'ocs__btn small accent', type: 'button' }, say.activate);
    const cell = make('span', { class: 'odin__status-cell' }, say.status_waiting, ' ', button);
    button.addEventListener('click', async () => {
      button.disabled = true;
      const answer = await client.post(`/api/user/${encodeURIComponent(account.uid)}/verify`);
      if (answer.status === 200) { load(); return; }
      button.disabled = false;
      cell.append(' ', make('span', { role: 'alert' }, answer.body?.message || fill(say.activate_failed, { uid: account.uid })));
    });
    return cell;
  }

  async function load() {
    mount.replaceChildren(make('p', { class: 'odin__status', role: 'status' }, say.loading));
    const answer = await client.get('/api/odin/admin');
    if (answer.status === 401) {
      mount.replaceChildren(messageBox(document, say.sign_in_needed, { label: say.sign_in, href: routes.login }));
      return;
    }
    if (answer.status === 403) {
      mount.replaceChildren(messageBox(document, say.forbidden));
      return;
    }
    if (answer.status !== 200 || !Array.isArray(answer.body?.accounts)) {
      mount.replaceChildren(messageBox(document, answer.status === 0 ? say.offline : say.failed, { label: say.retry, onClick: load }));
      return;
    }
    const data = answer.body;
    const refresh = make('button', { class: 'ocs__btn small accent', type: 'button' }, say.refresh);
    refresh.addEventListener('click', load);
    const latest = data.signups.latest.length
      ? make('ul', { class: 'odin__plain-list' }, data.signups.latest.map((row) => make('li', {}, `${row.name} (${row.uid}), ${row.role} · ${when(row.signed_up_at, locale)}`)))
      : make('p', {}, say.no_signups);
    mount.replaceChildren(
      make('p', { class: 'odin__actions' }, refresh),
      tiles(document, [
        { label: say.accounts, value: data.account_count },
        { label: say.active, value: data.active_count },
        { label: say.signups_total, value: data.signups.total },
        { label: say.signups_week, value: data.signups.last_7_days },
        { label: say.runs, value: data.run_count },
      ]),
      make('div', { class: 'odin__pair' },
        signupChart(document, data.signups.by_day, say, locale),
        make('section', { class: 'odin__panel', 'aria-labelledby': 'odin-latest-signups' },
          make('h2', { id: 'odin-latest-signups' }, say.latest_signups), latest)),
      table(document, say.table_caption,
        [say.col_name, say.col_uid, say.col_email, say.col_role, say.col_school, say.col_status, say.col_signed_up, say.col_runs, say.col_latest],
        data.accounts.map((account) => [
          account.name, account.uid, account.email ?? '', account.role, account.school ?? '', statusCell(account),
          account.signed_up_at ? when(account.signed_up_at, locale) : say.before_tracking,
          runsCell(account), account.latest_score === null ? '' : `${account.latest_score}${say.score_unit}`,
        ])),
    );
  }

  load();
}

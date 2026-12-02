// The records page: the signed-in visitor's saved demo runs (GET /api/odin/assessments), as
// figures, a chart of the overall score over time and a table of every run.

import { fill, h, messageBox, s, table, tiles, when } from './dom.js';

// The figures above the chart, from the runs newest first.
export function summary(runs) {
  if (runs.length === 0) return null;
  const scores = runs.map((run) => run.score);
  return {
    count: runs.length,
    latest: scores[0],
    best: Math.max(...scores),
    average: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
  };
}

// The chart's geometry: the plot's size and each run's point, oldest on the left.
export const CHART = { width: 640, height: 220, left: 36, right: 12, top: 12, bottom: 28 };

export function chartPoints(runs, chart = CHART) {
  const oldestFirst = [...runs].reverse();
  const span = chart.width - chart.left - chart.right;
  const rise = chart.height - chart.top - chart.bottom;
  const step = oldestFirst.length > 1 ? span / (oldestFirst.length - 1) : 0;
  return oldestFirst.map((run, index) => ({
    run,
    x: chart.left + (oldestFirst.length > 1 ? index * step : span / 2),
    y: chart.top + rise * (1 - run.score / 100),
  }));
}

// The score line: one series, in the theme's accent. Gridlines mark the band floors (50 and 75).
export function scoreChart(document, runs, say, locale) {
  const svg = (tag, attributes, ...children) => s(document, tag, attributes, ...children);
  const points = chartPoints(runs);
  const yOf = (score) => CHART.top + (CHART.height - CHART.top - CHART.bottom) * (1 - score / 100);
  const grid = [0, 50, 75, 100].map((score) => svg('g', { class: 'odin__chart-grid' },
    svg('line', { x1: CHART.left, x2: CHART.width - CHART.right, y1: yOf(score), y2: yOf(score) }),
    svg('text', { x: CHART.left - 8, y: yOf(score), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, score)));
  const line = points.length > 1
    ? svg('polyline', { class: 'odin__chart-line', points: points.map(({ x, y }) => `${x},${y}`).join(' ') })
    : null;
  const marks = points.map(({ run, x, y }) => {
    const label = fill(say.chart_point, { date: when(run.taken_at, locale), score: run.score });
    // A hit area larger than the point, so hovering near it shows the label
    return svg('g', { class: 'odin__chart-mark', tabindex: '0', role: 'img', 'aria-label': label },
      svg('title', {}, label),
      svg('circle', { class: 'odin__chart-hit', cx: x, cy: y, r: 14 }),
      svg('circle', { class: 'odin__chart-point', cx: x, cy: y, r: 5 }));
  });
  return h(document, 'figure', { class: 'odin__chart' },
    h(document, 'figcaption', {}, say.chart_title),
    svg('svg', { viewBox: `0 0 ${CHART.width} ${CHART.height}`, role: 'group', 'aria-label': say.chart_title }, grid, line, marks));
}

export function start({ document, mount, client, words, routes }) {
  const say = { ...words.common, ...words.page };
  const locale = document.documentElement.lang || undefined;

  async function load() {
    mount.replaceChildren(h(document, 'p', { class: 'odin__status', role: 'status' }, say.loading));
    const answer = await client.get('/api/odin/assessments');
    if (answer.status === 401 || answer.status === 403) {
      mount.replaceChildren(messageBox(document, say.sign_in_needed, { label: say.sign_in, href: routes.login }));
      return;
    }
    if (answer.status !== 200 || !Array.isArray(answer.body?.runs)) {
      mount.replaceChildren(messageBox(document, answer.status === 0 ? say.offline : say.failed, { label: say.retry, onClick: load }));
      return;
    }
    const { runs, name, uid } = answer.body;
    const who = h(document, 'p', { class: 'odin__aside' }, fill(say.signed_in_as, { name, uid }));
    if (runs.length === 0) {
      mount.replaceChildren(who, messageBox(document, say.empty, { label: say.try_demo, href: routes.eye_test }));
      return;
    }
    const figures = summary(runs);
    const band = (run) => say[`band_${run.band}`] ?? run.band;
    mount.replaceChildren(
      who,
      tiles(document, [
        { label: say.runs, value: figures.count },
        { label: say.latest, value: `${figures.latest}${say.score_unit}` },
        { label: say.best, value: `${figures.best}${say.score_unit}` },
        { label: say.average, value: `${figures.average}${say.score_unit}` },
      ]),
      scoreChart(document, runs, say, locale),
      table(document, say.table_caption,
        [say.col_date, say.col_follow, say.col_jump, say.col_hold, say.col_overall, say.col_band],
        runs.map((run) => [when(run.taken_at, locale), run.pursuit_score, run.saccade_score, run.fixation_score, run.score, band(run)])),
      h(document, 'p', { class: 'ocs__links' }, h(document, 'a', { class: 'ocs__btn', href: routes.eye_test }, say.try_demo)),
    );
  }

  load();
}

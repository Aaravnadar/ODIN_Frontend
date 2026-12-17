// The chat in the bottom-right corner of every ODIN page. A visitor asks a question about ODIN and
// the backend answers it from its own list of answers (POST /api/odin/chat), with a link to the
// page that says more. The chat also holds the page's feedback: "Was this page helpful?", Yes or
// No and an optional note (POST /api/odin/feedback). No name or email is asked for.
//
// The chat button stays hidden until the backend sends the chat's greeting (GET /api/odin/chat),
// so a backend without the chat leaves the page as it was.
//
// The button is a small chat icon. With a mouse, resting on it shows the chat as a preview, and
// the preview goes away when the mouse leaves the icon, unless it moves on to the preview, where a
// question can be asked as usual. Clicking the icon (or tapping it, on a touch screen) opens the
// chat and keeps it open until it is closed.
// Written with the help of an AI tool.

import { fill, h, s } from './dom.js';

export const CHAT_PATH = '/api/odin/chat';
export const FEEDBACK_PATH = '/api/odin/feedback';
export const QUESTION_MAX = 300;
export const NOTE_MAX = 500;
// How long the preview waits, once the mouse has left, before it goes: long enough to cross the
// small gap between the icon and the preview.
export const LEAVE_DELAY = 200;

// A speech bubble, drawn in the text's colour. It is decoration: the button's label says what it does.
function bubble(document) {
  return s(document, 'svg', { viewBox: '0 0 20 20', width: '24', height: '24', fill: 'none', stroke: 'currentColor',
    'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' },
  s(document, 'path', { d: 'M4 4h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z' }));
}

// The words the backend sends for an answer it could not give: its own message, or the chat's
// line for no connection or another problem.
export function problemText(answer, say) {
  if (answer.status === 0) return say.offline;
  return typeof answer.body?.message === 'string' && answer.body.message ? answer.body.message : say.failed;
}

export async function startChat({ document, mount, client, words: say, page, routes }) {
  if (!mount) return false;
  const opening = await client.get(CHAT_PATH);
  const greeting = opening.body?.greeting;
  const suggestions = Array.isArray(opening.body?.suggestions) ? opening.body.suggestions.filter((q) => typeof q === 'string') : [];
  // No chat in the backend yet, or no connection: the page stays as it was
  if (opening.status !== 200 || typeof greeting !== 'string' || !greeting) return false;

  const make = (tag, attributes, ...children) => h(document, tag, attributes, ...children);
  const pageKnown = typeof page === 'string' && page.length > 0;

  // The chat icon in the corner, and the panel it opens. The icon has no words, so its label names it.
  const launcher = make('button', { class: 'ocs__btn accent fill odin__chat-launcher', type: 'button', 'aria-label': say.open,
    'aria-expanded': 'false', 'aria-controls': 'odin-chat-panel' }, bubble(document));
  const close = make('button', { class: 'ocs__btn small accent', type: 'button', 'aria-label': say.close }, '×');
  const log = make('div', { class: 'odin__chat-log', role: 'log', 'aria-live': 'polite', tabindex: '0', 'aria-label': say.log_label });
  const tips = make('div', { class: 'ocs__links odin__chat-tips', role: 'group', 'aria-label': say.suggestions_label });
  const input = make('input', { class: 'ocs__input', id: 'odin-chat-question', type: 'text', maxlength: QUESTION_MAX,
    autocomplete: 'off', placeholder: say.placeholder });
  const send = make('button', { class: 'ocs__btn small accent fill', type: 'submit' }, say.send);
  const form = make('form', { class: 'odin__chat-form' },
    make('label', { class: 'odin__visually-hidden', for: 'odin-chat-question' }, say.question_label), input, send);
  const toFeedback = make('button', { class: 'ocs__btn small accent', type: 'button', hidden: !pageKnown }, say.feedback);
  const chatView = make('div', { class: 'odin__chat-view' }, log, tips, form,
    make('p', { class: 'odin__chat-foot' }, make('span', {}, say.notice), toFeedback));

  // The feedback view: the question, Yes and No, an optional note, and the send button
  const yes = make('button', { class: 'ocs__btn small accent', type: 'button', 'aria-pressed': 'false', 'data-helpful': 'true' }, say.answer_yes);
  const no = make('button', { class: 'ocs__btn small accent', type: 'button', 'aria-pressed': 'false', 'data-helpful': 'false' }, say.answer_no);
  const note = make('textarea', { class: 'ocs__input', id: 'odin-chat-note', rows: 3, maxlength: NOTE_MAX, 'aria-describedby': 'odin-chat-note-hint' });
  const feedbackLine = make('p', { role: 'status', class: 'odin__chat-status' });
  const sendFeedback = make('button', { class: 'ocs__btn small accent fill', type: 'submit' }, say.feedback_send);
  const back = make('button', { class: 'ocs__btn small accent', type: 'button' }, say.back);
  const feedbackForm = make('form', { class: 'ocs__stack odin__chat-feedback', 'aria-labelledby': 'odin-chat-feedback-title' },
    make('h3', { id: 'odin-chat-feedback-title' }, say.feedback_question),
    make('p', { class: 'ocs__links', role: 'group', 'aria-labelledby': 'odin-chat-feedback-title' }, yes, no),
    make('label', { class: 'ocs__field' }, make('span', { class: 'ocs__label' }, say.note_label), note),
    make('p', { id: 'odin-chat-note-hint', class: 'odin__chat-hint' }, say.note_hint),
    feedbackLine,
    make('p', { class: 'ocs__links' }, sendFeedback, back));
  const feedbackView = make('div', { class: 'odin__chat-view', hidden: true }, feedbackForm);

  const title = make('h2', { id: 'odin-chat-title' }, say.title);
  const panel = make('section', { class: 'ocs__card odin__chat-panel', id: 'odin-chat-panel', 'aria-labelledby': 'odin-chat-title', hidden: true },
    make('div', { class: 'odin__chat-head' }, title, close),
    chatView,
    feedbackView);

  // One line in the log, from the visitor or from the chat. A screen reader hears who said it.
  function write(line, from, ...children) {
    line.replaceChildren(make('span', { class: 'odin__visually-hidden' }, from === 'you' ? say.you : say.bot, ': '),
      ...children.filter(Boolean).map((child) => (typeof child === 'string' ? make('span', {}, child) : child)));
    if (typeof log.scrollTo === 'function') log.scrollTo({ top: log.scrollHeight });
    return line;
  }
  function addLine(from, ...children) {
    const line = make('p', { class: 'odin__chat-line', 'data-from': from });
    log.append(line);
    return write(line, from, ...children);
  }

  // The questions the chat offers, as buttons that ask them
  function offer(questions) {
    tips.replaceChildren(...questions.map((question) => {
      const tip = make('button', { class: 'ocs__btn small accent', type: 'button' }, question);
      tip.addEventListener('click', () => ask(question));
      return tip;
    }));
    tips.hidden = questions.length === 0;
  }

  let asking = false;
  async function ask(question) {
    const text = String(question ?? '').trim();
    if (!text || asking) return;
    asking = true;
    send.disabled = true;
    addLine('you', text);
    input.value = '';
    // The chat's line says it is looking, then takes the answer's place
    const reply = addLine('bot', say.thinking);
    const answer = await client.post(CHAT_PATH, { question: text.slice(0, QUESTION_MAX) });
    if (answer.status === 200 && typeof answer.body?.answer === 'string') {
      const link = answer.body.page;
      const where = link && Object.hasOwn(routes, link.name) ? routes[link.name] : null;
      write(reply, 'bot', answer.body.answer, where && ' ',
        where && make('a', { class: 'odin__chat-more', href: where }, fill(say.read_more, { page: link.title })));
      offer(Array.isArray(answer.body.suggestions) ? answer.body.suggestions.filter((q) => typeof q === 'string') : []);
    } else {
      write(reply, 'bot', problemText(answer, say));
    }
    send.disabled = false;
    asking = false;
  }

  // The chat is shut, shown as a preview while the mouse is on it, or open until it is closed.
  // The place it sits in says which, as data-chat, for the styles.
  let mode = 'shut';
  let leaving = null;
  function show(next) {
    clearTimeout(leaving);
    leaving = null;
    mode = next;
    panel.hidden = next === 'shut';
    launcher.setAttribute('aria-expanded', String(next === 'open'));
    mount.setAttribute('data-chat', next);
  }
  function open() {
    show('open');
    (feedbackView.hidden ? input : yes).focus();
  }
  function shut() {
    show('shut');
    launcher.focus();
  }

  // The preview, for a mouse only: a touch screen has no resting, so a tap opens the chat instead.
  // Leaving the icon or the preview starts a short wait; coming back to either one stops it.
  const isMouse = (event) => event?.pointerType === 'mouse';
  launcher.addEventListener('pointerenter', (event) => {
    if (isMouse(event) && mode === 'shut') show('preview');
  });
  mount.addEventListener('pointerenter', () => {
    clearTimeout(leaving);
    leaving = null;
  });
  mount.addEventListener('pointerleave', (event) => {
    if (!isMouse(event) || mode !== 'preview') return;
    clearTimeout(leaving);
    leaving = setTimeout(() => {
      if (mode === 'preview') show('shut');
    }, LEAVE_DELAY);
  });

  // Feedback: which answer is picked, and sending it
  let helpful = null;
  for (const choice of [yes, no]) {
    choice.addEventListener('click', () => {
      helpful = choice === yes;
      yes.setAttribute('aria-pressed', String(helpful));
      no.setAttribute('aria-pressed', String(!helpful));
      feedbackLine.textContent = '';
    });
  }
  function showFeedback(shown) {
    sendFeedback.hidden = false;
    feedbackLine.textContent = '';
    feedbackView.hidden = !shown;
    chatView.hidden = shown;
    (shown ? yes : input).focus();
  }
  toFeedback.addEventListener('click', () => showFeedback(true));
  back.addEventListener('click', () => showFeedback(false));
  feedbackForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (helpful === null) {
      feedbackLine.textContent = say.feedback_pick;
      yes.focus();
      return;
    }
    sendFeedback.disabled = true;
    feedbackLine.textContent = say.sending;
    const answer = await client.post(FEEDBACK_PATH, { page, helpful, note: String(note.value ?? '').trim().slice(0, NOTE_MAX) || null });
    sendFeedback.disabled = false;
    if (answer.status === 201) {
      feedbackLine.textContent = say.feedback_thanks;
      helpful = null;
      note.value = '';
      yes.setAttribute('aria-pressed', 'false');
      no.setAttribute('aria-pressed', 'false');
      sendFeedback.hidden = true;
      return;
    }
    feedbackLine.textContent = answer.status === 0 ? say.offline : (answer.body?.message || say.feedback_failed);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    return ask(input.value);
  });
  // The icon opens the chat, from shut or from the preview, and closes it when it is open
  launcher.addEventListener('click', () => (mode === 'open' ? shut() : open()));
  close.addEventListener('click', shut);
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') shut();
  });

  addLine('bot', greeting);
  offer(suggestions);
  mount.replaceChildren(panel, launcher);
  mount.setAttribute('data-chat', mode);
  mount.hidden = false;
  return true;
}

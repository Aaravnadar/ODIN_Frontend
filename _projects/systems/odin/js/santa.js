// A small pixel Santa that follows the pointer. It is a Christmas decoration: it shows only while
// the visitor's theme is the Christmas one (js/season.js), and the Pixel Santa switch on the
// Preferences page can still turn it off.
import { isChristmas } from './season.js';

// Pixel art uses one character per pixel. Dots are transparent.
const sprite = [
  '......WWW.......',
  '.....WRRRW......',
  '....WRRRRRW.....',
  '...WRRRRRRRW....',
  '..WWWWWWWWWW....',
  '...SPPSPPS......',
  '...SPKSPKS......',
  '...WPPPPPW......',
  '..WWWWPWWWW.....',
  '...WWWWWWW......',
  '..RRRWWWRRR.....',
  '.WRRRRWRRRRW....',
  '..RRKKYKKRR.....',
  '...RRRRRRR......',
  '...KK...KK......',
  '..KKK...KKK.....',
];

const colors = {
  W: '#fff4e6',
  R: '#ce273c',
  P: '#ffc197',
  S: '#b87859',
  K: '#292434',
  Y: '#ffc64d',
};

const preferenceKey = 'odin.pixelSanta';
const toggle = document.querySelector('[data-odin-santa-toggle]');

function readPreference() {
  try {
    return window.localStorage.getItem(preferenceKey) !== 'off';
  } catch {
    return true;
  }
}

let enabled = readPreference();

// Asked on every move, and whenever the theme script rewrites the html element's style (below),
// so picking, previewing or resetting a theme is followed without a reload
const festive = () => isChristmas(document.documentElement, window.SitePreferences?.PRESETS);

const mouseMotion = window.matchMedia(
  '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)',
);
const santa = document.createElement('canvas');
santa.width = santa.height = 16;
santa.className = 'odin__cursor-santa';
santa.setAttribute('aria-hidden', 'true');
santa.hidden = true;

const pixels = santa.getContext('2d');
if (pixels) {
  for (const [y, row] of sprite.entries()) {
    for (const [x, color] of [...row].entries()) {
      if (color === '.') continue;
      pixels.fillStyle = colors[color];
      pixels.fillRect(x, y, 1, 1);
    }
  }
  document.body.append(santa);

  const hide = () => { santa.hidden = true; };
  if (toggle) {
    toggle.checked = enabled;
    toggle.addEventListener('change', () => {
      enabled = toggle.checked;
      if (!enabled) hide();
      try {
        window.localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
      } catch {
        // Keep the choice on this page if browser storage is unavailable.
      }
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== preferenceKey && event.key !== null) return;
    enabled = readPreference();
    if (toggle) toggle.checked = enabled;
    if (!enabled) hide();
  });

  window.addEventListener('pointermove', (event) => {
    if (!enabled || !festive() || !mouseMotion.matches || event.pointerType !== 'mouse') {
      hide();
      return;
    }

    const size = 32;
    const gap = 12;
    const x = event.clientX + gap + size > window.innerWidth
      ? Math.max(0, event.clientX - gap - size)
      : event.clientX + gap;
    const y = event.clientY + gap + size > window.innerHeight
      ? Math.max(0, event.clientY - gap - size)
      : event.clientY + gap;

    santa.style.transform = `translate(${x}px, ${y}px)`;
    santa.hidden = false;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  mouseMotion.addEventListener('change', hide);
  // A theme can change while the pointer rests (a preview picked by keyboard, a theme that
  // arrives from the account), so the Santa also leaves as soon as the colours stop being Christmas's
  new MutationObserver(() => { if (!festive()) hide(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
}

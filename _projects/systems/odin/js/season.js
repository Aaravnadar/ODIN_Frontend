// Says whether the page is wearing the Christmas theme, so the Santa by the pointer (js/santa.js)
// shows with that theme and no other.
//
// The OCS theme script (assets/js/user-preferences.js) keeps no name for the theme a visitor has.
// It writes the theme's colours on the html element as custom properties, and it matches a theme
// by its colours, as its own wallpaper does. So this reads the same three properties and compares
// them with the Christmas preset the theme script holds. The colours are never copied here: a
// change to the preset is followed without a change in this file.
//
// Matching by colour means any theme with those three colours counts: the preset itself, the AI
// theme's Christmas suggestion (it has the same colours) and a custom theme saved from either.

// The custom properties the theme script writes for a theme's ground, text and accent
const PROPERTIES = { bg: '--pref-bg-color', text: '--pref-text-color', accent: '--pref-accent-color' };

// A colour as written, without the differences that do not change it
const plain = (color) => String(color ?? '').trim().toLowerCase();

// True when the three colours on `root` are the Christmas preset's. `presets` is the theme
// script's list (window.SitePreferences.PRESETS). False when there is no such preset, when no
// theme is on (the properties are empty after a reset), and for every other theme.
export function isChristmas(root, presets) {
  const christmas = presets?.Christmas;
  if (!christmas) return false;
  return Object.entries(PROPERTIES).every(([part, property]) => {
    const wanted = plain(christmas[part]);
    return wanted !== '' && plain(root.style.getPropertyValue(property)) === wanted;
  });
}

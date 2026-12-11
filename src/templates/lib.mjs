import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const imgMeta = JSON.parse(readFileSync(fileURLToPath(new URL('../data-images.json', import.meta.url)), 'utf8'));

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const attr = esc;

/** Percent-encode non-ASCII path segments so links work everywhere. */
export const href = (path) => encodeURI(path);

export const serviceUrl = (slug) => href(`/myservice/${slug}/`);
export const projectUrl = (slug) => href(`/myproject/${slug}/`);

/**
 * Responsive <img>. All photos are pre-rendered as webp at 480/960/1600 px.
 * @param {string} name   base name in /assets/img/photos
 * @param {object} o      { alt, sizes, cls, eager, fetchpriority }
 */
export function img(name, o = {}) {
  const m = imgMeta[name];
  if (!m) throw new Error(`Unknown image: ${name}`);
  const { alt = '', sizes = '100vw', cls = '', eager = false, priority = false } = o;
  const srcset = m.sizes.map((w) => `/assets/img/photos/${name}-${w}.webp ${w}w`).join(', ');
  const def = m.sizes.find((w) => w >= 960) || m.sizes[m.sizes.length - 1];
  const w = def;
  const h = Math.round((m.h * def) / m.w);
  return `<img src="/assets/img/photos/${name}-${def}.webp" srcset="${srcset}" sizes="${sizes}" width="${w}" height="${h}" alt="${attr(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'loading="eager"' : 'loading="lazy"'} decoding="async"${priority ? ' fetchpriority="high"' : ''}>`;
}

export const imgLargest = (name) => {
  const m = imgMeta[name];
  return `/assets/img/photos/${name}-${m.sizes[m.sizes.length - 1]}.webp`;
};

const svg = (d, extra = '', cls = '') =>
  `<svg class="icon${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;

export const icon = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', '', 'icon--arrow'),
  arrowUpRight: svg('<path d="M7 17 17 7M8 7h9v9"/>', '', 'icon--arrow'),
  arrowLeft: svg('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
  pause: svg('<path d="M9 6v12M15 6v12"/>'),
  play: svg('<path d="M8 5.5v13l10.5-6.5z"/>'),
  phone: svg('<path d="M5 4h3.2l1.6 4-2 1.3a11 11 0 0 0 6.9 6.9l1.3-2 4 1.6V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>'),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/>'),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  check: svg('<path d="m5 12.5 4.2 4.2L19 7"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  chevron: svg('<path d="m6 9 6 6 6-6"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  doc: svg('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
  shield: svg('<path d="M12 3 5 6v5.5c0 4.3 3 8.2 7 9.5 4-1.3 7-5.2 7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
  ruler: svg('<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>'),
  crane: svg('<path d="M6 21V4l14 3M6 4 3 7M6 8h14M17 7v6M15 13h4v2h-4z"/><path d="M3 21h8"/>'),
  home: svg('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'),
  factory: svg('<path d="M3 21V10l5 3V10l5 3V7l5-3v17z"/><path d="M3 21h18"/>'),
  expand: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  user: svg('<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
};

/** Decorative arch with "rungs" — derived from the logo's arch. */
export const archLines = (cls = '') => `<svg class="arch-lines ${cls}" viewBox="0 0 400 210" fill="none" aria-hidden="true" focusable="false">
  <path pathLength="1" d="M10 205a190 190 0 0 1 380 0" stroke="currentColor" stroke-width="1.5"/>
  <path pathLength="1" d="M34 205a166 166 0 0 1 332 0" stroke="currentColor" stroke-width="1.5"/>
  ${Array.from({ length: 19 }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / 18;
    const c = Math.cos(a), s = Math.sin(a);
    const x1 = 200 + 166 * c, y1 = 205 - 166 * s, x2 = 200 + 190 * c, y2 = 205 - 190 * s;
    return `<path pathLength="1" style="--i:${i}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="currentColor" stroke-width="1.5"/>`;
  }).join('')}
</svg>`;

export const pad = (n) => String(n).padStart(2, '0');

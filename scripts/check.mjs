// Static QA for the built site (dist/): broken internal links & assets, missing alt,
// <h1> count, duplicate <title>/description, missing canonical. Exit code 1 on errors.
// Usage: npm run check   (run `npm run build` first)
//        BASE_PATH=/prestyzhbud OUT_DIR=_site node scripts/check.mjs   (GitHub Pages build)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.env.OUT_DIR || 'dist';
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const dist = join(root, outDir);
if (!existsSync(dist)) {
  console.error(`${outDir}/ not found — run \`npm run build\` first`);
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const errors = [];
const warnings = [];
const titles = new Map();
const descs = new Map();

const resolveUrl = (url, fromFile) => {
  let u = url.split('#')[0].split('?')[0];
  if (!u) return null; // pure fragment
  try { u = decodeURI(u); } catch { /* keep raw */ }
  if (BASE && u.startsWith('/')) {
    if (u !== BASE && !u.startsWith(BASE + '/')) return { missingBase: true };
    u = u.slice(BASE.length) || '/';
  }
  const base = u.startsWith('/') ? join(dist, u) : join(dirname(fromFile), u);
  if (u.endsWith('/')) return join(base, 'index.html');
  return base;
};

const attrRe = /\b(href|src|srcset|action)="([^"]*)"/g;

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const page = '/' + relative(dist, file).replace(/index\.html$/, '');
  const isRedirect = html.includes('http-equiv="refresh"');

  // links & assets
  for (const [, attr, value] of html.matchAll(attrRe)) {
    const urls = attr === 'srcset' ? value.split(',').map((s) => s.trim().split(/\s+/)[0]) : [value];
    for (const url of urls) {
      if (!url || /^(https?:|mailto:|tel:|data:|javascript:|#)/.test(url)) continue;
      if (url === BASE + '/send.php') { if (!existsSync(join(dist, 'send.php'))) errors.push(`${page}: send.php missing`); continue; }
      const target = resolveUrl(url, file);
      if (target && target.missingBase) errors.push(`${page}: ${attr} without base path ${BASE} → ${url}`);
      else if (target && !existsSync(target)) errors.push(`${page}: broken ${attr} → ${url}`);
    }
  }

  // in-page anchors (#id) must exist
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
    if (!html.includes(`id="${id}"`)) errors.push(`${page}: anchor #${id} has no target`);
  }
  // aria-controls / aria-labelledby targets
  for (const [, attr, ids] of html.matchAll(/\b(aria-controls|aria-labelledby|aria-describedby|for)="([^"]+)"/g)) {
    for (const id of ids.split(/\s+/)) if (!html.includes(`id="${id}"`)) errors.push(`${page}: ${attr}="${id}" has no target`);
  }
  // duplicate ids
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) errors.push(`${page}: duplicate id(s) ${[...new Set(dup)].join(', ')}`);

  if (isRedirect) continue;

  // images need alt (empty alt allowed for decorative)
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(tag)) errors.push(`${page}: <img> without alt: ${tag.slice(0, 80)}`);

  // one h1
  const h1 = (html.match(/<h1\b/g) || []).length;
  if (h1 !== 1) errors.push(`${page}: ${h1} <h1> elements`);

  // title / description / canonical
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title) errors.push(`${page}: missing <title>`);
  if (!desc) errors.push(`${page}: missing meta description`);
  if (!/<link rel="canonical"/.test(html) && !page.startsWith('/404')) warnings.push(`${page}: no canonical`);
  if (title) titles.set(title, [...(titles.get(title) || []), page]);
  if (desc) descs.set(desc, [...(descs.get(desc) || []), page]);
  if (title && title.length > 75) warnings.push(`${page}: long title (${title.length})`);
  if (desc && (desc.length < 70 || desc.length > 200)) warnings.push(`${page}: description length ${desc.length}`);
}

for (const [t, ps] of titles) if (ps.length > 1) errors.push(`duplicate title "${t}": ${ps.join(', ')}`);
for (const [d, ps] of descs) if (ps.length > 1) warnings.push(`duplicate description: ${ps.join(', ')}`);

// CSS url() targets resolve
for (const css of files.filter((f) => f.endsWith('.css'))) {
  for (const [, u] of readFileSync(css, 'utf8').matchAll(/url\(['"]?(\/[^'")]+)/g)) {
    const t = resolveUrl(u, css);
    if (t && t.missingBase) errors.push(`${relative(dist, css)}: url() without base path → ${u}`);
    else if (t && !existsSync(t)) errors.push(`${relative(dist, css)}: broken url() → ${u}`);
  }
}

// sitemap entries resolve
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
for (const [, loc] of sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)) {
  const t = join(dist, decodeURI(loc), loc.endsWith('/') ? 'index.html' : '');
  if (!existsSync(t)) errors.push(`sitemap: ${loc} not built`);
}

warnings.forEach((w) => console.log('warn  ' + w));
errors.forEach((e) => console.log('ERROR ' + e));
console.log(`\nChecked ${htmlFiles.length} HTML files, ${files.length} files total: ${errors.length} errors, ${warnings.length} warnings.`);
process.exit(errors.length ? 1 : 0);

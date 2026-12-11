// Static site generator: renders every page into ./dist using the original
// prestyzhbud.com URL structure (so search rankings and old links keep working).
import { mkdirSync, writeFileSync, cpSync, rmSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { site } from '../src/data/site.mjs';
import { services } from '../src/data/services.mjs';
import { projects } from '../src/data/projects.mjs';
import { home } from '../src/templates/home.mjs';
import {
  servicesHub, servicePage, equipmentPage, projectsPage, projectPage,
  aboutPage, contactPage, jobPage, notFoundPage, redirectPage,
} from '../src/templates/pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// Production (prestyzhbud.com) builds to dist/ at the domain root.
// GitHub Pages preview: BASE_PATH=/prestyzhbud OUT_DIR=_site PREVIEW=1 npm run build
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const PREVIEW = !!process.env.PREVIEW;
const dist = join(root, process.env.OUT_DIR || 'dist');
const src = join(root, 'src');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// assets
cpSync(join(src, 'assets'), join(dist, 'assets'), { recursive: true });
cpSync(join(src, 'public'), dist, { recursive: true });

const hash = createHash('sha1')
  .update(readFileSync(join(src, 'assets/css/main.css')))
  .update(readFileSync(join(src, 'assets/js/main.js')))
  .digest('hex')
  .slice(0, 10);
const ctx = { assetsVersion: hash };

const pages = [];
const write = (path, html, { sitemap = true, priority = '0.6' } = {}) => {
  const file = path.endsWith('.html') ? join(dist, path) : join(dist, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (sitemap) pages.push({ path, priority });
};

write('/', home(ctx), { priority: '1.0' });
write('/our-services/', servicesHub(ctx), { priority: '0.9' });
for (const s of services) {
  write(`/myservice/${s.slug}/`, s.equipment ? equipmentPage(ctx, s) : servicePage(ctx, s), { priority: '0.8' });
}
write('/projects/', projectsPage(ctx), { priority: '0.8' });
for (const p of projects) write(`/myproject/${p.slug}/`, projectPage(ctx, p), { priority: '0.6' });
write('/about/', aboutPage(ctx), { priority: '0.7' });
write('/contact/', contactPage(ctx), { priority: '0.7' });
write('/job/', jobPage(ctx), { priority: '0.3' });
write('/404.html', notFoundPage(ctx), { sitemap: false });

// Old duplicate URLs → canonical ones (also handled by .htaccess with 301).
const redirects = {
  '/myservice/construction-machinery/': '/myservice/orenda-budtechnika/',
  '/звяжіться-з-нами/': '/contact/',
  '/myservice/': '/our-services/',
  '/projects/page/2/': '/projects/',
};
for (const [from, to] of Object.entries(redirects)) write(from, redirectPage(to), { sitemap: false });

// sitemap + robots
const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map((p) => `  <url><loc>${site.url}${encodeURI(p.path)}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`)
  .join('\n')}
</urlset>
`,
);
writeFileSync(
  join(dist, 'robots.txt'),
  PREVIEW
    ? 'User-agent: *\nDisallow: /\n' // preview copy must not compete with the real site in search
    : `User-agent: *\nAllow: /\nDisallow: /send.php\n\nSitemap: ${site.url}/sitemap.xml\n`,
);

// Sub-path hosting (GitHub Pages project site): prefix every root-relative URL with BASE.
if (BASE || PREVIEW) {
  const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
  const prefix = (u) => (u.startsWith('/') && !u.startsWith('//') ? BASE + u : u);
  for (const file of walk(dist)) {
    if (file.endsWith('.html')) {
      let html = readFileSync(file, 'utf8');
      html = html
        .replace(/(\s(?:href|src|action|poster|data-href)=")(\/[^"]*)"/g, (_, a, u) => `${a}${prefix(u)}"`)
        .replace(/(\ssrcset=")([^"]*)"/g, (_, a, v) => `${a}${v.split(',').map((part) => { const [u, ...rest] = part.trim().split(/\s+/); return [prefix(u), ...rest].join(' '); }).join(', ')}"`)
        .replace(/(http-equiv="refresh" content="0; ?url=)(\/[^"]*)"/g, (_, a, u) => `${a}${prefix(u)}"`);
      if (PREVIEW && !html.includes('name="robots"')) html = html.replace('<meta name="viewport"', '<meta name="robots" content="noindex, nofollow">\n<meta name="viewport"');
      writeFileSync(file, html);
    } else if (file.endsWith('.css')) {
      writeFileSync(file, readFileSync(file, 'utf8').replace(/url\((['"]?)\/(?!\/)/g, `url($1${BASE}/`));
    } else if (file.endsWith('.webmanifest')) {
      writeFileSync(file, readFileSync(file, 'utf8').replace(/("(?:src|start_url)":\s*")\//g, `$1${BASE}/`));
    }
  }
  // GitHub Pages: serve files as-is (no Jekyll processing)
  writeFileSync(join(dist, '.nojekyll'), '');
}

if (!existsSync(join(dist, 'favicon.png'))) console.warn('favicon.png missing');
console.log(`Built ${pages.length} pages + ${Object.keys(redirects).length} redirects → ${process.env.OUT_DIR || 'dist'}/${BASE ? ` (base ${BASE})` : ''}${PREVIEW ? ' [preview]' : ''} (assets v=${hash})`);

import { site, advantages, turnkeySteps } from '../data/site.mjs';
import { projects, projectBySlug, categories } from '../data/projects.mjs';
import { services, serviceBySlug } from '../data/services.mjs';
import { esc, icon, img, pad, projectUrl, serviceUrl, archLines } from './lib.mjs';
import { quoteForm } from './layout.mjs';

export const sectionHead = ({ eyebrow, title, text, id, action, cls = '' }) => `<div class="shead ${cls}">
  <div class="shead__main">
    ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
    <h2 class="shead__title"${id ? ` id="${id}"` : ''} data-split>${title}</h2>
  </div>
  ${text || action ? `<div class="shead__aside">${text ? `<p>${text}</p>` : ''}${action || ''}</div>` : ''}
</div>`;

export function projectCard(p, { sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw', cls = '', eager = false, headingLevel = 3, image } = {}) {
  const h = `h${headingLevel}`;
  return `<article class="pcard ${cls}" data-category="${p.category}">
  <a class="pcard__link" href="${projectUrl(p.slug)}">
    <div class="pcard__media">${img(image || p.images[0], { alt: p.title, sizes, eager })}</div>
    <div class="pcard__body">
      <p class="pcard__meta"><span>${esc(categories[p.category])}</span><span>${esc(p.work)}</span></p>
      <${h} class="pcard__title">${esc(p.title)}</${h}>
      <p class="pcard__loc">${icon.pin}${esc(p.location)}</p>
    </div>
    <span class="pcard__arrow" aria-hidden="true">${icon.arrowUpRight}</span>
  </a>
</article>`;
}

export function projectStrip(slugs, title = 'Обʼєкти, реалізовані ПП «Престижбуд»') {
  const list = slugs.map((s) => projectBySlug[s]).filter(Boolean);
  if (!list.length) return '';
  return `<section class="section section--paper" aria-labelledby="rel-projects">
  <div class="container">
    ${sectionHead({ eyebrow: 'Портфоліо', title, id: 'rel-projects', action: `<a class="link-arrow" href="/projects/">Усі обʼєкти ${icon.arrow}</a>` })}
    <div class="pgrid pgrid--${Math.min(list.length, 3)}">
      ${list.map((p) => projectCard(p)).join('')}
    </div>
  </div>
</section>`;
}

export function advantagesBlock({ title = 'Переваги співпраці з ПП «Престижбуд»', dark = false } = {}) {
  return `<section class="section ${dark ? 'section--ink' : ''}" aria-labelledby="adv-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Чому ми', title, id: 'adv-title' })}
    <ol class="adv">
      ${advantages.map((a, i) => `<li class="adv__item reveal"><span class="adv__num">${pad(i + 1)}</span><span class="adv__text">${esc(a)}</span></li>`).join('')}
    </ol>
  </div>
</section>`;
}

export function stepsBlock({ title = 'Етапи будівництва під ключ', eyebrow = 'Як ми працюємо', dark = true, intro = '', cta = true, id = 'steps-title' } = {}) {
  return `<section class="section ${dark ? 'section--ink' : 'section--paper'} steps-section" aria-labelledby="${id}">
  <div class="container steps-wrap">
    <div class="steps-wrap__head">
      <p class="eyebrow">${eyebrow}</p>
      <h2 class="shead__title" id="${id}">${title}</h2>
      ${intro ? `<p class="steps-wrap__intro">${intro}</p>` : ''}
      ${cta ? `<button class="btn btn--primary" type="button" data-modal-open="quote">Обговорити проект ${icon.arrow}</button>` : ''}
    </div>
    <ol class="steps">
      ${turnkeySteps
        .map(
          (s, i) => `<li class="steps__item reveal">
        <span class="steps__num">${pad(i + 1)}</span>
        <div><h3 class="steps__title">${esc(s.t)}</h3><p>${esc(s.d)}</p></div>
      </li>`,
        )
        .join('')}
    </ol>
  </div>
</section>`;
}

/** Large lead form band, used on most pages. */
export function ctaBand({ id = 'cta', title = 'Розрахуємо вартість вашого проекту безкоштовно', text = 'Не вагайтесь! Відправте запит — ми перетелефонуємо, уточнимо деталі та підготуємо розрахунок вартості будівництва.', source = '' } = {}) {
  return `<section class="section cta-band" id="${id}" aria-labelledby="${id}-title">
  ${archLines('cta-band__arch')}
  <div class="container cta-band__inner">
    <div class="cta-band__text">
      <p class="eyebrow eyebrow--dark">Безкоштовний розрахунок</p>
      <h2 class="cta-band__title" id="${id}-title" data-split>${title}</h2>
      <p>${text}</p>
      <div class="cta-band__contacts">
        <p class="cta-band__label">Або зателефонуйте</p>
        <a class="cta-band__phone" href="${site.phoneHref}">${esc(site.phone)}</a>
        <p class="cta-band__hours">${site.hours.map((h) => `${esc(h.days)}: ${esc(h.time)}`).join(' · ')}</p>
      </div>
    </div>
    <div class="cta-band__form">
      ${quoteForm({ id, source })}
    </div>
  </div>
</section>`;
}

export function servicesIndex({ exclude, group, headingLevel = 3 } = {}) {
  const list = services.filter((s) => s.slug !== exclude && (!group || s.group === group));
  const h = `h${headingLevel}`;
  return `<ul class="srows">
  ${list
    .map(
      (s, i) => `<li class="srow reveal">
    <a class="srow__link" href="${serviceUrl(s.slug)}">
      <span class="srow__num">${pad((group ? services.indexOf(s) : i) + 1)}</span>
      <${h} class="srow__title">${esc(s.title)}</${h}>
      <p class="srow__text">${esc(s.short)}</p>
      <span class="srow__media" aria-hidden="true">${img(s.image, { alt: '', sizes: '280px' })}</span>
      <span class="srow__arrow" aria-hidden="true">${icon.arrow}</span>
    </a>
  </li>`,
    )
    .join('')}
</ul>`;
}

export function heroArch(imageName, alt, { eager = true, cls = '' } = {}) {
  return `<div class="arch-figure ${cls}">
  ${archLines('arch-figure__lines')}
  <div class="arch-figure__frame">${img(imageName, { alt, sizes: '(min-width: 1024px) 42vw, 90vw', eager, priority: eager })}</div>
</div>`;
}

export const relatedService = (slug) => serviceBySlug[slug];

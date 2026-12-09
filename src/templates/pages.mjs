import { site, about, principles, buildTypes, criteria, turnkeySteps } from '../data/site.mjs';
import { projects, projectBySlug, categories } from '../data/projects.mjs';
import { groups, services, serviceBySlug } from '../data/services.mjs';
import { equipment, equipmentGroups } from '../data/equipment.mjs';
import { esc, attr, icon, img, imgLargest, pad, serviceUrl, projectUrl, archLines } from './lib.mjs';
import { sectionHead, projectCard, projectStrip, advantagesBlock, stepsBlock, ctaBand, servicesIndex, heroArch } from './components.mjs';
import { page, breadcrumbs, quoteForm } from './layout.mjs';

/* ───────────────────────── shared inner hero */
function innerHero({ crumbs, eyebrow, title, lead, image, imageAlt, actions = '', aside = '', compact = false }) {
  return `<section class="phero${image ? ' phero--media' : ''}${compact ? ' phero--compact' : ''}" aria-labelledby="page-title">
  <div class="container phero__inner">
    <div class="phero__text">
      ${crumbs}
      ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
      <h1 class="phero__title" id="page-title">${title}</h1>
      ${lead ? `<p class="phero__lead">${lead}</p>` : ''}
      ${actions ? `<div class="phero__actions">${actions}</div>` : ''}
      ${aside}
    </div>
    ${image ? heroArch(image, imageAlt || '', { cls: 'phero__visual' }) : ''}
  </div>
</section>`;
}

const heroActions = `<button class="btn btn--primary" type="button" data-modal-open="quote">Отримати розрахунок ${icon.arrow}</button>
<a class="btn btn--outline" href="${site.phoneHref}">${icon.phone}${esc(site.phone)}</a>`;

/* ───────────────────────── services hub */
export function servicesHub(ctx) {
  const bc = breadcrumbs([{ label: 'Послуги' }]);
  const body = `
${innerHero({
  crumbs: bc.html,
  eyebrow: 'Послуги',
  title: 'Будівельні послуги повного циклу',
  lead: 'Основа нашого бізнесу — продуктивна взаємодія з клієнтами, що базується на довірі та взаємоповазі. Кожен клієнт може розраховувати на наш час і увагу та цілковито покластися на компетентність і надійність нашої роботи.',
  actions: heroActions,
})}
<section class="section section--tight" aria-label="Напрямки">
  <div class="container">
    <div class="sgroups sgroups--hub">
      ${groups
        .map(
          (g, gi) => `<div class="sgroup">
        <p class="sgroup__index" aria-hidden="true">${pad(gi + 1)}</p>
        <h2 class="sgroup__title">${esc(g.title)}</h2>
        <p class="sgroup__text">${esc(g.text)}</p>
        <ul class="sgroup__list">
          ${services.filter((s) => s.group === g.id).map((s) => `<li><a href="${serviceUrl(s.slug)}">${esc(s.nav)}${icon.arrow}</a></li>`).join('')}
        </ul>
      </div>`,
        )
        .join('')}
    </div>
  </div>
</section>
<section class="section section--paper" aria-labelledby="all-services">
  <div class="container">
    ${sectionHead({ eyebrow: 'Каталог', title: 'Усі послуги', id: 'all-services', text: 'Оберіть напрямок, щоб дізнатися склад робіт, особливості та реалізовані обʼєкти.' })}
    ${servicesIndex()}
  </div>
</section>
${stepsBlock({ title: 'Етапи будівництва під ключ', intro: 'Один підрядник на всіх етапах — від ділянки й проекту до благоустрою території.' })}
${ctaBand({ id: 'services-cta', source: 'Сторінка «Послуги»' })}`;

  return page(
    {
      ...ctx,
      title: 'Послуги будівельної компанії «Престижбуд» у Львові',
      description: `Проектування, генеральний підряд, комерційне, промислове та житлове будівництво, реконструкція, оренда будівельної техніки у Львові та області. ☎ ${site.phone}`,
      path: '/our-services/',
      active: 'services',
      schema: [bc.schema],
    },
    body,
  );
}

/* ───────────────────────── service blocks */
function renderBlock(b, i) {
  const h2 = b.h2 ? `<h2 class="block__title">${esc(b.h2)}</h2>` : '';
  switch (b.type) {
    case 'prose':
      return `<section class="block block--prose reveal">${h2}${b.p.map((p) => `<p>${esc(p)}</p>`).join('')}</section>`;
    case 'note':
      return `<aside class="block note reveal"><span class="note__icon">${icon.shield}</span><p>${esc(b.text)}</p></aside>`;
    case 'defs':
      return `<section class="block reveal">${h2}${b.intro ? `<p>${esc(b.intro)}</p>` : ''}
        <dl class="defs${b.numbered ? ' defs--numbered' : ''}">${b.items
          .map((it, n) => `<div class="defs__row">${b.numbered ? `<span class="defs__num">${pad(n + 1)}</span>` : ''}<dt>${esc(it.t)}</dt><dd>${esc(it.d)}</dd></div>`)
          .join('')}</dl>${b.outro ? `<p class="block__outro">${esc(b.outro)}</p>` : ''}</section>`;
    case 'checks':
      return `<section class="block reveal">${h2}${b.intro ? `<p>${esc(b.intro)}</p>` : ''}
        <ul class="ticks${b.cols === 2 ? ' ticks--2' : ''}">${b.items.map((t) => `<li>${icon.check}${esc(t)}</li>`).join('')}</ul>
        ${b.outro ? `<p class="block__outro">${esc(b.outro)}</p>` : ''}</section>`;
    case 'chips':
      return `<section class="block reveal">${h2}${b.intro ? `<p>${esc(b.intro)}</p>` : ''}<ul class="chips">${b.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>`;
    case 'tiles':
      return `<section class="block reveal">${h2}${b.intro ? `<p>${esc(b.intro)}</p>` : ''}
        <ul class="tiles">${b.items.map((t) => `<li class="tile">${img(t.img, { alt: '', sizes: '(min-width: 1024px) 18vw, 45vw' })}<span>${esc(t.t)}</span></li>`).join('')}</ul></section>`;
    case 'media':
      return `<section class="block media${b.reverse ? ' media--reverse' : ''} reveal">
        <div class="media__img">${img(b.img, { alt: b.h2, sizes: '(min-width: 1024px) 26vw, 100vw' })}</div>
        <div class="media__text">${h2}${b.p.map((p) => `<p>${esc(p)}</p>`).join('')}
        ${b.list ? `<ul class="ticks">${b.list.map((t) => `<li>${icon.check}${esc(t)}</li>`).join('')}</ul>` : ''}</div></section>`;
    case 'steps':
      return `<section class="block reveal">${h2}<ol class="steps steps--light">${turnkeySteps
        .map((s, n) => `<li class="steps__item"><span class="steps__num">${pad(n + 1)}</span><div><h3 class="steps__title">${esc(s.t)}</h3><p>${esc(s.d)}</p></div></li>`)
        .join('')}</ol></section>`;
    default:
      throw new Error(`Unknown block ${b.type}`);
  }
}

function serviceSidebar(s) {
  const g = groups.find((x) => x.id === s.group);
  return `<aside class="sside" aria-label="Інші послуги та звʼязок">
  <div class="sside__card sside__card--form">
    <p class="sside__title">Безкоштовний розрахунок</p>
    <p class="sside__text">Залиште номер — перетелефонуємо й уточнимо деталі.</p>
    ${quoteForm({ id: 'side', compact: true, withMessage: false, submit: 'Відправити запит', source: `Послуга: ${s.title} (бічна форма)` })}
  </div>
  <nav class="sside__card" aria-label="Розділ «Послуги»">
    <p class="sside__title">Усі послуги</p>
    <ul class="sside__nav">
      ${services.map((x) => `<li><a href="${serviceUrl(x.slug)}"${x.slug === s.slug ? ' aria-current="page"' : ''}>${esc(x.nav)}</a></li>`).join('')}
    </ul>
  </nav>
</aside>`;
}

export function servicePage(ctx, s) {
  const bc = breadcrumbs([{ label: 'Послуги', href: '/our-services/' }, { label: s.nav }]);
  const g = groups.find((x) => x.id === s.group);
  const related = services.filter((x) => x.group === s.group && x.slug !== s.slug).slice(0, 3);
  const body = `
${innerHero({
  crumbs: bc.html,
  eyebrow: esc(g.title),
  title: esc(s.title),
  lead: esc(s.lead),
  image: s.image,
  imageAlt: s.title,
  actions: heroActions,
})}
<div class="section">
  <div class="container with-side">
    <div class="article">
      ${s.blocks.map(renderBlock).join('')}
      <p class="article__contact reveal">Звертайтеся — наші спеціалісти розглянуть будь-які запити. Залишити заявку можна на сайті або безпосередньо в офісі: <a href="/contact/">${esc(site.address.full)}</a>.</p>
    </div>
    ${serviceSidebar(s)}
  </div>
</div>
${projectStrip(s.projects)}
${advantagesBlock()}
${
  related.length
    ? `<section class="section section--paper" aria-labelledby="related-title">
  <div class="container">
    ${sectionHead({ eyebrow: esc(g.title), title: 'Схожі послуги', id: 'related-title', action: `<a class="link-arrow" href="/our-services/">Усі послуги ${icon.arrow}</a>` })}
    <div class="related">${related
      .map(
        (r) => `<a class="related__item" href="${serviceUrl(r.slug)}">
      <span class="related__media">${img(r.image, { alt: '', sizes: '(min-width: 1024px) 30vw, 100vw' })}</span>
      <span class="related__title">${esc(r.title)}</span>
      <span class="related__text">${esc(r.short)}</span>
      <span class="related__more">Детальніше ${icon.arrow}</span>
    </a>`,
      )
      .join('')}</div>
  </div>
</section>`
    : ''
}
${ctaBand({ id: 'service-cta', source: `Послуга: ${s.title}` })}`;

  return page(
    {
      ...ctx,
      title: s.metaTitle,
      description: s.metaDesc,
      path: `/myservice/${s.slug}/`,
      active: 'services',
      ogImage: imgLargest(s.image),
      schema: [
        bc.schema,
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: s.title,
          description: s.lead,
          areaServed: site.region,
          provider: { '@id': `${site.url}/#organization` },
        },
      ],
    },
    body,
  );
}

/* ───────────────────────── equipment rental */
export function equipmentPage(ctx, s) {
  const bc = breadcrumbs([{ label: 'Послуги', href: '/our-services/' }, { label: s.nav }]);
  const body = `
${innerHero({
  crumbs: bc.html,
  eyebrow: 'Власна спецтехніка',
  title: esc(s.title),
  lead: esc(s.lead) + ' Автокрани, колісний екскаватор, самоскиди та компресор — для земляних, монтажних і демонтажних робіт.',
  image: 'eq-kta25',
  imageAlt: 'Автокран КТА-25',
  actions: `<a class="btn btn--primary" href="#order">Замовити техніку ${icon.arrow}</a><a class="btn btn--outline" href="${site.phoneHref}">${icon.phone}${esc(site.phone)}</a>`,
})}
<section class="section" aria-label="Перелік техніки">
  <div class="container">
    <nav class="tabs" aria-label="Категорії техніки">
      ${equipmentGroups.map((g) => `<a class="tabs__link" href="#g-${g.id}">${esc(g.title)}</a>`).join('')}
    </nav>
    ${equipmentGroups
      .map(
        (g) => `<div class="egroup" id="g-${g.id}">
      <h2 class="egroup__title">${esc(g.title)}</h2>
      <ul class="egrid">
        ${equipment
          .filter((e) => e.group === g.id)
          .map(
            (e) => `<li class="ecard reveal" id="${e.id}">
          <div class="ecard__media">${img(e.img, { alt: e.name, sizes: '(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw' })}</div>
          <div class="ecard__body">
            <h3 class="ecard__name">${esc(e.name)}</h3>
            <dl class="ecard__specs">${e.specs.map((sp) => `<div><dt>${esc(sp.k)}</dt><dd>${esc(sp.v)}</dd></div>`).join('')}</dl>
            ${e.note ? `<p class="ecard__note">${esc(e.note)}</p>` : ''}
            <a class="btn btn--outline btn--sm" href="#order" data-equipment="${attr(e.name)}">Замовити ${icon.arrow}</a>
          </div>
        </li>`,
          )
          .join('')}
      </ul>
    </div>`,
      )
      .join('')}
  </div>
</section>
<section class="section cta-band" id="order" aria-labelledby="order-title">
  <div class="container cta-band__inner">
    <div class="cta-band__text">
      <p class="eyebrow eyebrow--dark">Замовлення техніки</p>
      <h2 class="cta-band__title" id="order-title">Залиште заявку на оренду</h2>
      <p>Вкажіть техніку, адресу обʼєкта та дату — ми перетелефонуємо й узгодимо деталі.</p>
      <div class="cta-band__contacts">
        <p class="cta-band__label">Або зателефонуйте</p>
        <a class="cta-band__phone" href="${site.phoneHref}">${esc(site.phone)}</a>
        <p class="cta-band__hours">${site.hours.map((h) => `${esc(h.days)}: ${esc(h.time)}`).join(' · ')}</p>
      </div>
    </div>
    <div class="cta-band__form">${quoteForm({ id: 'order', withEquipment: equipment, submit: 'Замовити техніку', source: 'Оренда техніки' })}</div>
  </div>
</section>
${advantagesBlock()}`;

  return page(
    {
      ...ctx,
      title: s.metaTitle,
      description: s.metaDesc,
      path: `/myservice/${s.slug}/`,
      active: 'equipment',
      ogImage: imgLargest('eq-kta25'),
      schema: [bc.schema],
    },
    body,
  );
}

/* ───────────────────────── projects */
export function projectsPage(ctx) {
  const bc = breadcrumbs([{ label: 'Обʼєкти' }]);
  const counts = Object.fromEntries(Object.keys(categories).map((k) => [k, projects.filter((p) => p.category === k).length]));
  const body = `
${innerHero({
  crumbs: bc.html,
  eyebrow: 'Портфоліо',
  title: 'Наші обʼєкти',
  lead: 'Будівництво та реконструкція комерційних, промислових і житлових обʼєктів у Львові та Львівській області.',
  compact: true,
})}
<section class="section section--tight" aria-label="Список обʼєктів">
  <div class="container">
    <div class="filter" role="group" aria-label="Фільтр за типом обʼєкта" data-filter>
      <button class="filter__btn is-active" type="button" aria-pressed="true" data-filter-value="all">Усі <span>${projects.length}</span></button>
      ${Object.entries(categories)
        .map(([k, v]) => `<button class="filter__btn" type="button" aria-pressed="false" data-filter-value="${k}">${esc(v)} <span>${counts[k]}</span></button>`)
        .join('')}
    </div>
    <div class="pgrid pgrid--3" data-filter-list>
      ${projects.map((p, i) => projectCard(p, { cls: 'reveal', headingLevel: 2, eager: i < 3 })).join('')}
    </div>
    <p class="filter__empty" hidden data-filter-empty>Обʼєктів цієї категорії поки немає.</p>
  </div>
</section>
${ctaBand({ id: 'projects-cta', source: 'Сторінка «Обʼєкти»' })}`;

  return page(
    {
      ...ctx,
      title: 'Наші обʼєкти — портфоліо будівельної компанії «Престижбуд», Львів',
      description: `Обʼєкти «Престижбуд»: ТЦ «Арсен», СТО Mercedes-Benz, медичний центр «Oculus», 17 котеджів у Солонці, елеваторний комплекс, виробничо-складські приміщення. ☎ ${site.phone}`,
      path: '/projects/',
      active: 'projects',
      schema: [bc.schema],
    },
    body,
  );
}

export function projectPage(ctx, p) {
  const idx = projects.indexOf(p);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const s = serviceBySlug[p.service];
  const bc = breadcrumbs([{ label: 'Обʼєкти', href: '/projects/' }, { label: p.short }]);
  const others = projects.filter((x) => x !== p && x.category === p.category).slice(0, 3);
  const fill = others.length < 3 ? projects.filter((x) => x !== p && !others.includes(x)).slice(0, 3 - others.length) : [];
  const facts = [
    { k: 'Тип обʼєкта', v: categories[p.category] },
    { k: 'Роботи', v: p.work },
    { k: 'Розташування', v: p.location },
    ...(p.facts || []),
  ];

  const body = `
<section class="project-hero" aria-labelledby="page-title">
  <div class="container">
    ${bc.html}
    <div class="project-hero__head">
      <h1 class="phero__title" id="page-title">${esc(p.title)}</h1>
      <a class="link-arrow" href="/projects/">${icon.arrowLeft} Усі обʼєкти</a>
    </div>
  </div>
  <div class="container">
    <div class="gallery gallery--${Math.min(p.images.length, 3)}" data-gallery>
      ${p.images
        .map(
          (im, i) => `<a class="gallery__item" href="${imgLargest(im)}" data-gallery-item aria-label="Відкрити фото ${i + 1} з ${p.images.length}">
        ${img(im, { alt: `${p.title} — фото ${i + 1}`, sizes: i === 0 ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 33vw, 50vw', eager: i === 0, priority: i === 0 })}
        <span class="gallery__zoom" aria-hidden="true">${icon.expand}</span>
      </a>`,
        )
        .join('')}
    </div>
  </div>
</section>
<section class="section section--tight">
  <div class="container project-body">
    <dl class="pfacts">
      ${facts.map((f) => `<div class="pfacts__row"><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('')}
    </dl>
    <div class="project-body__text">
      <h2 class="block__title">Про обʼєкт</h2>
      ${p.description.map((d) => `<p>${esc(d)}</p>`).join('')}
      ${
        s
          ? `<a class="service-link" href="${serviceUrl(s.slug)}">
        <span class="service-link__label">Послуга</span>
        <span class="service-link__title">${esc(s.title)}</span>
        <span class="service-link__arrow">${icon.arrow}</span>
      </a>`
          : ''
      }
    </div>
  </div>
</section>
<nav class="container pnav" aria-label="Інші обʼєкти">
  <a class="pnav__link" href="${projectUrl(prev.slug)}" rel="prev"><span class="pnav__dir">${icon.arrowLeft} Попередній</span><span class="pnav__title">${esc(prev.short)}</span></a>
  <a class="pnav__link pnav__link--next" href="${projectUrl(next.slug)}" rel="next"><span class="pnav__dir">Наступний ${icon.arrow}</span><span class="pnav__title">${esc(next.short)}</span></a>
</nav>
<section class="section section--paper" aria-labelledby="more-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Портфоліо', title: 'Інші обʼєкти', id: 'more-title', action: `<a class="link-arrow" href="/projects/">Усі обʼєкти ${icon.arrow}</a>` })}
    <div class="pgrid pgrid--3">${[...others, ...fill].map((x) => projectCard(x)).join('')}</div>
  </div>
</section>
${ctaBand({ id: 'project-cta', title: 'Плануєте схожий обʼєкт? Розрахуємо вартість безкоштовно', source: `Обʼєкт: ${p.title}` })}
<div class="lightbox" hidden data-lightbox role="dialog" aria-modal="true" aria-label="Перегляд фото">
  <button class="lightbox__close" type="button" aria-label="Закрити" data-lb-close>${icon.close}</button>
  <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Попереднє фото" data-lb-prev>${icon.arrowLeft}</button>
  <figure class="lightbox__figure"><img alt="" data-lb-img><figcaption data-lb-caption></figcaption></figure>
  <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Наступне фото" data-lb-next>${icon.arrow}</button>
</div>`;

  return page(
    {
      ...ctx,
      title: (`${p.title} — обʼєкт «Престижбуд», Львів`.length > 72 ? `${p.title} | Престижбуд` : `${p.title} — обʼєкт «Престижбуд», Львів`),
      description: p.meta,
      path: `/myproject/${p.slug}/`,
      active: 'projects',
      ogImage: imgLargest(p.images[0]),
      schema: [bc.schema],
    },
    body,
  );
}

/* ───────────────────────── about */
export function aboutPage(ctx) {
  const bc = breadcrumbs([{ label: 'Про компанію' }]);
  const body = `
${innerHero({
  crumbs: bc.html,
  eyebrow: 'Про компанію',
  title: 'Будівельна компанія «Престижбуд» — ваш надійний партнер',
  lead: esc(about.lead),
  image: 'arsen-1',
  imageAlt: 'Торговий центр «Арсен», реконструйований «Престижбуд»',
  actions: heroActions,
})}
<section class="section" aria-labelledby="we-build">
  <div class="container about-intro">
    <div>
      <p class="eyebrow">Ми будуємо</p>
      <h2 class="shead__title" id="we-build">Якість, терміни й відповідальність — за договором</h2>
    </div>
    <div class="about-intro__text">
      ${about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
      <p>${esc(about.partnership)}</p>
    </div>
  </div>
  <div class="container">
    <ul class="creds">
      <li class="creds__item reveal">${icon.shield}<p class="creds__title">Ліцензія ${esc(site.license)}</p><p>На виконання всіх будівельних робіт</p></li>
      <li class="creds__item reveal">${icon.ruler}<p class="creds__title">Проект і ДБН</p><p>Усі роботи — у суворій відповідності з проектом і державними будівельними нормами</p></li>
      <li class="creds__item reveal">${icon.doc}<p class="creds__title">Прозоро</p><p>Платник ПДВ та податку на прибуток на загальних засадах, офіційний договір</p></li>
      <li class="creds__item reveal">${icon.crane}<p class="creds__title">Власна техніка</p><p>Автокрани, екскаватор, самоскиди, компресор</p></li>
    </ul>
  </div>
</section>
<section class="section section--ink" aria-labelledby="principles-title">
  <div class="container why__inner">
    <div class="why__head">
      <p class="eyebrow eyebrow--light">Принципи роботи</p>
      <h2 class="shead__title" id="principles-title">Досвід у будівництві</h2>
      <p class="why__big"><span>15</span><sup>+</sup></p>
      <p class="why__caption">років на ринку будівництва Львова та області</p>
    </div>
    <ol class="plist plist--light">
      ${principles.map((p, i) => `<li class="plist__item reveal"><span class="plist__num">${pad(i + 1)}</span>${esc(p)}</li>`).join('')}
    </ol>
  </div>
</section>
<section class="section" aria-labelledby="criteria-title">
  <div class="container">
    ${sectionHead({
      eyebrow: 'Як обрати підрядника',
      title: 'Будівельна фірма «Престижбуд» — вибір клієнтів',
      id: 'criteria-title',
      text: 'На ринку Львова працюють сотні компаній, бригад і приватних майстрів. Щоб уникнути зайвих витрат часу та грошей, звертайте увагу на ці критерії — і на те, як ми їм відповідаємо.',
    })}
    <ol class="criteria">
      ${criteria.map((c, i) => `<li class="criteria__row reveal"><span class="criteria__num">${pad(i + 1)}</span><h3 class="criteria__title">${esc(c.t)}</h3><p class="criteria__text">${esc(c.d)}</p></li>`).join('')}
    </ol>
  </div>
</section>
<section class="section section--paper" aria-labelledby="types-title">
  <div class="container about-types">
    <div>
      <p class="eyebrow">Що ми будуємо</p>
      <h2 class="shead__title" id="types-title">Обʼєкти цивільного та промислового призначення</h2>
      <p>${esc(about.partners)}</p>
      <a class="link-arrow" href="/our-services/">Усі послуги ${icon.arrow}</a>
    </div>
    <ul class="ticks ticks--2">${buildTypes.map((t) => `<li>${icon.check}${esc(t)}</li>`).join('')}</ul>
  </div>
</section>
${projectStrip(['arsen-patona', 'mercedes', 'elevator'], 'Наші обʼєкти')}
${ctaBand({ id: 'about-cta', source: 'Сторінка «Про компанію»' })}`;

  return page(
    {
      ...ctx,
      title: 'Про компанію «Престижбуд» — будівельна компанія у Львові',
      description: `ПП «Престижбуд» понад 15 років виконує повний комплекс будівельних робіт у Львові та області. Ліцензія ${site.license}, робота за договором, власна техніка. ☎ ${site.phone}`,
      path: '/about/',
      active: 'about',
      ogImage: imgLargest('arsen-1'),
      schema: [bc.schema],
    },
    body,
  );
}

/* ───────────────────────── contact */
export function contactPage(ctx) {
  const bc = breadcrumbs([{ label: 'Контакти' }]);
  const body = `
${innerHero({
  crumbs: bc.html,
  eyebrow: 'Контакти',
  title: 'Звʼяжіться з нами',
  lead: 'Шукаєте виконавця для вашого проекту? Телефонуйте, пишіть або приходьте до офісу — розглянемо будь-які запити.',
  compact: true,
})}
<section class="section section--tight" aria-label="Контактна інформація та форма">
  <div class="container contact">
    <div class="contact__info">
      <div class="contact__block">
        <p class="contact__label">${icon.phone}Телефон</p>
        <a class="contact__big" href="${site.phoneHref}">${esc(site.phone)}</a>
      </div>
      <div class="contact__block">
        <p class="contact__label">${icon.mail}Email</p>
        <a class="contact__value" href="mailto:${site.email}">${esc(site.email)}</a>
      </div>
      <div class="contact__block">
        <p class="contact__label">${icon.pin}Офіс</p>
        <address class="contact__value">${esc(site.legalName)}<br>${esc(site.address.full)}</address>
        <a class="link-arrow" href="${site.mapsUrl}" target="_blank" rel="noopener">Прокласти маршрут ${icon.arrowUpRight}</a>
      </div>
      <div class="contact__block">
        <p class="contact__label">${icon.clock}Графік роботи</p>
        <dl class="hours">${site.hours.map((h) => `<div><dt>${esc(h.days)}</dt><dd>${esc(h.time)}</dd></div>`).join('')}</dl>
      </div>
    </div>
    <div class="contact__form" id="form">
      <h2 class="block__title">Зворотний звʼязок</h2>
      <p>Залиште повідомлення — ми відповімо в робочий час.</p>
      ${quoteForm({ id: 'contact', withEmail: true, submit: 'Надіслати повідомлення', source: 'Сторінка «Контакти»' })}
    </div>
  </div>
</section>
<section class="map" aria-label="Карта">
  <div class="map__placeholder" data-map data-src="${site.mapsEmbed}">
    ${archLines('map__arch')}
    <div class="map__inner">
      <p class="map__addr">${icon.pin}${esc(site.address.full)}</p>
      <button class="btn btn--primary" type="button" data-map-load>Показати на карті</button>
      <a class="link-arrow link-arrow--light" href="${site.mapsUrl}" target="_blank" rel="noopener">Відкрити в Google Maps ${icon.arrowUpRight}</a>
    </div>
  </div>
</section>`;

  return page(
    {
      ...ctx,
      title: 'Контакти — будівельна компанія «Престижбуд», Львів',
      description: `Контакти ПП «Престижбуд»: ${site.address.full}. Телефон ${site.phone}, email ${site.email}. Пн–Пт 9:00–18:00.`,
      path: '/contact/',
      active: 'contact',
      schema: [bc.schema],
    },
    body,
  );
}

/* ───────────────────────── jobs */
export function jobPage(ctx) {
  const bc = breadcrumbs([{ label: 'Вакансії' }]);
  const body = `
${innerHero({
  crumbs: bc.html,
  eyebrow: 'Карʼєра',
  title: 'Вакансії',
  lead: 'На жаль, зараз у нас немає відкритих вакансій. Однак ми завжди зацікавлені в енергійних професіоналах, готових приєднатися до нашої команди.',
  compact: true,
})}
<section class="section section--tight">
  <div class="container job">
    <div class="job__card">
      <p class="eyebrow">Надішліть резюме</p>
      <h2 class="block__title">Хочете зростати у сфері будівництва?</h2>
      <p>Якщо вам цікава сфера будівництва й ви хочете зростати та розвиватися в ній, надсилайте резюме на електронну адресу:</p>
      <a class="job__mail" href="mailto:${site.email}?subject=${encodeURIComponent('Резюме')}">${icon.mail}${esc(site.email)}</a>
    </div>
    <div class="job__aside">
      <p>Дізнайтеся більше про нас:</p>
      <ul class="job__links">
        <li><a class="link-arrow" href="/about/">Про компанію ${icon.arrow}</a></li>
        <li><a class="link-arrow" href="/projects/">Наші обʼєкти ${icon.arrow}</a></li>
      </ul>
    </div>
  </div>
</section>`;
  return page(
    {
      ...ctx,
      title: 'Вакансії — будівельна компанія «Престижбуд», Львів',
      description: `Вакансії ПП «Престижбуд». Надсилайте резюме на ${site.email}. ☎ ${site.phone}`,
      path: '/job/',
      active: '',
      schema: [bc.schema],
    },
    body,
  );
}

/* ───────────────────────── 404 */
// Construction-site scene: the "page" is still a pit, an excavator is digging,
// and the site's information board ("паспорт обʼєкта") carries the number 404.
const nfArch = (() => {
  const cx = 300, cy = 330, r1 = 236, r2 = 262;
  const seg = Array.from({ length: 19 }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / 18, c = Math.cos(a), s = Math.sin(a);
    return `M${(cx + r1 * c).toFixed(1)} ${(cy - r1 * s).toFixed(1)}L${(cx + r2 * c).toFixed(1)} ${(cy - r2 * s).toFixed(1)}`;
  }).join('');
  return `<path d="M${cx - r2} ${cy}a${r2} ${r2} 0 0 1 ${2 * r2} 0M${cx - r1} ${cy}a${r1} ${r1} 0 0 1 ${2 * r1} 0${seg}" fill="none" stroke="#ff8f03" stroke-width="1.6" opacity=".55"/>`;
})();

const nfLinks = [
  ['/our-services/', 'Усі послуги'],
  ['/myservice/design-build/', 'Будинки під ключ'],
  ['/myservice/general-constraction/', 'Генеральний підряд'],
  ['/myservice/proektuvannya/', 'Проектування'],
  ['/myservice/orenda-budtechnika/', 'Оренда техніки'],
  ['/projects/', 'Обʼєкти'],
  ['/about/', 'Про компанію'],
  ['/contact/', 'Контакти'],
];

export function notFoundPage(ctx) {
  const body = `<style>
.pb404{position:relative;padding-block:clamp(2.5rem,1.5rem + 4vw,6rem);background:var(--paper);overflow:hidden}
.pb404__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(2rem,4vw,4.5rem);align-items:center}
.pb404__title{font-size:clamp(2.2rem,1.5rem + 2.8vw,3.9rem);max-width:16ch;margin-top:1rem}
.pb404__title span{color:var(--orange-ink)}
.pb404__lead{margin-top:1.25rem;max-width:52ch;font-size:var(--fs-lg);color:var(--muted)}
.pb404 .phero__actions{margin-top:1.75rem}
.pb404__label{margin:2.25rem 0 .75rem;font-family:var(--font-display);font-size:var(--fs-xs);font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.pb404__links{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;margin:0;padding:0}
.pb404__links a{display:inline-flex;align-items:center;min-height:42px;padding:.45rem 1rem;border:1px solid var(--line-strong);border-radius:999px;background:var(--white);font-family:var(--font-display);font-size:var(--fs-sm);color:var(--text);text-decoration:none;transition:border-color .2s var(--ease),background .2s var(--ease)}
.pb404__links a:hover{border-color:var(--orange);background:var(--orange-tint)}
.pb404__phone{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem .75rem;margin-top:1.75rem;color:var(--muted)}
.pb404__phone .icon{width:20px;height:20px;color:var(--orange-ink)}
.pb404__phone a{font-family:var(--font-display);font-weight:500;font-size:1.125rem;color:var(--text);text-decoration:none;border-bottom:2px solid var(--orange)}
.pb404__phone a:hover{color:var(--orange-ink)}
.pb404__art{margin:0;width:100%;max-width:600px;justify-self:center}
.pb404__art svg{display:block;width:100%;height:auto}
.pb404__arm{transform-origin:428px 252px;animation:pb404Dig 4.2s ease-in-out infinite}
.pb404__bucket{transform-origin:318px 330px;animation:pb404Bucket 4.2s ease-in-out infinite}
.pb404__lamp{animation:pb404Blink 1.2s steps(2,jump-none) infinite}
.pb404__dust{animation:pb404Dust 4.2s ease-out infinite;opacity:0}
.pb404__dust:nth-of-type(2){animation-delay:.25s}
.pb404__dust:nth-of-type(3){animation-delay:.5s}
@keyframes pb404Dig{0%,100%{transform:rotate(0)}45%,55%{transform:rotate(11deg)}}
@keyframes pb404Bucket{0%,100%{transform:rotate(0)}45%,55%{transform:rotate(-24deg)}}
@keyframes pb404Blink{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes pb404Dust{0%,10%{opacity:0;transform:translate(0,0)}25%{opacity:.8}60%,100%{opacity:0;transform:translate(-10px,-26px)}}
@media (max-width:960px){
  .pb404__grid{grid-template-columns:1fr}
  .pb404__art{order:-1;max-width:520px}
}
@media (max-width:520px){
  .pb404 .phero__actions .btn{flex:1 1 100%}
}
@media (prefers-reduced-motion:reduce){
  .pb404 *{animation:none!important}
}
</style>
<section class="pb404" aria-labelledby="pb404-title">
  <div class="container pb404__grid">
    <div>
      <p class="eyebrow">Помилка 404</p>
      <h1 class="pb404__title" id="pb404-title">Тут поки що <span>котлован</span></h1>
      <p class="pb404__lead">Сторінки за цією адресою немає: можливо, її перенесли або в адресі помилка. Поки екскаватор працює, перегляньте готові обʼєкти та послуги.</p>
      <div class="phero__actions">
        <a class="btn btn--primary" href="/">На головну ${icon.arrow}</a>
        <a class="btn btn--outline" href="/projects/">Наші обʼєкти</a>
      </div>
      <p class="pb404__label">Куди можна перейти</p>
      <ul class="pb404__links" aria-label="Основні розділи сайту">
        ${nfLinks.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('\n        ')}
      </ul>
      <p class="pb404__phone">${icon.phone}<span>Розрахувати вартість:</span> <a href="${site.phoneHref}">${site.phone}</a></p>
    </div>
    <figure class="pb404__art" aria-hidden="true">
      <svg viewBox="0 0 600 440" focusable="false">
        <defs>
          <pattern id="pb404soil" width="22" height="16" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="1.4" fill="#b9ad9b"/><circle cx="15" cy="11" r="1" fill="#b9ad9b"/><circle cx="18" cy="3" r=".8" fill="#a89a85"/></pattern>
        </defs>
        ${nfArch}

        <!-- ground cross-section with the pit -->
        <path d="M0 330H246L266 404H382L402 330H600V440H0Z" fill="#e3dace"/>
        <path d="M0 330H246L266 404H382L402 330H600V440H0Z" fill="url(#pb404soil)"/>
        <path d="M0 372H257M391 372H600" stroke="#cfc4b4" stroke-width="2"/>
        <path d="M246 330L266 404H382L402 330" fill="#cfc4b4" fill-opacity=".45" stroke="#14141c" stroke-width="2" stroke-dasharray="7 6"/>
        <path d="M0 330H246M402 330H600" stroke="#14141c" stroke-width="2.5"/>
        <path d="M276 404c10-14 22-16 34-8s30 2 46-6 18 4 26 14Z" fill="#c9bba6"/>

        <!-- information board: "паспорт обʼєкта" -->
        <g>
          <path d="M58 240V330M210 240V330" stroke="#272733" stroke-width="6"/>
          <rect x="20" y="58" width="228" height="186" rx="4" fill="#14141c"/>
          <rect x="20" y="58" width="228" height="34" rx="4" fill="#ff8f03"/>
          <rect x="20" y="80" width="228" height="12" fill="#ff8f03"/>
          <text x="134" y="80" text-anchor="middle" fill="#14141c" font-family="Rubik, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1.5">ПАСПОРТ ОБʼЄКТА</text>
          <text x="38" y="118" fill="#a9a9b4" font-family="Rubik, Arial, sans-serif" font-size="12">Будівництво сторінки</text>
          <text x="36" y="170" fill="#fff" font-family="Rubik, Arial, sans-serif" font-size="56" font-weight="700" letter-spacing="-1">№ 404</text>
          <path d="M38 184H230" stroke="#fff" stroke-opacity=".15"/>
          <g font-family="Open Sans, Arial, sans-serif" font-size="11.5">
            <text x="38" y="204" fill="#a9a9b4">Підрядник: <tspan fill="#fff" font-weight="700">ПП «Престижбуд»</tspan></text>
            <text x="38" y="226" fill="#a9a9b4">Стан робіт: <tspan fill="#ff8f03" font-weight="700">котлован</tspan></text>
          </g>
          <!-- brick logo strip -->
          <path d="M214 100h18v8h-18zM205 108h18v8h-18zM223 108h9v8h-9z" fill="#7a2a2a" opacity=".9"/>
        </g>

        <!-- soil pile -->
        <path d="M520 330c8-26 26-40 44-40s30 16 36 40Z" fill="#c9bba6"/>
        <path d="M534 316c8-4 14-2 18 2M560 302c6-2 12 0 15 4" stroke="#a89a85" stroke-width="2" fill="none" stroke-linecap="round"/>

        <!-- excavator: tracks + body -->
        <g>
          <rect x="406" y="304" width="150" height="26" rx="13" fill="#272733"/>
          <g fill="#5d5d68"><circle cx="420" cy="317" r="7"/><circle cx="446" cy="317" r="5"/><circle cx="470" cy="317" r="5"/><circle cx="494" cy="317" r="5"/><circle cx="518" cy="317" r="5"/><circle cx="542" cy="317" r="7"/></g>
          <rect x="430" y="294" width="102" height="10" fill="#14141c"/>
          <path d="M416 294V250a8 8 0 0 1 8-8h44l14 52Z" fill="#ff8f03"/>
          <path d="M478 294l-14-52h52a12 12 0 0 1 12 12v40Z" fill="#e67f00"/>
          <rect x="512" y="262" width="34" height="32" rx="4" fill="#272733"/>
          <path d="M428 252h34l10 34h-44Z" fill="#14141c"/>
          <path d="M432 256h26l7 26h-33Z" fill="#a9d3f0" opacity=".55"/>
          <rect x="486" y="254" width="26" height="6" fill="#14141c" opacity=".35"/>
          <rect x="440" y="236" width="10" height="6" fill="#14141c"/>
          <circle class="pb404__lamp" cx="445" cy="232" r="4.5" fill="#ff8f03"/>
        </g>

        <!-- excavator arm (boom + stick + bucket) -->
        <g class="pb404__arm">
          <path d="M428 252L360 160" stroke="#ff8f03" stroke-width="18" stroke-linecap="round"/>
          <path d="M428 252L360 160" stroke="#e67f00" stroke-width="4" stroke-linecap="round" transform="translate(5 2)"/>
          <path d="M360 160L322 326" stroke="#ff8f03" stroke-width="13" stroke-linecap="round"/>
          <path d="M412 212L374 176" stroke="#c7c7cf" stroke-width="5" stroke-linecap="round"/>
          <circle cx="360" cy="160" r="7" fill="#14141c"/>
          <circle cx="428" cy="252" r="7" fill="#14141c"/>
          <g class="pb404__bucket">
            <path d="M318 322l-30 6c-4 12 2 26 14 30l26-4Z" fill="#14141c"/>
            <path d="M292 352l-4 6M300 356l-3 7M308 357l-2 7" stroke="#14141c" stroke-width="3" stroke-linecap="round"/>
            <circle cx="318" cy="330" r="5" fill="#5d5d68"/>
          </g>
          <circle class="pb404__dust" cx="300" cy="346" r="5" fill="#c9bba6"/>
          <circle class="pb404__dust" cx="290" cy="340" r="4" fill="#c9bba6"/>
          <circle class="pb404__dust" cx="310" cy="350" r="3.5" fill="#c9bba6"/>
        </g>

        <!-- cone -->
        <g transform="translate(226 300)">
          <path d="M8 0h8l8 30H0Z" fill="#ff8f03"/>
          <path d="M5 12h14l2 7H3Z" fill="#fff"/>
          <rect x="-4" y="28" width="32" height="4" rx="2" fill="#14141c"/>
        </g>
      </svg>
    </figure>
  </div>
</section>`;
  return page({ ...ctx, title: 'Сторінку не знайдено — Престижбуд', description: 'Сторінку не знайдено. Перейдіть на головну, до послуг або обʼєктів будівельної компанії «Престижбуд».', path: '/404.html', noindex: true }, body);
}

/* ───────────────────────── redirect stubs (old duplicate URLs) */
export function redirectPage(to) {
  const abs = `${site.url}${to}`;
  return `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>Переадресація…</title>
<meta name="robots" content="noindex, follow"><link rel="canonical" href="${abs}">
<meta http-equiv="refresh" content="0; url=${to}"></head>
<body><p>Сторінка переїхала: <a href="${to}">${abs}</a></p></body></html>`;
}

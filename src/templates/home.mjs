import { site, about, principles, buildTypes, criteria, turnkeySteps } from '../data/site.mjs';
import { projects, projectBySlug, categories } from '../data/projects.mjs';
import { groups, services } from '../data/services.mjs';
import { equipment } from '../data/equipment.mjs';
import { esc, icon, img, pad, serviceUrl, projectUrl, archLines } from './lib.mjs';
import { sectionHead, projectCard, ctaBand } from './components.mjs';
import { page } from './layout.mjs';

/* Hero slideshow — real objects only (photo + project it belongs to). */
const heroSlides = [
  { img: 'solonka-1', slug: 'solonka-cottage', pos: '60% 55%' },
  { img: 'arsen-1', slug: 'arsen', pos: '70% 60%' },
  { img: 'galelectro-2', slug: 'будівництво', pos: '65% 45%' },
  { img: 'peninsula-1', slug: 'the-peninsula', pos: '45% 55%' },
];

/* Bento tiles for the three service groups (hi-res photos where they exist). */
const groupTiles = {
  business: { img: 'arsen-1', cls: 'bento__tile--a', tone: 'photo' },
  private: { img: 'solonka-2', cls: 'bento__tile--b', tone: 'photo' },
  cycle: { cls: 'bento__tile--c', tone: 'ink' },
};

/* Words of a sentence wrapped for the scroll "fill" effect (text stays readable without JS). */
const fillWords = (text) =>
  esc(text)
    .split(/\s+/)
    .map((w) => `<span class="sw">${w}</span>`)
    .join(' ');

const marqueeItems = ['Проектування', 'Будівництво під ключ', 'Реконструкція', 'Генеральний підряд', 'Комерційні обʼєкти', 'Промислові обʼєкти', 'Житлові будинки', 'Оренда спецтехніки', 'Благоустрій'];

export function home(ctx) {
  const featured = [
    { slug: 'arsen', image: 'arsen-1' },
    { slug: 'solonka-cottage' },
    { slug: 'elevator' },
    { slug: 'mercedes' },
    { slug: 'clinic-oculus' },
    { slug: 'будівництво', image: 'galelectro-2' },
  ].map((f) => ({ ...f, p: projectBySlug[f.slug] }));

  const marqueeRow = (hidden) =>
    `<ul class="marquee__row"${hidden ? ' aria-hidden="true"' : ''}>${marqueeItems.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

  const body = `
<section class="hero grain" aria-labelledby="hero-title" data-slides>
  <div class="hero__media" role="group" aria-roledescription="карусель" aria-label="Реалізовані обʼєкти">
    ${heroSlides
      .map((s, i) => {
        const p = projectBySlug[s.slug];
        return `<figure class="hero__slide${i === 0 ? ' is-active' : ''}" data-href="${projectUrl(p.slug)}" data-title="${esc(p.short)}" data-cat="${esc(categories[p.category])}" aria-roledescription="слайд" aria-label="${i + 1} з ${heroSlides.length}: ${esc(p.short)}"${i === 0 ? '' : ' aria-hidden="true"'} style="--pos:${s.pos}">${img(s.img, { alt: p.title, sizes: '100vw', eager: i === 0, priority: i === 0 })}</figure>`;
      })
      .join('')}
  </div>
  <div class="hero__shade" aria-hidden="true"></div>
  <div class="hero__window" aria-hidden="true">
    ${heroSlides.map((s, i) => `<div class="hero__wslide${i === 0 ? ' is-active' : ''}" style="--pos:${s.pos}">${img(s.img, { alt: '', sizes: '100vw', eager: i === 0 })}</div>`).join('')}
  </div>
  <div class="hero__gate" aria-hidden="true">${archLines('hero__arch')}<span class="hero__legs"></span></div>
  <div class="container hero__inner">
    <div class="hero__content">
      <p class="eyebrow eyebrow--light">Будівельна компанія · Львів</p>
      <h1 class="hero__title" id="hero-title" data-split>Будуємо повний цикл&nbsp;— <em>від проекту до&nbsp;благоустрою</em></h1>
      <p class="hero__lead">${esc(site.legalName)} — ваш надійний партнер у Львові та Львівській області. Проектування, будівництво, реконструкція й генеральний підряд житлових, комерційних і промислових обʼєктів у суворій відповідності з проектом і ДБН.</p>
      <div class="hero__actions">
        <button class="btn btn--primary btn--lg" type="button" data-modal-open="quote">Отримати безкоштовний розрахунок ${icon.arrow}</button>
        <a class="btn btn--ghost-light btn--lg" href="/projects/">Наші обʼєкти</a>
      </div>
    </div>
    <div class="hero__caption">
      <p class="hero__count" aria-hidden="true"><b data-slide-num>01</b> / ${pad(heroSlides.length)}</p>
      <a class="hero__caption-link" href="${projectUrl(heroSlides[0].slug)}" data-slide-link>
        <span class="hero__caption-label" data-slide-cat>${esc(categories[projectBySlug[heroSlides[0].slug].category])}</span>
        <span class="hero__caption-title" data-slide-title>${esc(projectBySlug[heroSlides[0].slug].short)}</span>
        ${icon.arrowUpRight}
      </a>
      <div class="hero__controls">
        ${heroSlides.map((s, i) => `<button class="hero__dot${i === 0 ? ' is-active' : ''}" type="button" data-slide-to="${i}" aria-label="Показати обʼєкт ${i + 1}: ${esc(projectBySlug[s.slug].short)}"${i === 0 ? ' aria-current="true"' : ''}><span></span></button>`).join('')}
        <button class="hero__pause" type="button" data-slide-pause aria-label="Зупинити показ слайдів">${icon.pause}${icon.play}</button>
      </div>
    </div>
  </div>
  <div class="container">
    <ul class="facts" aria-label="Ключові факти">
      <li class="facts__item"><span class="facts__value facts__value--num"><span data-count="15">15</span>+</span><span class="facts__label">років досвіду <br>у будівництві</span></li>
      <li class="facts__item"><span class="facts__value facts__value--sm">${icon.shield}Ліцензія</span><span class="facts__label">${esc(site.license)} на всі <br>будівельні роботи</span></li>
      <li class="facts__item"><span class="facts__value facts__value--sm">${icon.doc}Офіційно</span><span class="facts__label">Договір, платник ПДВ <br>на загальних засадах</span></li>
      <li class="facts__item"><span class="facts__value facts__value--sm">${icon.crane}Своя техніка</span><span class="facts__label">Автокрани, екскаватор, <br>самоскиди, компресор</span></li>
    </ul>
  </div>
</section>

<div class="marquee" aria-label="Напрямки робіт">
  <div class="marquee__track">${marqueeRow(false)}${marqueeRow(true)}</div>
</div>

<section class="section" aria-labelledby="services-title">
  <div class="container">
    ${sectionHead({
      eyebrow: '01 — Послуги',
      title: 'Повний комплекс будівельних робіт',
      id: 'services-title',
      text: 'Від проектно-кошторисної документації до оздоблення й благоустрою — під одним договором і з одним відповідальним підрядником.',
    })}
    <div class="bento">
      ${groups
        .map((g, gi) => {
          const t = groupTiles[g.id];
          const list = services.filter((s) => s.group === g.id);
          return `<article class="bento__tile ${t.cls} bento__tile--${t.tone} reveal">
        ${t.img ? `<div class="bento__media" aria-hidden="true">${img(t.img, { alt: '', sizes: gi === 0 ? '(min-width: 1024px) 56vw, 100vw' : '(min-width: 1024px) 40vw, 100vw' })}</div>` : archLines('bento__arch')}
        <div class="bento__body">
          <p class="bento__index">${pad(gi + 1)} / ${pad(groups.length)}</p>
          <h3 class="bento__title">${esc(g.title)}</h3>
          <p class="bento__text">${esc(g.text)}</p>
          <ul class="bento__links">
            ${list.map((s) => `<li><a href="${serviceUrl(s.slug)}">${esc(s.nav)}${icon.arrowUpRight}</a></li>`).join('')}
          </ul>
        </div>
      </article>`;
        })
        .join('')}
      <a class="bento__tile bento__tile--d bento__tile--orange reveal" href="/our-services/">
        <span class="bento__big"><span data-count="${services.length}">${services.length}</span></span>
        <span class="bento__caption">напрямків будівельних робіт — від проекту до здачі обʼєкта</span>
        <span class="bento__more">Усі послуги ${icon.arrow}</span>
      </a>
      <div class="bento__tile bento__tile--e bento__tile--paper reveal">
        <div>
          <p class="bento__title">Не знаєте, з чого почати?</p>
          <p class="bento__text">Опишіть задачу — порадимо оптимальне рішення та безкоштовно розрахуємо вартість.</p>
        </div>
        <div class="bento__actions">
          <button class="btn btn--primary" type="button" data-modal-open="quote">Описати задачу ${icon.arrow}</button>
          <a class="btn btn--outline" href="${site.phoneHref}">${icon.phone}${esc(site.phone)}</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section section--ink turnkey grain" aria-labelledby="turnkey-title">
  <div class="container turnkey__grid">
    <div class="turnkey__aside">
      <div class="turnkey__media reveal-img">
        ${img('svc-design-build', { alt: 'Приватний будинок, збудований під ключ', sizes: '(min-width: 1024px) 42vw, 100vw' })}
        <p class="turnkey__stage" aria-hidden="true"><span>Етап</span> <b data-stage>01</b> / ${pad(turnkeySteps.length)}</p>
      </div>
    </div>
    <div class="turnkey__flow">
      <p class="eyebrow eyebrow--light">02 — Будівництво під ключ</p>
      <h2 class="shead__title" id="turnkey-title" data-split>Ви ставите задачу&nbsp;— ми беремо на себе все інше</h2>
      <p class="turnkey__lead">Вам не потрібно витрачати свій час на вивчення всіх нюансів будівництва й проектування та організацію взаємодії між проектантами, підрядниками й дизайнерами. Ми зробимо це за вас.</p>
      <ol class="tsteps" data-tsteps>
        ${turnkeySteps
          .map(
            (s, i) => `<li class="tsteps__item${i === 0 ? ' is-active' : ''}" data-step="${pad(i + 1)}">
          <span class="tsteps__num">${pad(i + 1)}</span>
          <div><h3 class="tsteps__title">${esc(s.t)}</h3><p>${esc(s.d)}</p></div>
        </li>`,
          )
          .join('')}
      </ol>
      <div class="turnkey__actions">
        <a class="btn btn--primary" href="${serviceUrl('design-build')}">Як ми будуємо під ключ ${icon.arrow}</a>
        <a class="link-arrow link-arrow--light" href="${serviceUrl('general-constraction')}">Генеральний підряд ${icon.arrow}</a>
      </div>
    </div>
  </div>
</section>

<section class="section section--paper" aria-labelledby="projects-title">
  <div class="container">
    ${sectionHead({
      eyebrow: '03 — Обʼєкти',
      title: 'Наші обʼєкти',
      id: 'projects-title',
      text: 'Будівництво та реконструкція комерційних, промислових і житлових обʼєктів у Львові та Львівській області.',
      action: `<a class="link-arrow" href="/projects/">Усі обʼєкти (${projects.length}) ${icon.arrow}</a>`,
    })}
    <div class="pmosaic">
      ${featured
        .map((f, i) =>
          projectCard(f.p, {
            image: f.image,
            cls: `pcard--overlay pmosaic__item pmosaic__item--${i + 1} reveal`,
            sizes: i === 0 ? '(min-width: 1024px) 58vw, 100vw' : '(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw',
          }),
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section why" aria-labelledby="why-title">
  <div class="container">
    <p class="eyebrow">04 — Чому «Престижбуд»</p>
    <h2 class="visually-hidden" id="why-title">Чому обирають «Престижбуд»</h2>
    <p class="statement" data-fill>${fillWords(about.partnership)}</p>
    <ul class="counters">
      <li class="counter reveal"><span class="counter__value"><span data-count="15">15</span><sup>+</sup></span><span class="counter__label">років реалізуємо проекти у Львові та Львівській області</span></li>
      <li class="counter reveal"><span class="counter__value"><small class="counter__pre">до</small><span data-count="5000" data-format="space">5 000</span><small>м²</small></span><span class="counter__label">площа комерційних обʼєктів, які ми зводимо</span></li>
      <li class="counter reveal"><span class="counter__value"><span data-count="25">25</span><small>т</small></span><span class="counter__label">вантажопідйомність власного автокрана КТА-25</span></li>
      <li class="counter reveal"><span class="counter__value"><span data-count="${services.length}">${services.length}</span></span><span class="counter__label">напрямків робіт — від проекту до благоустрою</span></li>
    </ul>
    <div class="why__principles">
      <div class="why__head">
        <h3 class="why__subtitle">Принципи, на яких тримається наша робота</h3>
        <a class="link-arrow" href="/about/">Про компанію ${icon.arrow}</a>
      </div>
      <ol class="plist plist--grid">
        ${principles.map((p, i) => `<li class="plist__item reveal"><span class="plist__num">${pad(i + 1)}</span>${esc(p)}</li>`).join('')}
      </ol>
    </div>
  </div>
</section>

<section class="section section--paper equip-teaser" aria-labelledby="equip-title">
  <div class="container">
    ${sectionHead({
      eyebrow: '05 — Власна техніка',
      title: 'Оренда будівельної техніки у Львові та області',
      id: 'equip-title',
      text: 'Автокрани вантажопідйомністю 10–25 т, колісний екскаватор, самоскиди та компресор з відбійними молотками.',
      action: `<a class="link-arrow" href="${serviceUrl('orenda-budtechnika')}">Уся техніка й характеристики ${icon.arrow}</a>`,
    })}
  </div>
  <div class="equip-rail" id="equip-rail" data-rail tabindex="0" aria-label="Будівельна техніка в оренду">
    <ul class="equip-rail__track">
      ${equipment
        .map(
          (e) => `<li class="ecard ecard--mini">
        <a href="${serviceUrl('orenda-budtechnika')}#${e.id}">
          <span class="ecard__media">${img(e.img, { alt: e.name, sizes: '360px' })}</span>
          <span class="ecard__name">${esc(e.name)}</span>
          <span class="ecard__chips">${e.specs.map((s) => `<span>${esc(s.k)} <b>${esc(s.v)}</b></span>`).join('')}</span>
        </a>
      </li>`,
        )
        .join('')}
    </ul>
  </div>
  <div class="container rail-foot">
    <div class="rail-progress" aria-hidden="true"><span data-rail-bar></span></div>
    <div class="rail-nav" data-rail-nav hidden>
      <button class="rail-nav__btn" type="button" data-rail-prev aria-label="Попередня техніка" aria-controls="equip-rail">${icon.arrowLeft}</button>
      <button class="rail-nav__btn" type="button" data-rail-next aria-label="Наступна техніка" aria-controls="equip-rail">${icon.arrow}</button>
    </div>
  </div>
</section>

${ctaBand({ id: 'home-cta', source: 'Головна — форма розрахунку' })}

<section class="section seo" aria-labelledby="seo-title">
  <div class="container seo__inner">
    <div class="seo__head">
      <p class="eyebrow">Про будівництво у Львові</p>
      <h2 class="shead__title" id="seo-title">Ми збудуємо міцний фундамент вашій мрії</h2>
    </div>
    <div class="seo__body" data-collapsible>
      <div class="seo__content" id="seo-content">
        <p>Львів — одне з міст України, де динамічно розвиваються різні види будівництва. Це повʼязано зі збільшенням кількості населення, розвитком туризму, появою нових промислових і торговельних підприємств, розважальних закладів, IT-компаній тощо.</p>
        <p>«Престижбуд» — будівельна компанія, яка понад 15 років пропонує повний комплекс високоякісних робіт — від створення проектів до будівництва обʼєктів у Львові та Львівській області.</p>
        <h3>Види будівництва, які здійснює компанія</h3>
        <p>У нас можна замовити будівництво будь-яких обʼєктів цивільного та промислового призначення. Ми будуємо:</p>
        <ul class="ticks">${buildTypes.map((t) => `<li>${icon.check}${esc(t)}</li>`).join('')}</ul>
        <p>Здійснюємо індивідуальний підхід до кожного клієнта. Будівництво у Львові стрімко розвивається, тож ми прагнемо завжди відповідати сучасним вимогам.</p>
        <h3>Будівельна фірма «Престижбуд» — вибір клієнтів</h3>
        <p>На будівельному ринку Львова працює величезна кількість компаній, окремих бригад і приватних майстрів. Щоб уникнути зайвих витрат часу та грошей, виконавця треба обирати грамотно. Ось на що варто звернути увагу:</p>
        <dl class="seo__dl">${criteria.map((c) => `<dt>${esc(c.t)}</dt><dd>${esc(c.d)}</dd>`).join('')}</dl>
        <p>${esc(about.partners)} Звертайтеся — і ми професійно реалізуємо проекти будь-якої складності.</p>
      </div>
      <button class="btn btn--outline btn--sm seo__toggle" type="button" aria-expanded="false" aria-controls="seo-content" data-collapse-toggle>
        <span data-label-closed>Читати повністю</span><span data-label-open hidden>Згорнути</span>${icon.chevron}
      </button>
    </div>
  </div>
</section>`;

  return page(
    {
      ...ctx,
      title: 'Будівельна компанія «Престижбуд» у Львові — будівництво під ключ',
      description: `Будівельна компанія «Престижбуд», Львів: повний комплекс будівельних робіт — від проектування до оздоблення та благоустрою. Понад 15 років досвіду, ліцензія, власна техніка. ☎ ${site.phone}`,
      path: '/',
      active: 'home',
      overlay: true,
      bodyClass: 'page-home',
    },
    body,
  );
}

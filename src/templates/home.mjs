import { site, about, principles, buildTypes, criteria } from '../data/site.mjs';
import { projects, projectBySlug } from '../data/projects.mjs';
import { groups, services } from '../data/services.mjs';

const groupImages = { business: 'arsen-patona-1', private: 'solonka-2', cycle: 'svc-design' };
import { equipment } from '../data/equipment.mjs';
import { esc, icon, img, pad, serviceUrl, projectUrl, archLines } from './lib.mjs';
import { sectionHead, projectCard, stepsBlock, ctaBand } from './components.mjs';
import { page } from './layout.mjs';

export function home(ctx) {
  const featured = ['arsen', 'solonka-cottage', 'elevator', 'mercedes', 'clinic-oculus', 'storehouse-instalplast'].map((s) => projectBySlug[s]);

  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__bg" aria-hidden="true"></div>
  <div class="container hero__inner">
    <div class="hero__content">
      <p class="eyebrow eyebrow--light">Будівельна компанія · Львів</p>
      <h1 class="hero__title" id="hero-title">Будуємо повний цикл&nbsp;— <em>від проекту до&nbsp;благоустрою</em></h1>
      <p class="hero__lead">${esc(site.legalName)} — ваш надійний партнер у Львові та Львівській області. Проектування, будівництво, реконструкція й генеральний підряд житлових, комерційних і промислових обʼєктів у суворій відповідності з проектом і ДБН.</p>
      <div class="hero__actions">
        <button class="btn btn--primary btn--lg" type="button" data-modal-open="quote">Отримати безкоштовний розрахунок ${icon.arrow}</button>
        <a class="btn btn--ghost-light btn--lg" href="/projects/">Наші обʼєкти</a>
      </div>
    </div>
    <div class="hero__visual">
      ${archLines('hero__arch')}
      <div class="hero__frame">${img('solonka-1', { alt: 'Котеджі, збудовані «Престижбуд» у с. Солонка', sizes: '(min-width: 1024px) 44vw, 92vw', eager: true, priority: true })}</div>
      <a class="hero__caption" href="${projectUrl('solonka-cottage')}">
        <span class="hero__caption-label">Обʼєкт</span>
        <span>17 котеджів, с. Солонка</span>
        ${icon.arrowUpRight}
      </a>
    </div>
  </div>
  <div class="container">
    <ul class="facts" aria-label="Ключові факти">
      <li class="facts__item"><span class="facts__value">${site.experience}</span><span class="facts__label">років досвіду<br>у будівництві</span></li>
      <li class="facts__item"><span class="facts__value facts__value--sm">${icon.shield}Ліцензія</span><span class="facts__label">${esc(site.license)} на всі<br>будівельні роботи</span></li>
      <li class="facts__item"><span class="facts__value facts__value--sm">${icon.doc}Офіційно</span><span class="facts__label">Договір, платник ПДВ<br>на загальних засадах</span></li>
      <li class="facts__item"><span class="facts__value facts__value--sm">${icon.crane}Своя техніка</span><span class="facts__label">Автокрани, екскаватор,<br>самоскиди, компресор</span></li>
    </ul>
  </div>
</section>

<section class="section" aria-labelledby="services-title">
  <div class="container">
    ${sectionHead({
      eyebrow: '01 — Послуги',
      title: 'Повний комплекс будівельних робіт',
      id: 'services-title',
      text: 'Від проектно-кошторисної документації до оздоблення й благоустрою — під одним договором і з одним відповідальним підрядником.',
    })}
    <div class="sgroups">
      ${groups
        .map(
          (g) => `<div class="sgroup reveal">
        <div class="sgroup__media">${img(groupImages[g.id], { alt: '', sizes: '(min-width: 900px) 30vw, 100vw' })}</div>
        <h3 class="sgroup__title">${esc(g.title)}</h3>
        <p class="sgroup__text">${esc(g.text)}</p>
        <ul class="sgroup__list">
          ${services
            .filter((s) => s.group === g.id)
            .map((s) => `<li><a href="${serviceUrl(s.slug)}">${esc(s.nav)}${icon.arrow}</a></li>`)
            .join('')}
        </ul>
      </div>`,
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section section--ink turnkey" aria-labelledby="turnkey-title">
  <div class="container turnkey__inner">
    <div class="turnkey__media reveal">
      ${img('svc-design-build', { alt: 'Приватний будинок під ключ', sizes: '(min-width: 1024px) 45vw, 100vw' })}
    </div>
    <div class="turnkey__text">
      <p class="eyebrow eyebrow--light">02 — Будівництво під ключ</p>
      <h2 class="shead__title" id="turnkey-title">Ви ставите задачу — ми беремо на себе все інше</h2>
      <p class="turnkey__lead">Вам не потрібно витрачати свій час на вивчення всіх нюансів будівництва й проектування та організацію взаємодії між проектантами, підрядниками й дизайнерами. Ми зробимо це за вас.</p>
      <ul class="ticks ticks--light">
        <li>${icon.check}Проект, дозволи й кошторис</li>
        <li>${icon.check}Матеріали за цінами виробників — без наших націнок</li>
        <li>${icon.check}Зведення, оздоблення та благоустрій</li>
        <li>${icon.check}Контроль якості, витрат і термінів на кожному етапі</li>
      </ul>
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
      ${featured.map((p, i) => projectCard(p, { cls: `pmosaic__item pmosaic__item--${i + 1} reveal`, sizes: i === 0 ? '(min-width: 1024px) 58vw, 100vw' : '(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw' })).join('')}
    </div>
  </div>
</section>

<section class="section why" aria-labelledby="why-title">
  <div class="container why__inner">
    <div class="why__head">
      <p class="eyebrow">04 — Чому «Престижбуд»</p>
      <h2 class="shead__title" id="why-title">Досвід у будівництві</h2>
      <p class="why__big" aria-label="понад 15 років"><span>15</span><sup>+</sup></p>
      <p class="why__caption">років реалізуємо проекти у Львові та Львівській області</p>
      <p class="why__text">${esc(about.partnership)}</p>
      <a class="link-arrow" href="/about/">Про компанію ${icon.arrow}</a>
    </div>
    <ol class="plist">
      ${principles.map((p, i) => `<li class="plist__item reveal"><span class="plist__num">${pad(i + 1)}</span>${esc(p)}</li>`).join('')}
    </ol>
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
    <div class="rail-nav" data-rail-nav hidden>
      <button class="rail-nav__btn" type="button" data-rail-prev aria-label="Попередня техніка" aria-controls="equip-rail">${icon.arrowLeft}</button>
      <button class="rail-nav__btn" type="button" data-rail-next aria-label="Наступна техніка" aria-controls="equip-rail">${icon.arrow}</button>
    </div>
  </div>
  <div class="equip-rail" id="equip-rail" data-rail tabindex="0" aria-label="Будівельна техніка в оренду">
    <ul class="equip-rail__track">
      ${equipment
        .map(
          (e) => `<li class="ecard ecard--mini">
        <a href="${serviceUrl('orenda-budtechnika')}#${e.id}">
          <span class="ecard__media">${img(e.img, { alt: e.name, sizes: '320px' })}</span>
          <span class="ecard__name">${esc(e.name)}</span>
          <span class="ecard__spec">${e.specs.map((s) => `${esc(s.k)}: <b>${esc(s.v)}</b>`).join(' · ')}</span>
        </a>
      </li>`,
        )
        .join('')}
    </ul>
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

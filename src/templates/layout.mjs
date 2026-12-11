import { site } from '../data/site.mjs';
import { groups, services } from '../data/services.mjs';
import { esc, attr, icon, serviceUrl } from './lib.mjs';

const YEAR = new Date().getFullYear();

const nav = [
  { href: '/our-services/', label: 'Послуги', key: 'services', mega: true },
  { href: '/projects/', label: 'Обʼєкти', key: 'projects' },
  { href: '/myservice/orenda-budtechnika/', label: 'Оренда техніки', key: 'equipment' },
  { href: '/about/', label: 'Про компанію', key: 'about' },
  { href: '/contact/', label: 'Контакти', key: 'contact' },
];

const orgSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'GeneralContractor',
  '@id': `${site.url}/#organization`,
  name: site.legalName,
  alternateName: site.name,
  url: `${site.url}/`,
  logo: `${site.url}/assets/img/logo/logo-full.svg`,
  image: `${site.url}/assets/img/og-image.jpg`,
  telephone: '+380673146086',
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    postalCode: site.address.zip,
    addressRegion: site.address.region,
    addressCountry: 'UA',
  },
  areaServed: site.region,
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '18:00',
    },
  ],
});

function head({ title, description, path, ogImage, noindex, schema = [], assetsVersion }) {
  const canonical = `${site.url}${encodeURI(path)}`;
  const og = ogImage ? `${site.url}${ogImage}` : `${site.url}/assets/img/og-image.jpg`;
  const ld = [orgSchema(), ...schema];
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<script>document.documentElement.classList.add('js')</script>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex, follow">' : ''}
<meta name="theme-color" content="#14141c">
<meta property="og:locale" content="uk_UA">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/logo/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/rubik-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/open-sans-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/main.css?v=${assetsVersion}">
<script src="/assets/js/main.js?v=${assetsVersion}" defer></script>
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>
</head>`;
}

function megaMenu() {
  return `<div class="mega" id="mega-services" hidden>
  <div class="container mega__inner">
    ${groups
      .map(
        (g) => `<div class="mega__col">
      <p class="mega__title">${esc(g.title)}</p>
      <ul class="mega__list">
        ${services
          .filter((s) => s.group === g.id)
          .map((s) => `<li><a href="${serviceUrl(s.slug)}"><span>${esc(s.nav)}</span>${icon.arrow}</a></li>`)
          .join('')}
      </ul>
    </div>`,
      )
      .join('')}
    <div class="mega__aside">
      <p class="mega__aside-title">Не знаєте, з чого почати?</p>
      <p>Опишіть задачу — порадимо оптимальне рішення та безкоштовно розрахуємо вартість.</p>
      <a class="link-strong" href="${site.phoneHref}">${icon.phone}${esc(site.phone)}</a>
      <a class="btn btn--primary btn--sm" href="/our-services/">Усі послуги ${icon.arrow}</a>
    </div>
  </div>
</div>`;
}

function header(active, overlay) {
  return `<a class="skip-link" href="#main">Перейти до змісту</a>
<aside class="topbar" aria-label="Контактна інформація">
  <div class="container topbar__inner">
    <p class="topbar__item">${icon.pin}<span>${esc(site.address.full)}</span></p>
    <p class="topbar__item">${icon.clock}<span>${esc(site.hoursShort)}, сб–нд — вихідний</span></p>
    <a class="topbar__item topbar__mail" href="mailto:${site.email}">${icon.mail}<span>${esc(site.email)}</span></a>
  </div>
</aside>
<header class="header${overlay ? ' header--overlay' : ''}" data-header>
  <div class="container header__inner">
    <a class="logo" href="/" aria-label="Престижбуд — на головну">
      <img class="logo__dark" src="/assets/img/logo/logo-horizontal-dark.svg" width="600" height="153" alt="Престижбуд">
      <img class="logo__light" src="/assets/img/logo/logo-horizontal-light.svg" width="600" height="153" alt="" aria-hidden="true">
    </a>
    <nav class="nav" aria-label="Головне меню">
      <ul class="nav__list">
        ${nav
          .map((n) =>
            n.mega
              ? `<li class="nav__item nav__item--mega">
          <a class="nav__link${active === n.key ? ' is-active' : ''}" href="${n.href}"${active === n.key ? ' aria-current="page"' : ''}>${n.label}</a>
          <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="mega-services" aria-label="Відкрити список послуг" data-mega-toggle>${icon.chevron}</button>
        </li>`
              : `<li class="nav__item"><a class="nav__link${active === n.key ? ' is-active' : ''}" href="${n.href}"${active === n.key ? ' aria-current="page"' : ''}>${n.label}</a></li>`,
          )
          .join('')}
      </ul>
    </nav>
    <div class="header__actions">
      <a class="header__phone" href="${site.phoneHref}" aria-label="Зателефонувати ${esc(site.phone)}">${icon.phone}<span>${esc(site.phone)}</span></a>
      <button class="btn btn--primary btn--sm header__cta" type="button" data-modal-open="quote">Розрахувати вартість</button>
      <button class="burger" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Відкрити меню" data-burger>
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
  ${megaMenu()}
</header>
<div class="mnav" id="mnav" hidden>
  <nav class="mnav__inner" aria-label="Мобільне меню">
    <ul class="mnav__list">
      <li>
        <details class="mnav__details">
          <summary>Послуги ${icon.chevron}</summary>
          ${groups
            .map(
              (g) => `<p class="mnav__group">${esc(g.title)}</p><ul>${services
                .filter((s) => s.group === g.id)
                .map((s) => `<li><a href="${serviceUrl(s.slug)}">${esc(s.nav)}</a></li>`)
                .join('')}</ul>`,
            )
            .join('')}
          <a class="mnav__all" href="/our-services/">Усі послуги ${icon.arrow}</a>
        </details>
      </li>
      ${nav
        .filter((n) => !n.mega)
        .map((n) => `<li><a class="mnav__link" href="${n.href}"${active === n.key ? ' aria-current="page"' : ''}>${n.label}</a></li>`)
        .join('')}
      <li><a class="mnav__link" href="/job/">Вакансії</a></li>
    </ul>
    <div class="mnav__contacts">
      <a class="mnav__phone" href="${site.phoneHref}">${esc(site.phone)}</a>
      <p>${esc(site.hoursShort)} · ${esc(site.address.full)}</p>
      <button class="btn btn--primary btn--block" type="button" data-modal-open="quote">Розрахувати вартість</button>
    </div>
  </nav>
</div>`;
}

export function quoteForm({ id, compact = false, withEmail = false, withMessage = true, withEquipment = null, submit = 'Надіслати запит', source = '' } = {}) {
  return `<form class="form${compact ? ' form--compact' : ''}" action="/send.php" method="post" novalidate data-form>
  <input type="hidden" name="source" value="${attr(source)}">
  <div class="form__hp" aria-hidden="true"><label>Не заповнюйте це поле<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="form__grid">
    <div class="field">
      <label class="field__label" for="${id}-name">Ваше імʼя <span aria-hidden="true">*</span></label>
      <input class="field__input" id="${id}-name" name="name" type="text" autocomplete="name" required maxlength="80" placeholder="Як до вас звертатися">
      <p class="field__error" id="${id}-name-err" hidden>Вкажіть, будь ласка, імʼя</p>
    </div>
    <div class="field">
      <label class="field__label" for="${id}-phone">Телефон <span aria-hidden="true">*</span></label>
      <input class="field__input" id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" placeholder="+38 (0__) ___-__-__">
      <p class="field__error" id="${id}-phone-err" hidden>Вкажіть коректний номер телефону</p>
    </div>
    ${
      withEmail
        ? `<div class="field">
      <label class="field__label" for="${id}-email">Email</label>
      <input class="field__input" id="${id}-email" name="email" type="email" autocomplete="email" maxlength="120" placeholder="name@example.com">
      <p class="field__error" id="${id}-email-err" hidden>Перевірте формат email</p>
    </div>`
        : ''
    }
    ${
      withEquipment
        ? `<div class="field">
      <label class="field__label" for="${id}-equipment">Техніка</label>
      <select class="field__input" id="${id}-equipment" name="equipment" data-equipment-select>
        <option value="">Оберіть техніку</option>
        ${withEquipment.map((e) => `<option value="${attr(e.name)}">${esc(e.name)}</option>`).join('')}
      </select>
    </div>`
        : ''
    }
    ${
      withMessage
        ? `<div class="field field--full">
      <label class="field__label" for="${id}-message">Коротко про проект</label>
      <textarea class="field__input" id="${id}-message" name="message" rows="${compact ? 3 : 4}" maxlength="2000" placeholder="Тип обʼєкта, площа, місце, терміни"></textarea>
    </div>`
        : ''
    }
  </div>
  <div class="form__footer">
    <button class="btn btn--primary" type="submit"><span>${esc(submit)}</span>${icon.arrow}</button>
    <p class="form__note">Натискаючи кнопку, ви погоджуєтесь на обробку персональних даних для звʼязку з вами.</p>
  </div>
  <div class="form__status" role="status" aria-live="polite"></div>
</form>`;
}

function quoteModal() {
  return `<dialog class="modal" id="modal-quote" aria-labelledby="modal-quote-title">
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-modal-close>${icon.close}</button>
    <p class="eyebrow">Безкоштовно</p>
    <h2 class="modal__title" id="modal-quote-title">Розрахунок вартості будівництва</h2>
    <p class="modal__text">Залиште контакти — перетелефонуємо, уточнимо деталі та підготуємо розрахунок. Або телефонуйте: <a href="${site.phoneHref}">${esc(site.phone)}</a></p>
    ${quoteForm({ id: 'mq', compact: true, source: 'Модальне вікно «Розрахувати вартість»' })}
  </div>
</dialog>`;
}

function footer() {
  return `<footer class="footer grain">
  <div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        <a class="footer__logo" href="/" aria-label="Престижбуд — на головну"><img src="/assets/img/logo/logo-horizontal-light.svg" width="600" height="153" alt="Престижбуд" loading="lazy"></a>
        <p>${esc(site.legalName)} — повний комплекс будівельних робіт від проектування до оздоблення та благоустрою у Львові та Львівській області.</p>
        <p class="footer__license">${icon.shield}<span>Ліцензія ${esc(site.license)}</span></p>
      </div>
      <nav class="footer__col" aria-label="Послуги">
        <p class="footer__title">Послуги</p>
        <ul>${services.map((s) => `<li><a href="${serviceUrl(s.slug)}">${esc(s.nav)}</a></li>`).join('')}</ul>
      </nav>
      <nav class="footer__col" aria-label="Компанія">
        <p class="footer__title">Компанія</p>
        <ul>
          <li><a href="/about/">Про компанію</a></li>
          <li><a href="/projects/">Обʼєкти</a></li>
          <li><a href="/our-services/">Усі послуги</a></li>
          <li><a href="/job/">Вакансії</a></li>
          <li><a href="/contact/">Контакти</a></li>
        </ul>
      </nav>
      <div class="footer__col footer__contacts">
        <p class="footer__title">Контакти</p>
        <a class="footer__phone" href="${site.phoneHref}">${esc(site.phone)}</a>
        <a href="mailto:${site.email}">${esc(site.email)}</a>
        <address>${esc(site.address.full)}</address>
        <p>${site.hours.map((h) => `${esc(h.days)}: ${esc(h.time)}`).join('<br>')}</p>
      </div>
    </div>
    <div class="footer__bottom">
      <p>© ${site.copyrightFrom}–${YEAR} ${esc(site.legalName)}. Усі права захищені.</p>
      <a href="#top" class="footer__top" data-scroll-top>Нагору ${icon.arrow}</a>
    </div>
  </div>
  <p class="footer__mark" aria-hidden="true">Престижбуд</p>
</footer>
<div class="mbar" aria-label="Швидкий звʼязок">
  <a class="mbar__btn" href="${site.phoneHref}">${icon.phone}<span>Подзвонити</span></a>
  <button class="mbar__btn mbar__btn--primary" type="button" data-modal-open="quote">${icon.doc}<span>Розрахунок</span></button>
</div>
${quoteModal()}`;
}

export function page(opts, body) {
  return `${head(opts)}
<body id="top" class="${opts.bodyClass || ''}">
${header(opts.active, opts.overlay)}
<main id="main" tabindex="-1">
${body}
</main>
${footer()}
</body>
</html>
`;
}

export function breadcrumbs(items) {
  const list = [{ label: 'Головна', href: '/' }, ...items];
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: list.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.label,
      ...(it.href ? { item: `${site.url}${encodeURI(decodeURI(it.href))}` } : {}),
    })),
  };
  const html = `<nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol>${list
    .map((it, i) =>
      i === list.length - 1
        ? `<li><span aria-current="page">${esc(it.label)}</span></li>`
        : `<li><a href="${it.href}">${esc(it.label)}</a></li>`,
    )
    .join('')}</ol></nav>`;
  return { html, schema };
}

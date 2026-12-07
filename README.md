# Престижбуд — редизайн сайту

Новий сайт будівельної компанії ПП «Престижбуд» (prestyzhbud.com, Львів).
Це статичний сайт: генератор на Node.js без залежностей, з готовою збіркою в `dist/`.

## Швидкий старт

```bash
npm run build   # зібрати сайт у dist/
npm run serve   # локальний перегляд: http://localhost:8080 (емулює /send.php)
npm run dev     # build + serve
npm run check   # перевірка dist/: биті посилання, alt, h1, title/description, sitemap
```

Потрібен Node.js 18+. Встановлювати пакети не потрібно.

## Перегляд на GitHub Pages

Workflow `.github/workflows/pages.yml` при кожному push збирає сайт з базовим шляхом
репозиторію і публікує його на `https://<власник>.github.io/<репозиторій>/`.
Цю копію закрито від індексації (`noindex` + `robots.txt`), щоб вона не конкурувала з основним доменом.

Одноразове налаштування: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Перезапуск: вкладка **Actions → Deploy preview to GitHub Pages → Run workflow**.

Локально так само можна зібрати версію для підпапки:

```bash
BASE_PATH=/prestyzhbud OUT_DIR=_site PREVIEW=1 npm run build
BASE_PATH=/prestyzhbud OUT_DIR=_site node scripts/check.mjs
```

На Pages немає PHP, тому форма замість відправки показує телефон і готовий лист на email.

## Розгортання

Вміст `dist/` завантажується в корінь хостингу. Для форм потрібен **PHP** (Apache + `mail()`).

- `send.php` приймає заявки (імʼя, телефон, email, повідомлення, техніка). Є honeypot та
  обмеження частоти. Адресу отримувача задає константа `TO_EMAIL` на початку файлу.
- Якщо PHP недоступний, JS відкриває поштовий клієнт із заповненим листом (mailto).
- `.htaccess` містить:
  - HTTPS та домен без www;
  - 301-редиректи зі старих дублікатів (`/myservice/construction-machinery/`, `/звяжіться-з-нами/`, `/projects/page/2/` тощо);
  - gzip, кешування та security-заголовки.

URL-структура оригінального сайту збережена (`/our-services/`, `/myservice/<slug>/`,
`/projects/`, `/myproject/<slug>/`, `/contact/`, `/job/`), тож позиції в пошуку не втрачаються.
Нова сторінка: `/about/`.

## Структура

```
src/
  data/         контент: site.mjs (факти компанії), services.mjs, projects.mjs, equipment.mjs
  templates/    lib.mjs (хелпери, іконки), layout.mjs (head/header/footer/форми),
                components.mjs, home.mjs, pages.mjs
  assets/       css/main.css (дизайн-система), js/main.js, fonts/, img/
  public/       .htaccess, send.php, favicon, manifest (копіюються в корінь)
  data-images.json   розміри фото для srcset
scripts/        build.mjs, serve.mjs, check.mjs
dist/           зібраний сайт
```

Щоб змінити текст, телефон, години роботи, обʼєкти або техніку, редагуйте файли в `src/data/`,
а потім запустіть `npm run build`.

### Додати обʼєкт

1. Покладіть фото в `src/assets/img/photos/` як `назва-480.webp`, `-960.webp` і `-1600.webp`.
2. Додайте розміри в `src/data-images.json`.
3. Додайте запис у `src/data/projects.mjs`.

## Дизайн-система (коротко)

- **Кольори бренду.** Помаранчевий `#ff8f03`; на світлому тлі для тексту використовується `#a85c00`.
  Графіт `#14141c`, цегляний `#7a2a2a` (тільки в логотипі), папір `#f4f2ee`.
- **Шрифти.** Rubik (заголовки) та Open Sans (текст), self-hosted variable woff2, кирилиця + латиниця.
- **Мотив.** Арка з «щаблями» з логотипу: обрамлення головних фото та декоративні лінії.
- **Компоненти.** Кнопки (primary / outline / ghost), картки обʼєктів, мозаїка, рядки послуг,
  кроки, таблиці характеристик, форми з валідацією, модальне вікно, мегаменю, мобільне меню,
  нижня панель дій на мобільних, лайтбокс галереї, фільтр обʼєктів.
- **Доступність.** Skip-link, видимий фокус, aria-атрибути, `prefers-reduced-motion`,
  контраст WCAG AA (перевірено axe-core: 0 порушень).

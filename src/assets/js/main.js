/* Престижбуд — site interactions (no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PHONE = '+38 (067) 314-60-86';
  const PHONE_HREF = 'tel:+380673146086';
  const EMAIL = 'prestyzhbud@gmail.com';

  /* ── header: scrolled state + mobile action bar ─────────────────────── */
  const header = $('[data-header]');
  const mbar = $('.mbar');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 12);
      const busy = header.classList.contains('is-open') || document.body.classList.contains('nav-open') || header.contains(document.activeElement);
      if (!busy && y > lastY + 6 && y > 360) header.classList.add('is-hidden');
      else if (y < lastY - 6 || y <= 360 || busy) header.classList.remove('is-hidden');
    }
    if (mbar) mbar.classList.toggle('is-visible', y > 480);
    lastY = y;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  if (header) header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  /* ── mega menu ──────────────────────────────────────────────────────── */
  const megaToggle = $('[data-mega-toggle]');
  const mega = $('#mega-services');
  if (megaToggle && mega) {
    const item = megaToggle.closest('.nav__item');
    let closeTimer;
    const open = () => {
      clearTimeout(closeTimer);
      mega.hidden = false;
      megaToggle.setAttribute('aria-expanded', 'true');
      header.classList.add('is-open');
    };
    const close = () => {
      mega.hidden = true;
      megaToggle.setAttribute('aria-expanded', 'false');
      header.classList.remove('is-open');
    };
    const closeSoon = () => { closeTimer = setTimeout(close, 180); };
    const canHover = window.matchMedia('(hover: hover)').matches;
    // On hover devices the pointer has already opened the menu: a mouse click must not close it again.
    // Keyboard activation (detail === 0) keeps the toggle behaviour.
    megaToggle.addEventListener('click', (e) => {
      if (mega.hidden) open();
      else if (!(canHover && e.detail > 0)) close();
    });
    if (canHover) {
      item.addEventListener('mouseenter', open);
      item.addEventListener('mouseleave', closeSoon);
      mega.addEventListener('mouseenter', () => clearTimeout(closeTimer));
      mega.addEventListener('mouseleave', closeSoon);
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mega.hidden) { close(); megaToggle.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (!mega.hidden && !mega.contains(e.target) && !item.contains(e.target)) close();
    });
    mega.addEventListener('focusout', (e) => {
      if (!mega.contains(e.relatedTarget) && !item.contains(e.relatedTarget)) close();
    });
  }

  /* ── mobile nav ─────────────────────────────────────────────────────── */
  const burger = $('[data-burger]');
  const mnav = $('#mnav');
  if (burger && mnav) {
    const setOpen = (open) => {
      mnav.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
      document.body.classList.toggle('nav-open', open);
      header.classList.toggle('is-open', open);
      if (open) { const first = $('summary, a', mnav); if (first) first.focus(); }
    };
    burger.addEventListener('click', () => setOpen(mnav.hidden));
    mnav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mnav.hidden) { setOpen(false); burger.focus(); }
    });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024 && !mnav.hidden) setOpen(false); });
  }

  /* ── modal (native <dialog>) ────────────────────────────────────────── */
  const openModal = (id) => {
    const dlg = document.getElementById(`modal-${id}`);
    if (!dlg) return;
    if (mnav && !mnav.hidden && burger) burger.click();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.body.classList.add('modal-open');
    const input = $('input:not([type=hidden]):not([tabindex="-1"])', dlg);
    if (input) setTimeout(() => input.focus(), 50);
  };
  $$('[data-modal-open]').forEach((b) => b.addEventListener('click', () => openModal(b.dataset.modalOpen)));
  $$('dialog.modal').forEach((dlg) => {
    const close = () => (typeof dlg.close === 'function' ? dlg.close() : dlg.removeAttribute('open'));
    $$('[data-modal-close]', dlg).forEach((b) => b.addEventListener('click', close));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => document.body.classList.remove('modal-open'));
  });

  /* ── forms: validation + submit ─────────────────────────────────────── */
  const phoneOk = (v) => { const d = v.replace(/\D/g, ''); return d.length >= 10 && d.length <= 13; };
  const emailOk = (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  const setError = (input, msg) => {
    const field = input.closest('.field');
    const err = field && $('.field__error', field);
    if (!field) return;
    field.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) {
      err.hidden = !msg;
      if (msg) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
    }
  };

  const checks = {
    name: (v) => v.trim().length >= 2,
    phone: (v) => phoneOk(v),
    email: (v) => emailOk(v.trim()),
  };
  const validateField = (el) => {
    const fn = checks[el.name];
    if (!fn) return true;
    const ok = fn(el.value);
    setError(el, !ok);
    return ok;
  };
  const validate = (form) => {
    let firstBad = null;
    ['name', 'phone', 'email'].forEach((n) => {
      const el = form.elements[n];
      if (el && !validateField(el)) firstBad = firstBad || el;
    });
    return firstBad;
  };

  const mailtoFallback = (data) => {
    const lines = [`Імʼя: ${data.get('name') || ''}`, `Телефон: ${data.get('phone') || ''}`];
    if (data.get('email')) lines.push(`Email: ${data.get('email')}`);
    if (data.get('equipment')) lines.push(`Техніка: ${data.get('equipment')}`);
    if (data.get('message')) lines.push('', data.get('message'));
    return `mailto:${EMAIL}?subject=${encodeURIComponent('Заявка з сайту prestyzhbud.com')}&body=${encodeURIComponent(lines.join('\n'))}`;
  };

  $$('[data-form]').forEach((form) => {
    const status = $('.form__status', form);
    const btn = $('button[type=submit]', form);

    $$('input, textarea', form).forEach((el) => {
      el.addEventListener('blur', () => { if (el.value && el.value.trim() !== '+38') validateField(el); });
      el.addEventListener('input', () => { if (el.closest('.field.is-invalid')) validateField(el); });
    });

    // light phone formatting: keep digits, +, spaces, brackets, dashes
    const phone = form.elements.phone;
    if (phone) {
      phone.addEventListener('focus', () => {
        if (phone.value) return;
        phone.value = '+38 ';
        // keep the caret after the prefix (some browsers leave it at 0)
        const toEnd = () => { try { phone.setSelectionRange(phone.value.length, phone.value.length); } catch (_) { /* noop */ } };
        toEnd(); setTimeout(toEnd, 0);
      });
      phone.addEventListener('blur', () => { if (phone.value.trim() === '+38') phone.value = ''; });
      phone.addEventListener('input', () => {
        let v = phone.value.replace(/[^\d+()\-\s]/g, '');
        // a full number pasted/typed after the prefix: drop the auto prefix
        if (/^\+38\s*\+/.test(v)) v = v.replace(/^\+38\s*/, '');
        if (v !== phone.value) phone.value = v;
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form__status';
      status.textContent = '';
      const bad = validate(form);
      if (bad) { bad.focus(); return; }

      const data = new FormData(form);
      btn.classList.add('is-loading');
      btn.disabled = true;
      try {
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json || !json.ok) throw new Error((json && json.error) || 'send-failed');
        form.classList.add('is-sent');
        status.classList.add('is-success');
        status.innerHTML = '<div class="form-success"><strong>Дякуємо! Заявку отримано.</strong><span>Ми звʼяжемося з вами найближчим робочим часом (пн–пт, 9:00–18:00).</span></div>';
        form.reset();
        if (window.dataLayer) window.dataLayer.push({ event: 'lead_form_submit', form_source: data.get('source') });
      } catch (err) {
        status.classList.add('is-error');
        status.innerHTML = `Не вдалося надіслати форму автоматично. Зателефонуйте нам: <a href="${PHONE_HREF}">${PHONE}</a> або <a href="${mailtoFallback(data)}">надішліть лист на ${EMAIL}</a> — ми вже підставили ваші дані.`;
      } finally {
        btn.classList.remove('is-loading');
        btn.disabled = false;
        status.setAttribute('tabindex', '-1');
        status.focus({ preventScroll: false });
      }
    });
  });

  /* ── equipment "Замовити" → preselect in order form ────────────────── */
  const eqSelect = $('[data-equipment-select]');
  $$('[data-equipment]').forEach((a) => a.addEventListener('click', () => {
    if (eqSelect) eqSelect.value = a.dataset.equipment;
    const name = $('#order-name');
    if (name) setTimeout(() => name.focus({ preventScroll: true }), reduceMotion ? 0 : 500);
  }));

  /* ── projects filter ────────────────────────────────────────────────── */
  const filter = $('[data-filter]');
  if (filter) {
    const cards = $$('[data-filter-list] .pcard');
    const empty = $('[data-filter-empty]');
    const apply = (val) => {
      let shown = 0;
      cards.forEach((c) => {
        const show = val === 'all' || c.dataset.category === val;
        c.classList.toggle('is-hidden', !show);
        if (show) { shown++; c.classList.add('is-in'); }
      });
      if (empty) empty.hidden = shown > 0;
      $$('[data-filter-value]', filter).forEach((b) => {
        const on = b.dataset.filterValue === val;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    };
    filter.addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter-value]');
      if (!b) return;
      apply(b.dataset.filterValue);
      history.replaceState(null, '', b.dataset.filterValue === 'all' ? location.pathname : `#${b.dataset.filterValue}`);
    });
    const initial = location.hash.slice(1);
    if (initial && $(`[data-filter-value="${CSS.escape(initial)}"]`, filter)) apply(initial);
  }

  /* ── gallery lightbox ───────────────────────────────────────────────── */
  const lb = $('[data-lightbox]');
  const gallery = $('[data-gallery]');
  if (lb && gallery) {
    const items = $$('[data-gallery-item]', gallery);
    const imgEl = $('[data-lb-img]', lb);
    const cap = $('[data-lb-caption]', lb);
    let idx = 0;
    let lastFocus = null;
    const show = (i) => {
      idx = (i + items.length) % items.length;
      const a = items[idx];
      const im = $('img', a);
      imgEl.src = a.getAttribute('href');
      imgEl.alt = im ? im.alt : '';
      cap.textContent = `${idx + 1} / ${items.length}`;
    };
    const open = (i) => {
      lastFocus = document.activeElement;
      show(i);
      lb.hidden = false;
      document.body.classList.add('modal-open');
      $('[data-lb-close]', lb).focus();
    };
    const close = () => {
      lb.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastFocus) lastFocus.focus();
    };
    const single = items.length < 2;
    $$('.lightbox__nav', lb).forEach((b) => (b.hidden = single));
    items.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); open(i); }));
    $('[data-lb-close]', lb).addEventListener('click', close);
    $('[data-lb-prev]', lb).addEventListener('click', () => show(idx - 1));
    $('[data-lb-next]', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' && !single) show(idx - 1);
      else if (e.key === 'ArrowRight' && !single) show(idx + 1);
      else if (e.key === 'Tab') {
        const f = $$('button:not([hidden])', lb);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null || single) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ── collapsible SEO text ───────────────────────────────────────────── */
  $$('[data-collapse-toggle]').forEach((btn) => {
    const wrap = btn.closest('[data-collapsible]');
    btn.addEventListener('click', () => {
      const open = !wrap.classList.contains('is-open');
      wrap.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      $('[data-label-closed]', btn).hidden = open;
      $('[data-label-open]', btn).hidden = !open;
      if (!open) wrap.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ── lazy map ───────────────────────────────────────────────────────── */
  $$('[data-map-load]').forEach((btn) => btn.addEventListener('click', () => {
    const box = btn.closest('[data-map]');
    const iframe = document.createElement('iframe');
    iframe.src = box.dataset.src;
    iframe.title = 'Карта: офіс Престижбуд, вул. Зелена, 149, Львів';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.allowFullscreen = true;
    box.appendChild(iframe);
    $('.map__inner', box).hidden = true;
  }));

  /* ── scroll to top ──────────────────────────────────────────────────── */
  $$('[data-scroll-top]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    const main = $('#main'); if (main) main.focus({ preventScroll: true });
  }));

  /* ── motion system ──────────────────────────────────────────────────── */
  const canAnimate = 'IntersectionObserver' in window && !reduceMotion;
  const onView = (els, cb, opts = { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) => {
    if (!els.length) return;
    if (!canAnimate) { els.forEach((el) => cb(el)); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } });
    }, opts);
    els.forEach((el) => io.observe(el));
  };

  // fade-up blocks (staggered among siblings) and image curtain reveals
  // (a fully clipped element never reports as intersecting, so watch its parent)
  const curtains = $$('.reveal-img');
  onView([...new Set(curtains.map((el) => el.parentElement))], (parent) => {
    curtains.filter((el) => el.parentElement === parent).forEach((el) => el.classList.add('is-in'));
  });
  onView($$('.reveal'), (el) => {
    if (canAnimate && el.classList.contains('reveal')) {
      const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
      el.style.transitionDelay = `${Math.min(Math.max(0, sibs.indexOf(el)), 6) * 70}ms`;
    }
    el.classList.add('is-in');
  });

  // headings: word-by-word mask reveal (text stays in the DOM for assistive tech)
  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/([ \t\n\r]+)/).forEach((part) => {
            if (!part) return;
            if (/^[ \t\n\r]+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--i', i++);
            w.appendChild(inner);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    el.classList.add('split');
  };
  if (canAnimate) {
    const heads = $$('[data-split]');
    heads.forEach(splitWords);
    onView(heads, (el) => el.classList.add('is-in'), { threshold: 0.2 });
  }

  // brand arch: rings and rungs draw in when visible
  onView($$('.arch-lines'), (el) => el.classList.add('is-drawn'), { threshold: 0.15 });

  // counters (final value is in the HTML; animation is an enhancement)
  const fmt = (n, el) => (el.dataset.format === 'space' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
  const counters = $$('[data-count]');
  if (canAnimate) counters.forEach((el) => { el.textContent = fmt(0, el); });
  onView(counters, (el) => {
    const to = +el.dataset.count;
    if (!canAnimate) { el.textContent = fmt(to, el); return; }
    const t0 = performance.now();
    const dur = 1600;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(2, -10 * k);
      el.textContent = fmt(Math.round(to * (k === 1 ? 1 : e)), el);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.5 });

  // statement: words fill in as the paragraph scrolls through the viewport
  const fillEl = $('[data-fill]');
  if (fillEl) {
    const words = $$('.sw', fillEl);
    if (!canAnimate) words.forEach((w) => w.classList.add('is-on'));
    else {
      let ticking = false;
      const update = () => {
        ticking = false;
        const r = fillEl.getBoundingClientRect();
        const vh = window.innerHeight;
        const start = vh * 0.9;
        const end = vh * 0.45;
        const p = Math.min(1, Math.max(0, (start - r.top) / (r.height + start - end)));
        const n = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('is-on', i < n));
      };
      window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      update();
    }
  }

  // turnkey steps: the step crossing the middle of the screen is active
  const tsteps = $('[data-tsteps]');
  if (tsteps && 'IntersectionObserver' in window) {
    const items = $$('.tsteps__item', tsteps);
    const stage = $('[data-stage]');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        items.forEach((it) => it.classList.toggle('is-active', it === en.target));
        if (stage) stage.textContent = en.target.dataset.step;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    items.forEach((it) => io.observe(it));
  }

  // hero slideshow: the active progress bar's CSS animation drives the timing
  const slidesBox = $('[data-slides]');
  if (slidesBox) {
    const slides = $$('.hero__slide', slidesBox);
    const wslides = $$('.hero__wslide', slidesBox);
    const num = $('[data-slide-num]', slidesBox);
    const dots = $$('[data-slide-to]', slidesBox);
    const link = $('[data-slide-link]', slidesBox);
    const cat = $('[data-slide-cat]', slidesBox);
    const title = $('[data-slide-title]', slidesBox);
    const cap = $('.hero__caption', slidesBox);
    const pauseBtn = $('[data-slide-pause]', slidesBox);
    let cur = 0;
    const go = (i) => {
      i = (i + slides.length) % slides.length;
      if (i === cur) return;
      slides[cur].classList.remove('is-active');
      slides[cur].setAttribute('aria-hidden', 'true');
      if (wslides[cur]) wslides[cur].classList.remove('is-active');
      dots[cur].classList.remove('is-active');
      dots[cur].removeAttribute('aria-current');
      cur = i;
      const sl = slides[cur];
      sl.classList.add('is-active');
      sl.removeAttribute('aria-hidden');
      [sl, wslides[cur]].forEach((el) => { const im = el && el.querySelector('img'); if (im) im.loading = 'eager'; });
      if (wslides[cur]) wslides[cur].classList.add('is-active');
      if (num) num.textContent = String(cur + 1).padStart(2, '0');
      dots[cur].classList.add('is-active');
      dots[cur].setAttribute('aria-current', 'true');
      link.href = sl.dataset.href;
      cat.textContent = sl.dataset.cat;
      title.textContent = sl.dataset.title;
      cap.classList.remove('is-changing');
      void cap.offsetWidth;
      cap.classList.add('is-changing');
    };
    const setPaused = (v) => {
      slidesBox.classList.toggle('is-paused', v);
      slidesBox.classList.toggle('is-playing', !v);
      pauseBtn.setAttribute('aria-label', v ? 'Продовжити показ слайдів' : 'Зупинити показ слайдів');
    };
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    pauseBtn.addEventListener('click', () => setPaused(!slidesBox.classList.contains('is-paused')));
    slidesBox.addEventListener('animationend', (e) => { if (e.animationName === 'dotFill') go(cur + 1); });
    // hold while the pointer or focus is on the caption (the slide is being read)
    cap.addEventListener('mouseenter', () => slidesBox.classList.add('is-hold'));
    cap.addEventListener('mouseleave', () => slidesBox.classList.remove('is-hold'));
    cap.addEventListener('focusin', () => slidesBox.classList.add('is-hold'));
    cap.addEventListener('focusout', () => slidesBox.classList.remove('is-hold'));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => slidesBox.classList.toggle('is-offscreen', !en.isIntersecting)).observe(slidesBox);
    }
    // warm up the next images once the page has settled
    window.addEventListener('load', () => setTimeout(() => slides.concat(wslides).forEach((sl) => { const im = sl.querySelector('img'); if (im) im.loading = 'eager'; }), 1200));
    slidesBox.setAttribute('data-ready', '');
    setPaused(reduceMotion);
  }

  /* ── horizontal rail prev/next ──────────────────────────────────────── */
  $$('[data-rail]').forEach((rail) => {
    const ctrl = rail.id ? document.querySelector('[data-rail-nav] [aria-controls="' + rail.id + '"]') : null;
    const nav = ctrl ? ctrl.closest('[data-rail-nav]') : null;
    if (!nav) return;
    const prev = nav.querySelector('[data-rail-prev]');
    const next = nav.querySelector('[data-rail-next]');
    const bar = $('[data-rail-bar]');
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth - 2;
      nav.hidden = max <= 0;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max;
      if (bar) bar.parentElement.style.setProperty('--p', Math.min(1, (rail.scrollLeft + rail.clientWidth) / rail.scrollWidth).toFixed(3));
    };
    // drag to scroll with a mouse (touch scrolls natively)
    let down = false; let moved = false; let x0 = 0; let l0 = 0;
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; x0 = e.clientX; l0 = rail.scrollLeft; });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; rail.classList.add('is-dragging'); }
      if (moved) rail.scrollLeft = l0 - dx;
    });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; rail.classList.remove('is-dragging'); });
    rail.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    rail.addEventListener('dragstart', (e) => e.preventDefault());
    const step = (dir) => {
      const card = rail.querySelector('li');
      const w = card ? card.getBoundingClientRect().width + 16 : rail.clientWidth * 0.8;
      const n = Math.max(1, Math.floor((rail.clientWidth * 0.85) / w));
      rail.scrollBy({ left: dir * n * w, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();

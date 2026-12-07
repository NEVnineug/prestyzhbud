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
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 12);
    if (mbar) mbar.classList.toggle('is-visible', y > 480);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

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

  /* ── reveal on scroll ───────────────────────────────────────────────── */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
        const i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = `${Math.min(i, 6) * 60}ms`;
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ── horizontal rail prev/next ──────────────────────────────────────── */
  $$('[data-rail]').forEach((rail) => {
    const ctrl = rail.id ? document.querySelector('[data-rail-nav] [aria-controls="' + rail.id + '"]') : null;
    const nav = ctrl ? ctrl.closest('[data-rail-nav]') : null;
    if (!nav) return;
    const prev = nav.querySelector('[data-rail-prev]');
    const next = nav.querySelector('[data-rail-next]');
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth - 2;
      nav.hidden = max <= 0;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max;
    };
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

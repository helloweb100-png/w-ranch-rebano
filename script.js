/* =========================================================
   W Ranch Rebaño · «Genética con raíz»
   Todo el JS propio. anime.js 3.2.2 (CDN) solo para la entrada del hero.
   Regla de oro: si algo falla, el contenido queda visible.
   ========================================================= */

// Número de WhatsApp del negocio (único lugar donde vive). Vacío = se ocultan botón flotante y envío.
const WHATSAPP_NUMBER = '524771326214';

(function () {
  'use strict';

  const d = document;
  const root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const ANIM_TL = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));

  if (!reduce) root.classList.add('fx');

  const guard = (name, fn) => { try { fn(); } catch (e) { console.error('[W Ranch] ' + name, e); } };
  const failsafe = () => { root.classList.add('reveal-failsafe'); root.classList.remove('fx'); };

  /* ---------- WhatsApp ---------- */
  const waUrl = (msg) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);

  guard('whatsapp', () => {
    const fab = $('#wafab');
    if (!WHATSAPP_NUMBER) {
      root.classList.add('no-wa');
      if (fab) fab.hidden = true;
      return;
    }
    $$('[data-wa]').forEach((a) => {
      a.href = waUrl(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (fab) {
      fab.hidden = false;
      const link = $('#waLink');
      link.href = waUrl('Hola, quiero información de W Ranch Rebaño.');
      link.target = '_blank';
      const bubble = $('#waBubble');
      setTimeout(() => bubble && bubble.classList.add('show'), 6000);
      setTimeout(() => bubble && bubble.classList.remove('show'), 11000);
    }
  });

  /* ---------- Hero: entrada con anime.js (con respaldo CSS) ---------- */
  let heroStarted = false;
  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    const hero = $('#inicio');
    if (!hero) return;
    const clip = $('.arch__clip');
    const finish = () => {
      hero.classList.add('is-in');
      if (clip) clip.style.clipPath = 'none';
    };
    if (reduce || !window.anime) { hero.classList.add('is-in'); return; }
    try {
      hero.classList.add('hero--anime');
      const tl = window.anime.timeline({ easing: 'easeOutExpo' });
      tl.add({ targets: '.hero__title .w > span', translateY: ['112%', '0%'], duration: 1100, delay: window.anime.stagger(70) }, 0)
        .add({ targets: '.hero__fade', opacity: [0, 1], translateY: [22, 0], duration: 900, delay: window.anime.stagger(120) }, 500)
        .add({ targets: '.arch__clip', clipPath: ['inset(100% 0% 0% 0% round 999px 999px 28px 28px)', 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)'], duration: 1300, easing: 'easeInOutExpo' }, 200)
        .add({ targets: '.arch__ring', opacity: [0, 1], duration: 900, easing: 'linear' }, 1000)
        .add({ targets: '[data-hchip]', opacity: [0, 1], scale: [0.55, 1], duration: 1200, delay: window.anime.stagger(150), easing: 'easeOutElastic(1, .6)' }, 1000);
      if (tl.finished && tl.finished.then) tl.finished.then(finish);
      setTimeout(finish, 4200);
    } catch (e) {
      finish();
    }
  }

  /* ---------- Cargador ---------- */
  guard('loader', () => {
    const loader = $('#loader');
    const pct = $('#loadPct');
    let done = false;
    const release = () => {
      if (done) return;
      done = true;
      root.classList.remove('loading');
      root.classList.add('ready');
      d.body.classList.add('ready');
      startHero();
    };
    if (!loader || reduce) {
      if (loader) loader.remove();
      release();
      return;
    }
    const t0 = performance.now();
    const count = (now) => {
      const p = clamp((now - t0) / 1500);
      if (pct) pct.textContent = String(Math.round(p * 100));
      if (p < 1) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
    setTimeout(() => { loader.classList.add('is-open'); release(); }, 1600);
    setTimeout(() => { loader.style.display = 'none'; }, 2400);
    setTimeout(release, 2500);
  });

  /* ---------- Menú móvil ---------- */
  guard('menu', () => {
    const burger = $('#burger');
    const menu = $('#menu');
    if (!burger || !menu) return;
    const set = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      root.classList.toggle('menu-open', open);
    };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 900) set(false); });
  });

  /* ---------- Spotlight, botones magnéticos y brillo de tarjetas ---------- */
  guard('pointer-fx', () => {
    if (!finePointer || reduce) return;
    const spot = $('#spot');
    let sx = 0, sy = 0, pend = false;
    window.addEventListener('pointermove', (e) => {
      sx = e.clientX; sy = e.clientY;
      if (!pend && spot) {
        pend = true;
        requestAnimationFrame(() => {
          pend = false;
          spot.style.setProperty('--sx', sx + 'px');
          spot.style.setProperty('--sy', sy + 'px');
        });
      }
    }, { passive: true });
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - (r.left + r.width / 2)) / r.width) * 14;
        const y = ((e.clientY - (r.top + r.height / 2)) / r.height) * 14;
        el.style.translate = clamp(x, -6, 6) + 'px ' + clamp(y, -6, 6) + 'px';
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
    $$('[data-spot]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  });

  /* ---------- Revelado por scroll (IO + respaldo por geometría) ---------- */
  const revealTargets = [];
  guard('reveal-setup', () => {
    $$('[data-words]').forEach((el) => {
      const txt = el.textContent.trim();
      el.setAttribute('aria-label', txt);
      el.innerHTML = txt.split(/\s+/).map((w, i) => '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>').join(' ');
    });
    $$('[data-reveal], [data-words]').forEach((el) => revealTargets.push(el));
  });
  const reveal = (el) => el.classList.add('is-in');
  function revealVisible() {
    const vh = window.innerHeight;
    for (let i = 0; i < revealTargets.length; i++) {
      const el = revealTargets[i];
      if (el.classList.contains('is-in')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) reveal(el);
    }
  }
  guard('reveal-io', () => {
    if (!('IntersectionObserver' in window)) { revealTargets.forEach(reveal); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach((el) => io.observe(el));
  });
  setTimeout(revealVisible, 2000);
  window.addEventListener('load', () => setTimeout(revealVisible, 300));

  /* ---------- Hero: campo de flujo (canvas) y parallax del arco ---------- */
  let flowResize = () => {};
  guard('flow', () => {
    const cv = $('#flow');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const hero = $('#inicio');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, t = 0, vis = true, raf = 0, parts = [];
    const mouse = { x: -9999, y: -9999 };

    function spawn(p) {
      p.x = Math.random() * w; p.y = Math.random() * h;
      p.px = p.x; p.py = p.y; p.l = 0; p.max = 180 + Math.random() * 320;
    }
    function init() {
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#F5EEE3'; ctx.fillRect(0, 0, w, h);
      const n = window.innerWidth < 700 ? 70 : 150;
      parts = [];
      for (let i = 0; i < n; i++) { const p = {}; spawn(p); parts.push(p); }
    }
    function step(fade) {
      if (fade) { ctx.fillStyle = 'rgba(245,238,227,.05)'; ctx.fillRect(0, 0, w, h); }
      ctx.strokeStyle = 'rgba(184,90,34,.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const a = (Math.sin(p.x * 0.0035 + t * 0.0004) + Math.cos(p.y * 0.004 - t * 0.0003)) * Math.PI;
        let vx = Math.cos(a) * 1.1, vy = Math.sin(a) * 1.1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { const dd = Math.sqrt(d2) || 1; const f = ((120 - dd) / 120) * 3; vx += (dx / dd) * f; vy += (dy / dd) * f; }
        p.px = p.x; p.py = p.y; p.x += vx; p.y += vy; p.l++;
        ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y);
        if (p.x < 0 || p.x > w || p.y < 0 || p.y > h || p.l > p.max) spawn(p);
      }
      ctx.stroke();
      t += 16;
    }
    function loop() { if (!vis) { raf = 0; return; } step(true); raf = requestAnimationFrame(loop); }
    function start() { if (!raf && vis && !reduce) raf = requestAnimationFrame(loop); }
    init();
    if (reduce) { for (let i = 0; i < 400; i++) step(true); }
    else start();
    flowResize = () => { init(); if (reduce) for (let i = 0; i < 400; i++) step(true); };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) start(); }).observe(hero);
    }
    if (finePointer && !reduce) {
      const arch = $('#arch');
      hero.addEventListener('pointermove', (e) => {
        const r = cv.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        if (arch) {
          arch.style.setProperty('--px', (((e.clientX / window.innerWidth) - 0.5) * 24).toFixed(1));
          arch.style.setProperty('--py', (((e.clientY / window.innerHeight) - 0.5) * 24).toFixed(1));
        }
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { mouse.x = -9999; mouse.y = -9999; });
    }
  });

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  const mWords = [];
  guard('manifest-split', () => {
    const el = $('#manifestText');
    if (!el) return;
    const wrap = (node, inEm) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(d.createTextNode(tok)); return; }
            const s = d.createElement('span');
            s.className = 'mw' + (inEm ? ' hl' : '');
            s.textContent = tok;
            mWords.push(s);
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          wrap(n, inEm || n.tagName === 'EM');
        }
      });
    };
    wrap(el, false);
  });

  /* ---------- Servicios: scroll horizontal fijo / carrusel ---------- */
  const svc = $('#servicios');
  const svcTrack = $('#svcTrack');
  const svcViewport = $('#svcViewport');
  const svcCount = $('#svcCount');
  const svcBar = $('#svcBar');
  const hs = { on: false, dist: 0 };
  function setupHScroll() {
    if (!svc || !svcTrack) return;
    const on = root.classList.contains('fx') && window.innerWidth >= 900;
    if (!on) { svc.style.height = ''; svcTrack.style.transform = ''; hs.on = false; return; }
    svcTrack.style.transform = 'translate3d(0,0,0)';
    hs.on = true;
    hs.dist = Math.max(0, svcTrack.scrollWidth - window.innerWidth);
    svc.style.height = (hs.dist + window.innerHeight) + 'px';
  }
  guard('svc-dots', () => {
    const dots = $('#svcDots');
    if (!dots || !svcTrack || !svcViewport) return;
    const cards = $$('.scard', svcTrack);
    dots.innerHTML = cards.map(() => '<i></i>').join('');
    const items = $$('i', dots);
    const upd = () => {
      if (hs.on) return;
      const first = cards[0];
      const step = first.offsetWidth + 14;
      const idx = clamp(Math.round(svcViewport.scrollLeft / step), 0, cards.length - 1);
      items.forEach((it, i) => it.classList.toggle('on', i === idx));
    };
    svcViewport.addEventListener('scroll', upd, { passive: true });
    upd();
  });

  /* ---------- Genética: doble hélice 3D (canvas 2D) ---------- */
  let helixStep = 0;
  let helixResize = () => {};
  guard('helix', () => {
    const cv = $('#helix');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const N = 26;
    let w = 0, h = 0, t = 0, vis = false, raf = 0, last = performance.now(), lastY = window.scrollY, vel = 0;

    function size() {
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const R = 0.28 * Math.min(w, h);
      const cx = w / 2, top = h * 0.07, gap = (h * 0.86) / (N - 1);
      const sy = window.scrollY;
      const dots = [];
      const prev = [null, null];
      for (let i = 0; i < N; i++) {
        const a = t * 0.6 + i * 0.42 + sy * 0.0015;
        const c = Math.cos(a), s = Math.sin(a);
        const y = top + i * gap;
        const p1 = { x: cx + c * R, y, z: s };
        const p2 = { x: cx - c * R, y, z: -s };
        const grp = Math.floor(i / (N / 3));
        const hot = helixStep === grp + 1;
        // peldaño
        ctx.save();
        ctx.lineWidth = hot ? 2.2 : 1;
        ctx.strokeStyle = hot ? 'rgba(217,162,91,.95)' : 'rgba(245,238,227,' + (0.12 + 0.12 * Math.abs(s)).toFixed(3) + ')';
        if (hot) { ctx.shadowColor = '#D9A25B'; ctx.shadowBlur = 14; }
        ctx.beginPath(); ctx.moveTo(p1.x, y); ctx.lineTo(p2.x, y); ctx.stroke();
        ctx.restore();
        // hebras
        [p1, p2].forEach((p, k) => {
          if (prev[k]) {
            const al = 0.25 + 0.4 * ((p.z + 1) / 2);
            ctx.strokeStyle = k === 0 ? 'rgba(224,138,75,' + al.toFixed(3) + ')' : 'rgba(245,238,227,' + al.toFixed(3) + ')';
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(prev[k].x, prev[k].y); ctx.lineTo(p.x, p.y); ctx.stroke();
          }
          prev[k] = p;
          dots.push({ p, k });
        });
      }
      dots.sort((a, b) => a.p.z - b.p.z);
      dots.forEach(({ p, k }) => {
        const dep = (p.z + 1) / 2;
        ctx.globalAlpha = 0.35 + 0.65 * dep;
        ctx.fillStyle = k === 0 ? '#E08A4B' : '#F5EEE3';
        ctx.beginPath(); ctx.arc(p.x, p.y, 3 + dep * 4.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    function loop(now) {
      if (!vis) { raf = 0; return; }
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const dy = Math.abs(window.scrollY - lastY); lastY = window.scrollY;
      vel = vel * 0.9 + dy * 0.1;
      t += dt * (1 + Math.min(vel * 0.05, 3));
      draw();
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && vis && !reduce) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    size(); draw();
    helixResize = () => { size(); draw(); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) start(); }).observe(cv);
    } else { vis = true; start(); }
  });

  /* ---------- Galería: cintas infinitas y lightbox ---------- */
  const lbItems = [];
  guard('gallery', () => {
    const rows = $$('.gal__row');
    $$('.gal__row .gcard').forEach((b, i) => {
      b.setAttribute('data-i', String(i));
      lbItems.push({ full: b.getAttribute('data-full'), cap: b.getAttribute('data-cap') });
    });
    if (reduce) return;
    rows.forEach((row) => {
      const track = $('.gal__track', row);
      if (!track) return;
      Array.from(track.children).forEach((c) => {
        const cl = c.cloneNode(true);
        cl.setAttribute('aria-hidden', 'true');
        cl.setAttribute('tabindex', '-1');
        track.appendChild(cl);
      });
      track.classList.add('is-loop');
    });
  });

  guard('lightbox', () => {
    const lb = $('#lightbox');
    const inner = $('#lbInner');
    const img = $('#lbImg');
    const cap = $('#lbCap');
    if (!lb || !inner || !img || !lbItems.length) return;
    const n = lbItems.length;
    let idx = 0;
    const show = (i) => {
      idx = (i + n) % n;
      img.src = lbItems[idx].full;
      img.alt = lbItems[idx].cap;
      cap.textContent = (idx + 1) + ' / ' + n + ' · ' + lbItems[idx].cap;
    };
    const open = (i, x, y) => {
      show(i);
      inner.style.setProperty('--x', x + 'px');
      inner.style.setProperty('--y', y + 'px');
      inner.classList.remove('is-open');
      if (typeof lb.showModal === 'function') { if (!lb.open) lb.showModal(); } else { lb.setAttribute('open', ''); }
      requestAnimationFrame(() => requestAnimationFrame(() => inner.classList.add('is-open')));
    };
    const close = () => { if (typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open'); };
    lb.addEventListener('close', () => inner.classList.remove('is-open'));
    $('.gal__rows').addEventListener('click', (e) => {
      const b = e.target.closest('.gcard');
      if (!b) return;
      let x = e.clientX, y = e.clientY;
      if (!e.detail) { const r = b.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
      open(parseInt(b.getAttribute('data-i'), 10) || 0, x, y);
    });
    $('#lbPrev').addEventListener('click', () => show(idx - 1));
    $('#lbNext').addEventListener('click', () => show(idx + 1));
    $('#lbClose').addEventListener('click', close);
    inner.addEventListener('click', (e) => { if (e.target === inner) close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    let sx = 0;
    inner.addEventListener('touchstart', (e) => { sx = e.changedTouches[0].clientX; }, { passive: true });
    inner.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  });

  /* ---------- Proceso: línea SVG que se dibuja ---------- */
  const proc = { list: $('#procList'), svg: $('#procSvg'), prog: null, len: 0 };
  function buildProc() {
    const { list, svg } = proc;
    if (!list || !svg) return;
    const h = list.offsetHeight;
    if (h < 80) return;
    const NS = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 40 ' + h);
    svg.setAttribute('height', String(h));
    let dd = 'M20 20';
    let y = 20, dir = 1;
    while (y < h - 20) {
      const ny = Math.min(y + 150, h - 20);
      dd += ' C' + (20 + dir * 7) + ' ' + (y + (ny - y) / 3) + ', ' + (20 - dir * 7) + ' ' + (y + (2 * (ny - y)) / 3) + ', 20 ' + ny;
      y = ny; dir *= -1;
    }
    const base = d.createElementNS(NS, 'path');
    base.setAttribute('d', dd); base.setAttribute('stroke', 'rgba(91,38,21,.15)');
    const pr = d.createElementNS(NS, 'path');
    pr.setAttribute('d', dd); pr.setAttribute('stroke', '#B0541E');
    svg.appendChild(base); svg.appendChild(pr);
    proc.prog = pr;
    proc.len = pr.getTotalLength();
    pr.style.strokeDasharray = String(proc.len);
    pr.style.strokeDashoffset = String(proc.len);
    list.classList.add('has-svg');
  }

  /* ---------- Marca: inclinación 3D ---------- */
  guard('tilt', () => {
    const vis = $('.brand__visual');
    const card = $('.tilt__card');
    if (!vis || !card || !finePointer || reduce) return;
    vis.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width), y = clamp((e.clientY - r.top) / r.height);
      card.style.setProperty('--rx', ((0.5 - y) * 16).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((x - 0.5) * 16).toFixed(2) + 'deg');
      card.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
    });
    vis.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- Preguntas: acordeón ---------- */
  guard('faq', () => {
    const items = $$('.acc__item');
    items.forEach((it) => {
      const btn = $('.acc__btn', it);
      btn.addEventListener('click', () => {
        const open = !it.classList.contains('is-open');
        items.forEach((o) => {
          const on = o === it ? open : false;
          o.classList.toggle('is-open', on);
          $('.acc__btn', o).setAttribute('aria-expanded', String(on));
        });
      });
    });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  guard('form', () => {
    const form = $('#form');
    if (!form) return;
    const input = $('#f-nombre');
    const err = $('#err-nombre');
    const btn = $('#formBtn');
    const note = $('#formNote');
    const field = input.closest('.field');
    const validate = () => {
      const ok = input.value.trim().length > 1;
      field.classList.toggle('is-bad', !ok);
      err.textContent = ok ? '' : 'Escribe tu nombre para poder atenderte.';
      return ok;
    };
    input.addEventListener('blur', () => { if (input.value) validate(); });
    input.addEventListener('input', () => { if (field.classList.contains('is-bad')) validate(); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) { input.focus(); return; }
      if (!WHATSAPP_NUMBER) return;
      const nombre = input.value.trim();
      const interes = form.interes.value;
      const raza = (form.querySelector('input[name="raza"]:checked') || {}).value || 'Aún no lo sé';
      const extra = form.mensaje.value.trim();
      const msg = 'Hola, soy ' + nombre + '. Me interesa: ' + interes + '. Raza: ' + raza + '. ' + (extra ? extra + ' ' : '') + 'Los contacto desde su página web.';
      btn.classList.add('is-loading');
      note.textContent = 'Abriendo WhatsApp…';
      const a = d.createElement('a');
      a.href = waUrl(msg); a.target = '_blank'; a.rel = 'noopener';
      d.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => {
        btn.classList.remove('is-loading');
        note.textContent = 'Si WhatsApp no se abrió, toca de nuevo el botón.';
      }, 1500);
    });
  });

  /* =========================================================
     Bucle de scroll único (rAF)
     ========================================================= */
  const header = $('#header');
  const progress = $('#progress');
  const openSec = $('#orgullo');
  const manifest = $('#rancho');
  const pills = $('#pills');
  const cards = $$('[data-card]');
  const pars = $$('img[data-par]');
  const gsteps = $$('.gstep');
  const psteps = $$('.pstep');
  let lastY = window.scrollY;
  let ticking = false;

  const prog = (el) => {
    const r = el.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    return span <= 0 ? 1 : clamp(-r.top / span);
  };

  function update() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const fx = root.classList.contains('fx');

    // Barra de progreso (si no hay animation-timeline)
    if (progress && !ANIM_TL) {
      const max = d.documentElement.scrollHeight - vh;
      progress.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0).toFixed(4) + ')';
    }

    // Header
    if (header) {
      header.classList.toggle('is-solid', y > 40);
      if (!root.classList.contains('menu-open')) {
        if (y > lastY + 4 && y > 320) header.classList.add('is-hidden');
        else if (y < lastY - 4 || y < 120) header.classList.remove('is-hidden');
      }
    }
    lastY = y;

    // Manifiesto
    if (fx && manifest && mWords.length) {
      const p = prog(manifest);
      manifest.style.setProperty('--p', p.toFixed(4));
      const N = mWords.length;
      for (let k = 0; k < N; k++) {
        const v = clamp((p / 0.9) * N - k);
        const w = mWords[k];
        w.style.opacity = (0.14 + 0.86 * v).toFixed(3);
        if (w.classList.contains('hl')) w.classList.toggle('on', v > 0.9);
      }
      if (pills) pills.classList.toggle('on', p > 0.85);
    }

    // Imagen que se abre
    if (fx && openSec) {
      const p = prog(openSec);
      openSec.style.setProperty('--o', clamp(p / 0.55).toFixed(4));
      openSec.style.setProperty('--tx', clamp((p - 0.55) / 0.45).toFixed(4));
    }

    // Tarjetas apiladas (escritorio)
    const stackOn = fx && window.innerWidth >= 900;
    cards.forEach((c, i) => {
      let q = 0;
      if (stackOn && cards[i + 1]) {
        const dist = cards[i + 1].getBoundingClientRect().top - vh * 0.12;
        q = clamp(1 - dist / c.offsetHeight);
      }
      c.style.setProperty('--q', q.toFixed(3));
    });

    // Parallax interno de fotos
    if (fx) {
      pars.forEach((im) => {
        const r = im.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const rel = clamp(((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
        im.style.setProperty('--py', (rel * -30).toFixed(1));
      });
    }

    // Servicios: scroll horizontal fijo
    if (hs.on && svc) {
      const p = prog(svc);
      svcTrack.style.transform = 'translate3d(' + (-p * hs.dist).toFixed(1) + 'px,0,0)';
      if (svcCount) svcCount.textContent = '0' + (clamp(Math.round(p * 5), 0, 5) + 1) + ' / 06';
      if (svcBar) svcBar.style.setProperty('--sp', p.toFixed(4));
    }

    // Genética: pasos
    if (gsteps.length) {
      let active = 0;
      gsteps.forEach((s, i) => {
        const on = s.getBoundingClientRect().top < vh * 0.6;
        s.classList.toggle('is-on', on);
        if (on) active = i + 1;
      });
      helixStep = active;
    }

    // Proceso: línea y burbujas
    if (proc.list && proc.prog) {
      const r = proc.list.getBoundingClientRect();
      const reach = vh * 0.6 - r.top;
      const p = clamp(reach / r.height);
      proc.prog.style.strokeDashoffset = String((proc.len * (1 - p)).toFixed(1));
      psteps.forEach((s) => {
        const sy = s.getBoundingClientRect().top - r.top + 20;
        s.classList.toggle('is-on', sy <= reach);
      });
    } else if (psteps.length) {
      psteps.forEach((s) => s.classList.toggle('is-on', s.getBoundingClientRect().top < vh * 0.6));
    }

    revealVisible();
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      try { update(); } catch (e) { console.error('[W Ranch] scroll', e); failsafe(); }
    });
  }

  let rz = 0;
  function relayout() {
    guard('relayout', () => {
      setupHScroll();
      buildProc();
      flowResize();
      helixResize();
      onScroll();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { onScroll(); clearTimeout(rz); rz = setTimeout(relayout, 150); });
  window.addEventListener('load', relayout);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(relayout);

  setupHScroll();
  buildProc();
  onScroll();
  setTimeout(relayout, 600);
})();

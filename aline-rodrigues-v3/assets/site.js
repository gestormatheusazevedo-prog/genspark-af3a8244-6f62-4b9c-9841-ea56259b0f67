/* Aline Rodrigues v3 · movimento
   - o fio dourado: atravessa a página, desenhado ao ritmo do scroll, e passa por baixo dos capítulos (cosido)
   - os dois pontos do monograma caem no lugar
   - títulos sobem linha a linha; fotografias revelam-se de baixo para cima
   - capítulos empilhados (rosto, corpo, sobrancelhas)
   UI: Emil — press .97, ease-out, < 300 ms, interrompível. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = window.gsap && window.ScrollTrigger;

  /* ---------- navegação */
  const nav = $('[data-nav]'), menu = $('[data-menu]');
  const menuBtns = $$('[data-menu-btn], [data-burger]');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menuBtns.forEach(b => b.setAttribute('aria-expanded', open));
    nav.classList.toggle('is-scrolled', open || scrollY > 40);
  };
  menuBtns.forEach(b => b.addEventListener('click', () => setMenu(!menu.classList.contains('is-open'))));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') setMenu(false); });
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  let lastY = 0;
  const fab = $('.fab');
  const onScroll = (y) => {
    const open = menu.classList.contains('is-open');
    nav.classList.toggle('is-scrolled', open || y > 40);
    nav.classList.toggle('is-hidden', !open && y > innerHeight * .9 && y > lastY + 2);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    lastY = y;
    if (fab) fab.classList.toggle('is-on', y > innerHeight * .7 && y < document.body.scrollHeight - innerHeight * 1.6);
  };

  /* ---------- conversa: «Como sente a sua pele?» */
  const msgEl = $('[data-bubble-msg]'), send = $('[data-bubble-send]');
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.setAttribute('aria-pressed', c === chip));
    const text = `Olá, Aline! ${chip.dataset.msg}. Que cuidado me aconselha? Gostava de saber o valor, o local e os horários.`;
    msgEl.textContent = text;
    msgEl.classList.remove('is-swap'); void msgEl.offsetWidth; msgEl.classList.add('is-swap');
    send.href = send.href.split('?')[0] + '?text=' + encodeURIComponent(text);
  }));

  /* ---------- Instagram: arrastar */
  const row = $('[data-drag]');
  if (row) {
    let down = false, sx = 0, sl = 0, moved = 0;
    row.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') return; down = true; moved = 0; sx = ev.clientX; sl = row.scrollLeft; row.classList.add('is-drag'); });
    addEventListener('pointermove', ev => { if (!down) return; moved = Math.abs(ev.clientX - sx); row.scrollLeft = sl - (ev.clientX - sx); });
    addEventListener('pointerup', () => { down = false; row.classList.remove('is-drag'); });
    row.addEventListener('click', ev => { if (moved > 6) ev.preventDefault(); }, true);
  }

  if (!hasGsap || reduce) {
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    drawThreadStatic();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- scroll suave */
  const lenis = new Lenis({ lerp: .1, wheelMultiplier: .95 });
  lenis.on('scroll', ({ scroll }) => { ScrollTrigger.update(); onScroll(scroll); thread.update(scroll); });
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', ev => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    ev.preventDefault(); lenis.scrollTo(t, { offset: id === '#top' ? 0 : -20, duration: 1.4 });
  }));

  const E = 'expo.out';

  /* ---------- entrada do hero */
  const hero = $('.hero');
  if (hero) {
    const tl = gsap.timeline({ defaults: { ease: E } });
    const ph = $('.hero__photo', hero), im = $('.hero__img', hero);
    tl.to(ph, { clipPath: 'inset(0 0 0 0%)', duration: 1.6, ease: 'expo.inOut' }, 0)
      .from(im, { scale: 1.25, duration: 2.2 }, 0)
      .to($$('[data-split] .ln > *', hero), { y: 0, duration: 1.3, stagger: .12 }, .5)
      .to($$('[data-hero]', hero), { opacity: 1, y: 0, duration: 1, stagger: .1 }, .8)
      .from('.nav', { y: -20, opacity: 0, duration: 1 }, .9);
    gsap.to(im, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to($('.hero__text', hero), { y: -80, opacity: .2, ease: 'none', scrollTrigger: { trigger: hero, start: 'center center', end: 'bottom top', scrub: true } });
  }

  /* ---------- títulos linha a linha */
  $$('[data-split]').filter(el => !el.closest('.hero')).forEach(el => {
    gsap.to($$('.ln > *', el), { y: 0, duration: 1.2, ease: E, stagger: .1, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  ScrollTrigger.batch('[data-rise]', {
    start: 'top 90%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: E, stagger: .08, overwrite: true }),
  });

  /* ---------- fotografias: revelar e respirar */
  $$('[data-reveal]').forEach(el => {
    const im = $('img', el);
    gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    gsap.fromTo(im, { scale: 1.3 }, { scale: 1, duration: 2, ease: E, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  $$('.step__img img, .svc__img img, .about__photo img').forEach(im => {
    gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- dois pontos: o traço desenha-se, os pontos caem */
  const dots = $('[data-dots]');
  if (dots) {
    const ink = $('.mono__ink', dots), dA = $('.mono__dot--a', dots), dM = $('.mono__dot--m', dots);
    gsap.set(ink, { clipPath: 'inset(0 100% 0 0)' });
    gsap.set([dA, dM], { y: -140, opacity: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: dots, start: 'top 75%', end: 'center 45%', scrub: .8 } });
    tl.to(ink, { clipPath: 'inset(0 0% 0 0)', ease: 'none', duration: 1 })
      .to(dA, { y: 0, opacity: 1, ease: 'bounce.out', duration: .5 }, .55)
      .to(dM, { y: 0, opacity: 1, ease: 'bounce.out', duration: .5 }, .75);
  }
  const closeMono = $('.mono--close');
  if (closeMono) {
    gsap.from($$('.mono__dot', closeMono), { y: -60, opacity: 0, ease: 'bounce.out', duration: 1.1, stagger: .18, scrollTrigger: { trigger: closeMono, start: 'top 85%', once: true } });
  }

  /* ---------- capítulos empilhados */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const chs = $$('.ch');
    chs.forEach((ch, i) => {
      const next = chs[i + 1];
      gsap.fromTo($('.ch__photo img', ch), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'top top', scrub: true } });
      if (!next) return;
      gsap.to(ch, { scale: .92, filter: 'brightness(.55)', borderRadius: 18, ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
    });
  });
  mm.add('(max-width: 900px)', () => {
    $$('.ch__photo').forEach(p => gsap.fromTo(p, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: p, start: 'top 85%', once: true } }));
  });

  /* ---------- o fio */
  const thread = makeThread();
  ScrollTrigger.addEventListener('refresh', () => { thread.build(); thread.update(lenis.scroll); });
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  thread.build();
  gsap.ticker.add(() => thread.tick());

  function points() {
    const main = $('main'); if (!main) return [];
    const top = main.getBoundingClientRect().top + scrollY;
    return $$('[data-thread], [data-thread-dot]').map(el => {
      let x, y;
      if (el.dataset.thread) {
        const [px, py] = el.dataset.thread.split(',').map(Number);
        const box = el.parentElement.getBoundingClientRect();
        // no telemóvel o fio corre pela margem esquerda, como uma costura
        x = innerWidth <= 900 ? 11 : box.left + box.width * px / 100; y = box.top + scrollY + box.height * py / 100 - top;
      } else {
        const b = el.getBoundingClientRect();
        x = b.left + b.width / 2; y = b.top + scrollY + b.height / 2 - top;
      }
      return { x, y };
    });
  }
  function pathFrom(pts) {
    if (pts.length < 2) return '';
    let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dy = b.y - a.y, dx = b.x - a.x;
      if (Math.abs(dy) < 60) {         // atravessa na horizontal: um fio ligeiramente caído
        const sag = Math.min(40, Math.abs(dx) * .08);
        d += ` C${(a.x + dx * .35).toFixed(1)},${(a.y + sag).toFixed(1)} ${(b.x - dx * .35).toFixed(1)},${(b.y + sag).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
      } else {
        d += ` C${a.x.toFixed(1)},${(a.y + dy * .55).toFixed(1)} ${b.x.toFixed(1)},${(b.y - dy * .55).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
      }
    }
    return d;
  }
  function makeThread() {
    const svg = $('[data-thread-svg]');
    if (!svg) return { build() {}, update() {}, tick() {} };
    const path = $('path', svg), dot = $('circle', svg);
    let len = 0, samples = [], target = 0, cur = 0, mainTop = 0;
    return {
      build() {
        const pts = points();
        const h = Math.max(...pts.map(p => p.y), 0) + 20;
        svg.setAttribute('height', h); svg.style.height = h + 'px';
        svg.setAttribute('viewBox', `0 0 ${document.documentElement.clientWidth} ${h}`);
        svg.setAttribute('width', document.documentElement.clientWidth);
        path.setAttribute('d', pathFrom(pts));
        len = path.getTotalLength();
        path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
        samples = []; let maxY = -Infinity;
        for (let l = 0; l <= len; l += 12) { maxY = Math.max(maxY, path.getPointAtLength(l).y); samples.push([l, maxY]); }
        mainTop = $('main').getBoundingClientRect().top + scrollY;
        cur = Math.min(cur, len);
      },
      update(scroll) {
        const yT = scroll + innerHeight * .62 - mainTop;
        let lo = 0, hi = samples.length - 1;
        while (lo < hi) { const m = (lo + hi) >> 1; if (samples[m][1] < yT) lo = m + 1; else hi = m; }
        target = samples.length ? samples[lo][0] : 0;
      },
      tick() {
        if (!len) return;
        cur += (target - cur) * .12;
        path.style.strokeDashoffset = len - cur;
        const p = path.getPointAtLength(Math.max(0, cur));
        dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
        dot.style.opacity = cur > 4 && cur < len - 4 ? 1 : 0;
      },
    };
  }
  function drawThreadStatic() {
    const svg = $('[data-thread-svg]'); if (!svg) return;
    const draw = () => {
      const pts = points(); const h = Math.max(...pts.map(p => p.y), 0) + 20;
      svg.style.height = h + 'px'; svg.setAttribute('viewBox', `0 0 ${document.documentElement.clientWidth} ${h}`);
      $('path', svg).setAttribute('d', pathFrom(pts)); $('circle', svg).style.display = 'none';
    };
    addEventListener('load', draw); addEventListener('resize', draw); draw();
  }
})();

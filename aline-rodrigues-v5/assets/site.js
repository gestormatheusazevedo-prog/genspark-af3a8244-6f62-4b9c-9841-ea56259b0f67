/* Aline Rodrigues v5 · movimento + a conversa ao vivo */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap && window.ScrollTrigger && !reduce;
  const mobile = matchMedia('(max-width: 960px), (pointer: coarse)').matches;
  if (!G) document.documentElement.classList.add('no-anim');

  /* ---------------- texto: palavras separadas, sublinhado à pena no itálico */
  const words = (root, cls) => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(t));
          else { const w = document.createElement('span'); w.className = cls; w.textContent = t; f.appendChild(w); }
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && !c.classList.contains('beads')) walk(c);
    });
    walk(root);
  };
  const SW = '<svg class="sw" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 8.5C38 3.5 92 2.2 140 4.6c22 1.1 40 3 57 5.6"/></svg>';
  if (G) {
    $$('.t .ln > *').forEach(el => words(el, 'w'));
    $$('.t em').forEach(em => em.insertAdjacentHTML('beforeend', SW));
    $$('[data-read]').forEach(el => words(el, 'rw'));
  }

  /* ---------------- navegação, botão fixo, padrão vivo */
  const nav = $('[data-nav]'), fab = $('[data-fab]'), pat = $('#pat');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    if (fab) fab.classList.toggle('on', y > innerHeight * .8 && y < document.body.scrollHeight - innerHeight * 1.8);
    if (pat && !reduce && !mobile) pat.setAttribute('patternTransform', `translate(0 ${(-y * .06).toFixed(1)})`);
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (fab) new IntersectionObserver(es => es.forEach(x => fab.classList.toggle('off', x.isIntersecting)), { rootMargin: '-15% 0px -15% 0px' }).observe($('.phone'));

  /* ---------------- cuidados: separadores por área, foto que muda, pré-visualização ao passar */
  const care = $('#cuidados'), tabs = $$('[data-tab]', care), bar = $('.tabs__bar', care);
  const moveBar = t => { bar.style.width = t.offsetWidth + 'px'; bar.style.transform = `translateX(${t.offsetLeft}px)`; };
  const setArea = (t, anim = true) => {
    const k = t.dataset.tab;
    tabs.forEach(x => x.setAttribute('aria-selected', x === t));
    $$('.svcs', care).forEach(l => { const on = l.id === 'list-' + k; l.hidden = !on;
      if (on && anim && !reduce) { $$('li', l).forEach((li, i) => li.style.setProperty('--i', i)); l.classList.remove('in'); void l.offsetWidth; l.classList.add('in'); } });
    $$('[data-area-img]', care).forEach(i => i.classList.toggle('on', i.dataset.areaImg === k));
    $('[data-area-k]', care).textContent = t.dataset.k; $('[data-area-t]', care).innerHTML = t.dataset.t;
    moveBar(t);
  };
  tabs.forEach(t => t.addEventListener('click', () => setArea(t)));
  $('[role=tablist]', care).addEventListener('keydown', ev => {
    const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'), d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (d) { const t = tabs[(i + d + tabs.length) % tabs.length]; t.focus(); setArea(t); }
  });
  setArea(tabs[0], false); addEventListener('load', () => moveBar($('[aria-selected=true]', care)));
  addEventListener('resize', () => moveBar($('[aria-selected=true]', care)));
  const peek = $('[data-peek]');
  if (matchMedia('(pointer: fine)').matches && !reduce) {
    let px = 0, py = 0, tx = 0, ty = 0, raf = 0;
    const loop = () => { px += (tx - px) * .18; py += (ty - py) * .18; peek.style.transform = `translate(${px + 70}px, ${py - 93}px) rotate(${(tx - px) * .04}deg)`;
      raf = Math.abs(tx - px) + Math.abs(ty - py) > .3 ? requestAnimationFrame(loop) : 0; };
    $$('.svc', care).forEach(r => {
      r.addEventListener('pointerenter', ev => { if (peek.getAttribute('src') !== r.dataset.img) peek.src = r.dataset.img; if (!peek.classList.contains('on')) { px = tx = ev.clientX; py = ty = ev.clientY; } peek.classList.add('on'); });
      r.addEventListener('pointerleave', () => peek.classList.remove('on'));
    });
    care.addEventListener('pointermove', ev => { tx = ev.clientX; ty = ev.clientY; if (!raf) raf = requestAnimationFrame(loop); });
    addEventListener('scroll', () => peek.classList.remove('on'), { passive: true });
  }

  /* ---------------- a conversa ao vivo: mostra o cuidado e faz a marcação */
  const D = JSON.parse($('#chat-data').textContent);
  const box = $('[data-chat]'), status = $('[data-status]');
  let token = 0, started = false;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const down = () => { box.scrollTop = box.scrollHeight; };
  const add = (html, cls, tag = 'p') => { const el = document.createElement(tag); el.className = 'msg ' + cls; el.innerHTML = html; box.appendChild(el); down(); return el; };
  async function al(html, cls = '', my) {
    const t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>';
    box.appendChild(t); down(); status.textContent = 'a escrever…';
    await wait(Math.min(1100, 300 + html.replace(/<[^>]+>/g, '').length * 9));
    t.remove(); status.textContent = 'esteticista';
    if (my !== token) throw 0;
    const el = add(html, 'msg--al ' + cls, cls.includes('img') ? 'figure' : 'p');
    await wait(180); if (my !== token) throw 0;
    return el;
  }
  const me = txt => add(esc(txt), 'msg--me');
  function choose(opts, my) {
    return new Promise((res, rej) => {
      const row = document.createElement('div'); row.className = 'choices';
      opts.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'choice'; b.textContent = o;
        b.onclick = () => { row.remove(); if (my !== token) return rej(0); me(o); res(i); }; row.appendChild(b); });
      box.appendChild(row); down();
    });
  }
  async function run(sid) {
    const my = ++token; box.innerHTML = ''; started = true;
    try {
      let feel = '';
      if (!sid) {
        await al('Olá! Sou a Aline. Antes de qualquer cuidado, gosto de conversar um bocadinho.', '', my);
        await al('Onde quer cuidar?', '', my);
        const a = D.areas[await choose(D.areas.map(x => x.n), my)];
        await al(esc(a.q), '', my);
        const o = a.opts[await choose(a.opts.map(x => x.t), my)];
        feel = o.m; sid = o.s;
        await al(`Obrigada por me dizer. Para isso, sugiro <em>${esc(D.svc[sid].n)}</em>.`, '', my);
      } else {
        me(`Gostava de saber mais sobre ${D.svc[sid].n.toLowerCase()}.`);
        await al('Com todo o gosto! Conto-lhe como é.', '', my);
      }
      const s = D.svc[sid];
      await al(`<img src="assets/img/${s.p}.jpg" alt=""><figcaption>${esc(s.lead)}</figcaption>`, 'msg--img', my);
      await al('É assim que decorre a sessão:', '', my);
      for (let i = 0; i < s.steps.length; i++)
        await al(`<i>${i + 1}</i><span><b>${esc(s.steps[i][0])}</b>${esc(s.steps[i][1])}</span>`, 'msg--step', my);
      await al(`E depois? ${esc(s.after)}`, '', my);
      await al('Que dia lhe dá jeito?', '', my);
      const days = ['Esta semana', 'Na próxima semana', 'Ainda não sei'];
      const d = await choose(days, my);
      await al('E a melhor altura do dia?', '', my);
      const times = ['De manhã', 'À tarde', 'Ao fim do dia'];
      const t = await choose(times, my);
      const when = d === 2 ? `Ainda não sei o dia, mas prefiro ${times[t].toLowerCase()}` : `Prefiro ${days[d].toLowerCase()}, ${times[t].toLowerCase()}`;
      const text = `Olá, Aline! Gostava de marcar ${s.n.toLowerCase()}.${feel ? ' ' + feel + '.' : ''} ${when}. Pode dizer-me o valor, a duração e o local?`;
      await al('Perfeito. Envie-me esta mensagem e confirmo consigo o valor, a hora e o local. Só reservo depois de combinarmos.', '', my);
      add(esc(text), 'msg--me msg--sum');
      const a = document.createElement('a'); a.className = 'send'; a.target = '_blank'; a.rel = 'noopener';
      a.href = `https://wa.me/${D.wa}?text=${encodeURIComponent(text)}`;
      a.innerHTML = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5c-4.4 0-7.5 3-7.5 6.8 0 1.6.6 3 1.6 4.1L3.5 17l3.9-1.3c.8.3 1.7.4 2.6.4 4.4 0 7.5-3 7.5-6.8S14.4 2.5 10 2.5Z"/></svg>Enviar à Aline no WhatsApp';
      box.appendChild(a); down();
    } catch (_) { /* conversa recomeçada */ }
  }
  $('[data-restart]').addEventListener('click', () => run());
  const toChat = () => (innerWidth > 960 ? $('#conversa') : $('.phone')).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  $$('[data-book]').forEach(b => b.addEventListener('click', () => { toChat(); run(b.dataset.book); }));
  $$('[data-go-chat]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); toChat(); if (!started) run(); }));
  new IntersectionObserver((es, o) => es.forEach(x => { if (x.isIntersecting) { if (!started) run(); o.disconnect(); } }), { threshold: .45 }).observe($('.phone'));

  if (!G) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
  let rt; const refresh = () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 200); };
  document.fonts && document.fonts.ready.then(refresh);
  $$('img[loading="lazy"]').forEach(i => i.complete || i.addEventListener('load', refresh, { once: true }));
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; refresh(); } });
  const E = 'expo.out';

  /* ---------------- hero: o monograma desenha-se, os pontos caem, a Aline aparece */
  const hero = $('.hero');
  const tl = gsap.timeline({ defaults: { ease: E } }), k = mobile ? .55 : 1;
  tl.to('.dm--hero .pen', { strokeDashoffset: 0, duration: 1.15, stagger: .3, ease: 'power2.inOut' }, .1)
    .from('.dm--hero .dm__dot', { y: -160, opacity: 0, duration: 1, stagger: .16, ease: 'bounce.out' }, 1.3)
    .fromTo('.hero__cut', { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.4 }, .3 * k)
    .to('.hero h1 .w', { y: 0, rotate: 0, duration: 1.1, stagger: .07 }, .6 * k)
    .to('.hero h1 .sw path', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 1.4 * k)
    .to('.hero [data-h]', { opacity: 1, y: 0, duration: .9, stagger: .08 }, .9 * k)
    .from('.nav', { opacity: 0, y: -16, duration: .9 }, mobile ? 0 : 1.1);
  gsap.to('.hero__mark', { yPercent: -14, scale: 1.06, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__cut', { y: -60, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  if (matchMedia('(pointer: fine)').matches) {
    const mx = gsap.quickTo('.hero__mark', 'x', { duration: 1.2, ease: 'power3' }), my = gsap.quickTo('.hero__mark', 'y', { duration: 1.2, ease: 'power3' });
    hero.addEventListener('pointermove', ev => { mx((ev.clientX / innerWidth - .5) * -30); my((ev.clientY / innerHeight - .5) * -20); });
  }

  /* ---------------- títulos e entradas */
  $$('[data-split]').forEach(el => gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 86%', once: true } })
    .to($$('.w', el), { y: 0, rotate: 0, duration: 1.1, ease: E, stagger: .07 })
    .to($$('.sw path', el), { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, '-=.55'));

  /* manifesto: as palavras acendem-se à medida que lê */
  $$('[data-read]').forEach(el => gsap.fromTo($$('.rw', el), { opacity: .14 }, { opacity: 1, ease: 'none', stagger: .1,
    scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: .6 } }));

  /* palavras em destaque: o marcador passa quando a frase chega */
  $$('mark').forEach(m => ScrollTrigger.create({ trigger: m, start: 'top 82%', once: true, onEnter: () => setTimeout(() => m.classList.add('on'), 450) }));
  ScrollTrigger.batch('[data-in]', { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: E, stagger: .08, overwrite: true }) });
  gsap.from('.care__media', { clipPath: 'inset(18% 10% 18% 10% round 26px)', duration: 1.4, ease: E, scrollTrigger: { trigger: '.care__media', start: 'top 85%', once: true } });
  gsap.from('.care__list .kick, .tabs, .svcs:not([hidden]) li, .care__help', { y: 24, opacity: 0, duration: 1, ease: E, stagger: .07, scrollTrigger: { trigger: '.care__list', start: 'top 85%', once: true } });

  /* ---------------- dois pontos: o traço desenha-se com o scroll */
  const dots = $('[data-dots]');
  gsap.set('.dm--story .dm__dot', { y: -120, opacity: 0 });
  gsap.timeline({ scrollTrigger: { trigger: dots, start: 'top 85%', end: 'top 30%', scrub: .8 } })
    .to('.dm--story .pen', { strokeDashoffset: 0, stagger: .3, ease: 'none', duration: 1 })
    .to('.dm--story .dm__dot', { y: 0, opacity: 1, ease: 'bounce.out', stagger: .15, duration: .5 }, '>-0.1');
  gsap.fromTo('.dots__photo img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.dots', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------------- faixa e rodapé */
  gsap.from('.band__cut', { y: 120, opacity: 0, duration: 1.4, ease: E, scrollTrigger: { trigger: '.band', start: 'top 75%', once: true } });
  gsap.from('.foot__mono', { scale: .6, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.foot', start: 'top 80%', once: true } });
  addEventListener('load', () => ScrollTrigger.refresh());
})();

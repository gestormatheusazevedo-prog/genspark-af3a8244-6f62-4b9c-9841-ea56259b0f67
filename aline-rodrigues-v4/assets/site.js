/* Aline Rodrigues v4 — leve, sem bibliotecas: conversa de exemplo, descobrir o cuidado, entradas ao scroll. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* navegação e barra fixa (telemóvel) */
  const nav = $('[data-nav]'), bar = $('[data-bar]'), hero = $('.hero');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', scrollY > 10);
    const past = hero.getBoundingClientRect().bottom < 80;
    const atEnd = innerHeight + scrollY > document.body.scrollHeight - 420;
    bar.classList.toggle('on', past && !atEnd);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* entradas ao scroll */
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-in]').forEach(el => io.observe(el));

  /* conversa de exemplo: escreve, responde, repete */
  const chat = $('[data-chat]');
  if (chat && !reduce) {
    const bubs = $$('.bub', chat), typing = $('.typing', chat);
    chat.classList.add('is-live');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    (async function loop() {
      for (;;) {
        bubs.forEach(b => b.classList.remove('on'));
        await wait(900);
        for (const b of bubs) {
          if (b.classList.contains('bub--al')) { typing.classList.add('on'); chat.appendChild(typing); await wait(1300); typing.classList.remove('on'); }
          b.classList.add('on'); chat.appendChild(typing);
          await wait(b.classList.contains('bub--al') ? 1900 : 1100);
        }
        await wait(5000);
      }
    })();
  }

  /* descobrir o cuidado */
  const quiz = $('[data-quiz]');
  if (quiz) {
    const data = JSON.parse($('#quiz-data').textContent);
    const steps = $$('[data-q]', quiz);
    const show = n => { steps.forEach(s => s.hidden = s.dataset.q !== String(n)); };
    const focusFirst = n => { const b = $(`[data-q="${n}"] button:not([hidden]):not(.q-back), [data-q="${n}"] .chip`, quiz); b && b.focus({ preventScroll: true }); };
    $$('.q-area', quiz).forEach(b => b.addEventListener('click', () => {
      $$('[data-feels]', quiz).forEach(f => f.hidden = f.dataset.feels !== b.dataset.area);
      show(2); focusFirst(2);
    }));
    $$('.chip', quiz).forEach(c => c.addEventListener('click', () => {
      const s = data[c.dataset.svc];
      const r = k => $(`[data-r="${k}"]`, quiz);
      r('photo').src = `assets/img/${s.photo}.jpg`;
      r('name').textContent = s.name;
      r('lead').textContent = s.lead;
      r('steps').innerHTML = s.steps.map(t => `<li>${t}</li>`).join('');
      const text = `Olá, Aline! ${c.textContent.trim()}. Pensei em ${s.name.toLowerCase()}. Pode dizer-me o valor, a duração e os próximos horários?`;
      r('href').href = s.href.split('?')[0] + '?text=' + encodeURIComponent(text);
      r('more').href = '#' + c.dataset.svc;
      show(3); r('href').focus({ preventScroll: true });
      const top = quiz.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * .5) quiz.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }));
    $('[data-back]', quiz).addEventListener('click', () => { show(1); focusFirst(1); });
    $('[data-restart]', quiz).addEventListener('click', () => { show(1); focusFirst(1); });
    $('[data-r="more"]', quiz).addEventListener('click', () => {
      const d = $(($('[data-r="more"]', quiz).getAttribute('href'))); if (d) d.open = true;
    });
  }

  /* links para um cuidado abrem-no */
  const openHash = () => { const d = location.hash && $(location.hash); if (d && d.tagName === 'DETAILS') d.open = true; };
  addEventListener('hashchange', openHash); openHash();
})();

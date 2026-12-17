{
/* ===== Configuração: confirmar com a Aline ===== */
const WHATSAPP = '351911503985';            // número do pedido por WhatsApp (sem + nem espaços)
const WHATSAPP_SHOW = '+351 911 503 985';

const CATS = {
  rosto: { tab: 'Facial', word: 'rosto', title: 'Antes da máscara, conversamos.', note: 'Como sente a pele depois de a lavar?' },
  corpo: { tab: 'Corporal', word: 'corpo', title: 'Solte os ombros.', note: 'Do detalhe ao gesto' },
  olhar: { tab: 'Sobrancelhas', word: 'olhar', title: 'O arco é seu.', note: 'Mantemos o desenho, tiramos o excesso' }
};
const PRICE = ['Quanto custa e quanto tempo demora?', 'Depende do cuidado e da sua pele. Digo-lhe o valor e a duração por mensagem, antes de marcar.'];
const SERVICES = [
  { id: 'limpeza', cat: 'rosto', name: 'Limpeza de pele profunda', img: 'cat-rosto.jpg',
    lead: 'Para a pele que pede um recomeço: limpar, preparar e acalmar, sem pressa.',
    how: 'Pergunto-lhe como sente a pele depois de lavar o rosto. Limpo, preparo, extraio só o necessário e termino a acalmar a pele.',
    faq: ['A pele fica vermelha depois?', 'Pode ficar um pouco rosada nas horas seguintes. Antes de sair, digo-lhe como cuidar dela em casa.'] },
  { id: 'hidratacao-facial', cat: 'rosto', name: 'Hidratação facial', img: 'd-hidratacao-facial.jpg',
    lead: 'Para a pele que repuxa. Devolve conforto e deixa-a descansar.',
    how: 'Escolhemos juntas a máscara pelo que a sua pele pede nesse dia e termino com uma massagem leve no rosto.',
    faq: ['Limpeza ou hidratação: qual escolho?', 'Se tem dúvidas, escreva-me. Explico-lhe como funciona cada sessão e decidimos juntas.'] },
  { id: 'drenagem', cat: 'corpo', name: 'Drenagem linfática manual', img: 'd-drenagem.jpg',
    lead: 'Movimentos lentos e leves, para quem sente as pernas pesadas ou o corpo cansado.',
    how: 'Pergunto onde sente mais peso. O toque é leve e ritmado, sempre no sentido da circulação.',
    faq: ['Dói?', 'Não deve doer. Se algo a incomodar, diga-me e ajusto o gesto ou paramos.'] },
  { id: 'massagem', cat: 'corpo', name: 'Massagem relaxante', img: 'd-massagem.jpg',
    lead: 'Imagine pousar a cabeça, soltar os ombros e ter um momento sem precisar de conversar.',
    how: 'Diga-me onde sente mais tensão. Começo devagar, pergunto como sente a pressão e ajusto o ritmo consigo.',
    faq: ['E se a pressão for demasiado forte?', 'Basta dizer «mais leve». Posso reduzir a pressão, mudar de zona ou parar.'] },
  { id: 'esfoliacao', cat: 'corpo', name: 'Esfoliação corporal', img: 'd-esfoliacao.jpg',
    lead: 'Pele renovada e macia, pronta para receber a hidratação.',
    how: 'Trabalho com movimentos circulares, zona a zona, e retiro com calma. No fim, a pele fica pronta para hidratar.',
    faq: ['Tenho a pele sensível. Posso fazer?', 'Diga-me antes de começar. Escolho um gesto mais suave e começamos por uma pequena zona.'] },
  { id: 'hidratacao-corporal', cat: 'corpo', name: 'Hidratação corporal', img: 'd-hidratacao-corporal.jpg',
    lead: 'Uma pausa para a pele e para si.',
    how: 'Aplico com uma massagem leve, sem pressa, até a pele absorver.',
    faq: ['Posso vestir-me logo a seguir?', 'Pode. Deixo a pele absorver antes de terminar.'] },
  { id: 'design', cat: 'olhar', name: 'Design de sobrancelhas', img: 'd-design.jpg',
    lead: 'Gosta do arco natural das suas sobrancelhas? Começamos por aí.',
    how: 'Antes de tocar, pergunto o que quer manter. Mantemos o desenho e tiramos apenas o excesso.',
    faq: ['E se eu quiser mudar o desenho?', 'Mostro-lhe ao espelho o que muda e decidimos juntas, passo a passo.'] },
  { id: 'coloracao', cat: 'olhar', name: 'Coloração de sobrancelhas', img: 'd-coloracao.jpg',
    lead: 'Um tom que acompanha o seu, sem pesar no olhar.',
    how: 'Combinamos o tom antes de começar, com a sua pele e o seu cabelo como referência.',
    faq: ['Quanto tempo dura a cor?', 'Depende da pele e dos cuidados. Explico-lhe na sessão o que pode esperar.'] }
];
const ANSWERS = [
  ['Escolhemos juntas.', 'Pode pedir uma conversa sem escolher um serviço. Diga-me o que sente ou o que gostaria de mudar e ajudo-a a comparar as opções.'],
  ['Antes de decidir.', 'Escolha o cuidado que lhe interessa e peça os detalhes por mensagem. Combinamos o valor e a duração antes de confirmar.'],
  ['Perto de si, com calma.', 'Digo-lhe a morada e como chegar quando combinarmos o horário. O espaço é tranquilo e o tempo é só seu.'],
  ['Só depois de combinarmos.', 'O pedido fica pendente até eu responder. Confirmo consigo o dia, a hora e o cuidado antes de reservar.']
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let lastService = null;

/* ===== entrada ===== */
requestAnimationFrame(() => requestAnimationFrame(() => {
  document.body.classList.add('ready');
  $('.brand .draw')?.classList.add('go');
}));

/* ===== cabeçalho: tom e esconder ao descer ===== */
const head = $('#head');
const sections = $$('[data-tone]').filter(s => s !== head);
const toneIO = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) head.dataset.tone = e.target.dataset.tone; });
}, { rootMargin: '-36px 0px -92% 0px' });
sections.forEach(s => toneIO.observe(s));
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  head.classList.toggle('hide', y > lastY && y > 400 && !document.body.classList.contains('locked'));
  lastY = y;
}, { passive: true });

/* ===== régua de luz (componente) ===== */
function lux(el, { steps = 0, onChange } = {}) {
  let v = steps ? 0 : +el.getAttribute('aria-valuenow') / 100;
  const max = steps ? steps - 1 : 1;
  const set = (nv, snap) => {
    v = Math.min(1, Math.max(0, nv));
    el.classList.toggle('snap', !!snap);
    el.style.setProperty('--v', v);
    if (!steps) el.setAttribute('aria-valuenow', Math.round(v * 100));
    onChange?.(v);
  };
  const fromX = x => { const r = el.getBoundingClientRect(); return (x - r.left) / r.width; };
  el.addEventListener('pointerdown', e => {
    el.setPointerCapture(e.pointerId); el.classList.add('drag'); el.classList.remove('hint');
    set(fromX(e.clientX), false);
  });
  el.addEventListener('pointermove', e => { if (el.classList.contains('drag')) set(fromX(e.clientX), false); });
  const end = () => {
    if (!el.classList.contains('drag')) return;
    el.classList.remove('drag');
    if (steps) set(Math.round(v * max) / max, true);
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', e => {
    const k = e.key, d = steps ? 1 / max : .05;
    if (['ArrowRight', 'ArrowUp'].includes(k)) set(v + d, true);
    else if (['ArrowLeft', 'ArrowDown'].includes(k)) set(v - d, true);
    else if (k === 'Home') set(0, true); else if (k === 'End') set(1, true); else return;
    e.preventDefault();
  });
  set(v, true);
  return { set: (nv, snap = true) => set(nv, snap), get: () => v };
}

/* hero: a luz acende na entrada */
const hero = $('#topo');
const heroLux = lux($('.lux', hero), { onChange: v => hero.style.setProperty('--lux', v.toFixed(3)) });
if (!reduce) {
  const t0 = performance.now() + 450, from = .12, to = .62, dur = 1900;
  const tick = t => {
    const p = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
    if (!$('.lux', hero).classList.contains('drag')) heroLux.set(from + (to - from) * e, false);
    if (p < 1) requestAnimationFrame(tick); else $('.lux', hero).classList.add('hint');
  };
  requestAnimationFrame(tick);
} else heroLux.set(.62);

/* cuidados: luz sobre a foto */
const care = $('#cuidados');
lux($('.care-title .lux'), { onChange: v => care.style.setProperty('--lux', v.toFixed(3)) });

/* ===== história ===== */
const story = $('#historia');
$$('[data-story]', story).forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.story;
  story.dataset.state = k;
  $$('[data-story]', story).forEach(x => x.setAttribute('aria-selected', x === b));
  $$('.swap-item', story).forEach(x => x.hidden = x.dataset.for !== k);
}));

/* ===== categorias (escolha + cuidados) ===== */
const pick = $('#escolha');
const order = ['rosto', 'corpo', 'olhar'];
let cat = 'rosto';
const pickLux = lux($('.lux-steps', pick), {
  steps: 3, onChange: v => {
    const k = order[Math.round(v * 2)];
    if (k !== cat) setCat(k, { fromSlider: true });
  }
});
function placeOrbit(i) {
  const vis = $('.pick-visual'), w = vis.clientWidth * 1.14 / 2, h = vis.clientHeight * 1.14 / 2;
  const a = (-60 + i * 62) * Math.PI / 180;      // rosto em cima à direita, desce com a escolha
  $('.orbit-dot').style.setProperty('--ox', (Math.cos(a) * w).toFixed(1) + 'px');
  $('.orbit-dot').style.setProperty('--oy', (Math.sin(a) * h).toFixed(1) + 'px');
}
function setCat(k, { fromSlider = false, list = true } = {}) {
  cat = k;
  const c = CATS[k], i = order.indexOf(k);
  pick.dataset.cat = k;
  $$('[data-cat-btn]', pick).forEach(b => b.setAttribute('aria-pressed', b.dataset.catBtn === k));
  $$('[data-oval]', pick).forEach(img => img.classList.toggle('on', img.dataset.oval === k));
  $('[data-cat-word]').textContent = c.word;
  const sl = $('.lux-steps', pick);
  sl.setAttribute('aria-valuenow', i); sl.setAttribute('aria-valuetext', c.tab);
  if (!fromSlider) pickLux.set(i / 2);
  placeOrbit(i);
  if (list) renderCare(k);
}
$$('[data-cat-btn]', pick).forEach(b => b.addEventListener('click', () => setCat(b.dataset.catBtn)));
addEventListener('resize', () => placeOrbit(order.indexOf(cat)));

const tabs = $$('[data-tab]', care), bar = $('.tab-bar', care);
function moveBar() {
  const t = tabs.find(x => x.getAttribute('aria-selected') === 'true');
  bar.style.setProperty('--tw', t.offsetWidth + 'px'); bar.style.setProperty('--tx', t.offsetLeft + 'px');
}
function renderCare(k) {
  const c = CATS[k];
  care.dataset.cat = k;
  tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.tab === k));
  moveBar();
  $$('[data-cat-img]', care).forEach(img => img.classList.toggle('on', img.dataset.catImg === k));
  $('[data-cat-kicker]', care).textContent = c.word === 'olhar' ? 'Olhar' : c.word[0].toUpperCase() + c.word.slice(1);
  $('[data-cat-title]', care).textContent = c.title;
  $('[data-cat-note]', care).textContent = c.note;
  $('#services').innerHTML = SERVICES.filter(s => s.cat === k).map((s, n) =>
    `<li><button class="svc" type="button" data-svc="${s.id}" style="--i:${n}"><small>0${n + 1}</small><span>${esc(s.name)}</span><em aria-hidden="true">→</em></button></li>`).join('');
}
tabs.forEach(t => t.addEventListener('click', () => setCat(t.dataset.tab)));
care.querySelector('[role=tablist]').addEventListener('keydown', e => {
  const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
  if (n === null) return;
  const t = tabs[(n + 3) % 3]; setCat(t.dataset.tab); t.focus(); e.preventDefault();
});
$$('[data-go-cat]').forEach(a => a.addEventListener('click', () => setCat(a.dataset.goCat)));
addEventListener('load', moveBar);
document.fonts?.ready.then(moveBar);
setCat('rosto');

/* ===== gavetas ===== */
const scrim = $('[data-scrim]');
let openEl = null, returnTo = null;
function openDrawer(el) {
  if (openEl && openEl !== el) closeDrawer(true);
  returnTo = document.activeElement;
  openEl = el; el.hidden = false; scrim.hidden = false;
  document.body.classList.add('locked'); document.documentElement.style.overflow = 'hidden';
  requestAnimationFrame(() => { el.classList.add('open'); scrim.classList.add('open'); });
  setTimeout(() => $('.x', el).focus({ preventScroll: true }), 60);
}
function closeDrawer(instant) {
  const el = openEl; if (!el) return;
  openEl = null;
  el.classList.remove('open'); scrim.classList.remove('open');
  document.body.classList.remove('locked'); document.documentElement.style.overflow = '';
  const done = () => { if (!el.classList.contains('open')) el.hidden = true; if (!openEl) scrim.hidden = true; };
  instant ? done() : setTimeout(done, reduce ? 0 : 560);
  if (!instant) returnTo?.focus?.({ preventScroll: true });
}
scrim.addEventListener('click', () => closeDrawer());
$$('[data-close]').forEach(b => b.addEventListener('click', () => closeDrawer()));
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (openEl) closeDrawer(); else if (!menu.hidden) toggleMenu(false); }
  if (e.key === 'Tab' && openEl) {
    const f = $$('button,a[href],select,textarea,[tabindex="0"]', openEl).filter(x => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { f.at(-1).focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { f[0].focus(); e.preventDefault(); }
  }
});

const drawer = $('#drawer');
function openService(id) {
  const s = SERVICES.find(x => x.id === id); if (!s) return;
  lastService = s;
  $('[data-close-text]').textContent = `Quer saber mais sobre ${s.name.toLowerCase()}? Deixei esse cuidado na sua mensagem. Pode alterá-lo antes de enviar.`;
  const qa = [s.faq, PRICE];
  $('#drawer-body').innerHTML = `
    <p class="kicker">← ${esc(CATS[s.cat].tab)}</p>
    <h2 id="dr-title">${esc(s.name)}</h2>
    <p class="dr-lead">${esc(s.lead)}</p>
    <div class="dr-photo"><img src="assets/img/${s.img}" alt="${esc(s.name)}, imagem ilustrativa" loading="lazy"></div>
    <h3>Como a recebo</h3>
    <p class="body">${esc(s.how)}</p>
    <div>${qa.map((q, n) => `
      <div class="acc"><button type="button" aria-expanded="${n === 0}" aria-controls="acc-${n}" id="accb-${n}">${esc(q[0])}<i aria-hidden="true">+</i></button>
      <div class="acc-panel" id="acc-${n}" role="region" aria-labelledby="accb-${n}"><div><p>${esc(q[1])}</p></div></div></div>`).join('')}
    </div>
    <div class="dr-actions">
      <button class="pill pill-dark" type="button" data-book="${s.id}">Pedir horário <b aria-hidden="true">→</b></button>
      <button class="ulink" type="button" data-book="duvida">Quero esclarecer uma dúvida <b aria-hidden="true">→</b></button>
    </div>`;
  $('#drawer-body').scrollTop = 0;
  openDrawer(drawer);
}
document.addEventListener('click', e => {
  const svc = e.target.closest('[data-svc]'); if (svc) return openService(svc.dataset.svc);
  const acc = e.target.closest('.acc button');
  if (acc) acc.setAttribute('aria-expanded', acc.getAttribute('aria-expanded') !== 'true');
  const bk = e.target.closest('[data-book]'); if (bk) { e.preventDefault(); openBook(bk.dataset.book); }
});

/* ===== pedido por WhatsApp ===== */
const book = $('#book'), sel = $('#bk-service'), msg = $('#bk-msg'), send = $('#bk-send');
sel.innerHTML = '<option value="ainda">Ainda não sei, quero ajuda a escolher</option>' +
  order.map(k => `<optgroup label="${CATS[k].tab}">` + SERVICES.filter(s => s.cat === k).map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('') + '</optgroup>').join('') +
  '<option value="duvida">Tenho uma dúvida</option>';
$('#bk-number').textContent = 'WhatsApp: ' + WHATSAPP_SHOW;
let edited = false;
const template = v => {
  const s = SERVICES.find(x => x.id === v);
  if (s) return `Olá, Aline! Tenho interesse em ${s.name.toLowerCase()}. Pode indicar-me o valor, a duração, o local e os próximos horários disponíveis?`;
  if (v === 'duvida') return 'Olá, Aline! Tenho uma dúvida antes de marcar: ';
  return 'Olá, Aline! Gostava de marcar, mas ainda não sei que cuidado escolher. Pode ajudar-me?';
};
const syncLink = () => { send.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg.value.trim())}`; };
sel.addEventListener('change', () => { if (!edited || !msg.value.trim()) { msg.value = template(sel.value); edited = false; } syncLink(); });
msg.addEventListener('input', () => { edited = true; syncLink(); });
function openBook(v) {
  if (!v || v === 'true' || v === '') v = lastService?.id || 'ainda';
  sel.value = v; if (sel.value !== v) sel.value = 'ainda';
  if (!edited) msg.value = template(sel.value);
  syncLink();
  if (!menu.hidden) toggleMenu(false);
  openDrawer(book);
}
$('#book-form').addEventListener('submit', e => e.preventDefault());
msg.value = template('ainda'); syncLink();

/* ===== menu ===== */
const menu = $('#menu'), mbtn = $('[data-open-menu]');
function toggleMenu(open) {
  mbtn.setAttribute('aria-expanded', open);
  if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); head.dataset.tone = 'dark'; }
  else { menu.classList.remove('open'); setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, reduce ? 0 : 350); }
}
mbtn.addEventListener('click', () => toggleMenu(menu.hidden));
$$('a', menu).forEach(a => a.addEventListener('click', () => toggleMenu(false)));

/* ===== primeira visita ===== */
const visit = $('#visita'), vbtn = $$('[data-visit]', visit), vimg = $$('.visit-media img', visit);
function setVisit(i) {
  visit.dataset.step = i;
  vbtn.forEach((b, n) => b.setAttribute('aria-selected', n === i));
  vimg.forEach((im, n) => im.classList.toggle('on', n === i));
  $$('.swap-item', visit).forEach(x => x.hidden = +x.dataset.for !== i);
}
vbtn.forEach((b, i) => b.addEventListener('click', () => setVisit(i)));

/* ===== perguntas ===== */
const card = $('#faq-card'), qs = $$('[data-q]');
qs.forEach(b => b.addEventListener('click', () => {
  const i = +b.dataset.q;
  qs.forEach(x => x.setAttribute('aria-selected', x === b));
  $('[data-a-title]', card).textContent = ANSWERS[i][0];
  $('[data-a-text]', card).textContent = ANSWERS[i][1];
  card.style.setProperty('--r', ['-3deg', '2deg', '-1.5deg', '2.5deg'][i]);
  card.style.transform = `rotate(${['-3deg', '2deg', '-1.5deg', '2.5deg'][i]})`;
  card.classList.remove('flip'); void card.offsetWidth; card.classList.add('flip');
}));

/* ===== fecho: o monograma desenha-se e a luz segue o cursor ===== */
const close = $('#marcar');
new IntersectionObserver((es, o) => es.forEach(e => {
  if (e.isIntersecting) { $('.draw', close).classList.add('go'); o.disconnect(); }
}), { threshold: .4 }).observe(close);
if (matchMedia('(hover:hover)').matches && !reduce) close.addEventListener('pointermove', e => {
  const r = close.getBoundingClientRect();
  close.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  close.style.setProperty('--my', (e.clientY - r.top) + 'px');
});
}

{
/* ===== Configuração: confirmar com a Aline ===== */
const WHATSAPP = '351911503985';            // número do pedido por WhatsApp (sem + nem espaços)
const WHATSAPP_SHOW = '+351 911 503 985';

/* ===== Conteúdo ===== */
const CATS = {
  rosto: { tab: 'Facial', name: 'Rosto', word: 'rosto', n: '01', title: 'Antes da máscara, conversamos.', note: 'Como sente a pele depois de a lavar?',
    hero: 'cat-rosto.jpg', intro: 'Como sente a pele depois de lavar o rosto? Se tem dúvidas entre uma limpeza de pele profunda e uma hidratação facial, escreva-me. Explico-lhe como funciona cada sessão.',
    quote: 'Como sente a pele depois de lavar o rosto?',
    gallery: ['ig-feed-1.jpg', 'cat-rosto.jpg', 'd-hidratacao-facial.jpg', 'ig-story-4.jpg', 'hero.jpg', 'oval-rosto.jpg'] },
  corpo: { tab: 'Corporal', name: 'Corpo', word: 'corpo', n: '02', title: 'Solte os ombros.', note: 'Do detalhe ao gesto',
    hero: 'cat-corpo.jpg', intro: 'Uma pausa para si. Na massagem relaxante, combinamos a pressão do toque e ajustamos ao longo da sessão. Em cada cuidado do corpo, o ritmo é o seu.',
    quote: 'Combinamos a pressão do toque e ajustamos ao longo da sessão.',
    gallery: ['ig-feed-2.jpg', 'cat-corpo.jpg', 'd-massagem.jpg', 'd-drenagem.jpg', 'oval-corpo.jpg', 'visita-despedida.jpg'] },
  olhar: { tab: 'Sobrancelhas', name: 'Sobrancelhas', word: 'olhar', n: '03', title: 'O arco é seu.', note: 'Mantemos o desenho, tiramos o excesso',
    hero: 'cat-olhar.jpg', intro: 'Gosta do arco natural das suas sobrancelhas? Podemos manter o desenho e tirar apenas o excesso. Se procura coloração, também combinamos o tom antes de começar.',
    quote: 'Gosta do arco natural das suas sobrancelhas?',
    gallery: ['ig-feed-3.jpg', 'ig-story-2.jpg', 'd-design.jpg', 'ig-story-3.jpg', 'oval-olhar.jpg', 'historia.jpg'] }
};
const PRICE = ['Quanto custa e quanto tempo demora?', 'Depende do cuidado e da sua pele. Digo-lhe o valor e a duração por mensagem, antes de marcar.'];
const HOLD = ['O meu horário fica logo reservado?', 'Só depois de combinarmos. Confirmo consigo o dia, a hora e o cuidado antes de reservar.'];
const SERVICES = [
  { id: 'limpeza', cat: 'rosto', name: 'Limpeza de pele profunda', img: 'cat-rosto.jpg',
    lead: 'Para a pele que pede um recomeço: limpar, preparar e acalmar, sem pressa.',
    who: ['Poros visíveis ou pontos negros', 'Pele baça ou cansada', 'Quem quer começar uma rotina com orientação'],
    steps: [['A conversa', 'Vejo a pele consigo e pergunto como reage aos produtos que usa.'], ['Limpar e preparar', 'Limpo, preparo a pele e extraio só o necessário.'], ['Acalmar', 'Termino com uma máscara calmante e digo-lhe como cuidar da pele em casa.']],
    after: 'Evite maquilhagem e sol direto no próprio dia. Antes de sair, explico-lhe o resto.',
    faq: ['A pele fica vermelha depois?', 'Pode ficar um pouco rosada nas horas seguintes. Antes de sair, digo-lhe como cuidar dela em casa.'] },
  { id: 'hidratacao-facial', cat: 'rosto', name: 'Hidratação facial', img: 'oval-rosto.jpg',
    lead: 'Para a pele que repuxa. Devolve conforto e deixa-a descansar.',
    who: ['Pele que repuxa depois de lavar', 'Pele exposta ao frio, ao sol ou ao ar condicionado', 'Quem quer uma pausa curta só para o rosto'],
    steps: [['Limpeza suave', 'Preparo a pele sem a agredir.'], ['A máscara certa', 'Escolhemos juntas a máscara pelo que a pele pede nesse dia.'], ['Massagem facial', 'Termino com uma massagem leve no rosto e no pescoço.']],
    after: 'Mantenha o seu hidratante habitual. A pele agradece a rotina.',
    faq: ['Limpeza ou hidratação: qual escolho?', 'Se tem dúvidas, escreva-me. Explico-lhe como funciona cada sessão e decidimos juntas.'] },
  { id: 'drenagem', cat: 'corpo', name: 'Drenagem linfática manual', img: 'd-drenagem.jpg',
    lead: 'Movimentos lentos e leves, para quem sente as pernas pesadas ou o corpo cansado.',
    who: ['Pernas pesadas ao fim do dia', 'Sensação de inchaço', 'Quem procura um toque leve e ritmado'],
    steps: [['A conversa', 'Pergunto onde sente mais peso e se há alguma razão para adaptar o cuidado.'], ['Movimentos lentos', 'O toque é leve e ritmado, sempre no sentido da circulação.'], ['Sem pressa', 'Termino com calma e dou-lhe tempo para se levantar.']],
    after: 'Beba água ao longo do dia. Se tiver alguma condição de saúde, fale primeiro com o seu médico.',
    faq: ['Dói?', 'Não deve doer. Se algo a incomodar, diga-me e ajusto o gesto ou paramos.'] },
  { id: 'massagem', cat: 'corpo', name: 'Massagem relaxante', img: 'cat-corpo.jpg',
    lead: 'Imagine pousar a cabeça, soltar os ombros e ter um momento sem precisar de conversar.',
    who: ['Ombros e pescoço tensos', 'Semanas de pouco descanso', 'Quem quer um momento em silêncio'],
    steps: [['Onde sente tensão', 'Diga-me onde sente mais tensão. Começo por aí.'], ['A pressão ao seu ritmo', 'Começo devagar, pergunto como sente a pressão e ajusto consigo.'], ['A pausa', 'No fim, fica uns minutos deitada, sem pressa de se levantar.']],
    after: 'Se puder, não marque nada logo a seguir. A calma também faz parte do cuidado.',
    faq: ['E se a pressão for demasiado forte?', 'Basta dizer «mais leve». Posso reduzir a pressão, mudar de zona ou parar.'] },
  { id: 'esfoliacao', cat: 'corpo', name: 'Esfoliação corporal', img: 'oval-corpo.jpg',
    lead: 'Pele renovada e macia, pronta para receber a hidratação.',
    who: ['Pele áspera ou sem brilho', 'Antes de uma hidratação', 'Mudança de estação'],
    steps: [['Preparar', 'Aqueço a pele com movimentos suaves.'], ['Esfoliar', 'Movimentos circulares, zona a zona, com a pressão que pedir.'], ['Retirar', 'Retiro com calma e deixo a pele pronta para hidratar.']],
    after: 'Hidrate a pele nos dias seguintes e evite sol direto no próprio dia.',
    faq: ['Tenho a pele sensível. Posso fazer?', 'Diga-me antes de começar. Escolho um gesto mais suave e começamos por uma pequena zona.'] },
  { id: 'hidratacao-corporal', cat: 'corpo', name: 'Hidratação corporal', img: 'visita-despedida.jpg',
    lead: 'Uma pausa para a pele e para si.',
    who: ['Pele seca ou que repuxa', 'Depois de uma esfoliação', 'Quem quer uma pausa leve'],
    steps: [['Escolher', 'Escolhemos o creme ou o óleo pela sua pele.'], ['Aplicar', 'Aplico com uma massagem leve, sem pressa.'], ['Absorver', 'Deixo a pele absorver antes de terminar.']],
    after: 'Pode vestir-se logo a seguir. Mantenha a hidratação em casa.',
    faq: ['Posso vestir-me logo a seguir?', 'Pode. Deixo a pele absorver antes de terminar.'] },
  { id: 'design', cat: 'olhar', name: 'Design de sobrancelhas', img: 'cat-olhar.jpg',
    lead: 'Gosta do arco natural das suas sobrancelhas? Começamos por aí.',
    who: ['Quem quer manter o desenho natural', 'Sobrancelhas que perderam a forma', 'Antes de um dia especial'],
    steps: [['O que quer manter', 'Pergunto e olhamos juntas ao espelho.'], ['Marcar o desenho', 'Marco o desenho antes de tirar qualquer pelo.'], ['Só o excesso', 'Tiro apenas o excesso e mostro-lhe o resultado ao espelho.']],
    after: 'Evite esfregar a zona no próprio dia. Combinamos juntas quando voltar.',
    faq: ['E se eu quiser mudar o desenho?', 'Mostro-lhe ao espelho o que muda e decidimos juntas, passo a passo.'] },
  { id: 'coloracao', cat: 'olhar', name: 'Coloração de sobrancelhas', img: 'd-coloracao.jpg',
    lead: 'Um tom que acompanha o seu, sem pesar no olhar.',
    who: ['Sobrancelhas claras ou com falhas de cor', 'Quem quer um olhar mais definido', 'Pelos brancos nas sobrancelhas'],
    steps: [['Escolher o tom', 'Comparamos com a sua pele e o seu cabelo.'], ['Testar primeiro', 'Se for a primeira vez, testamos numa pequena zona antes.'], ['Aplicar e retirar', 'Aplico, espero o tempo certo e retiro com cuidado.']],
    after: 'Evite molhar a zona nas primeiras horas.',
    faq: ['Quanto tempo dura a cor?', 'Depende da pele e dos cuidados. Explico-lhe na sessão o que pode esperar.'] }
];
const ANSWERS = [
  ['Escolhemos juntas.', 'Pode pedir uma conversa sem escolher um serviço. Diga-me o que sente ou o que gostaria de mudar e ajudo-a a comparar as opções.'],
  ['Antes de decidir.', 'Escolha o cuidado que lhe interessa e peça os detalhes por mensagem. Combinamos o valor e a duração antes de confirmar.'],
  ['Perto de si, com calma.', 'Digo-lhe a morada e como chegar quando combinarmos o horário. O espaço é tranquilo e o tempo é só seu.'],
  ['Só depois de combinarmos.', 'O pedido fica pendente até eu responder. Confirmo consigo o dia, a hora e o cuidado antes de reservar.']
];
const order = ['rosto', 'corpo', 'olhar'];
const route = s => `${s.cat}-${s.id}`;

/* ===== utilidades ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hover = matchMedia('(hover:hover) and (pointer:fine)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G = window.gsap, ST = window.ScrollTrigger;
const anim = !!G && !reduce;
if (G && ST) G.registerPlugin(ST);
let lastService = null;

/* ===== cabeçalho: tom e esconder ao descer ===== */
const head = $('#head');
const toneIO = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) head.dataset.tone = e.target.dataset.tone; });
}, { rootMargin: '-36px 0px -92% 0px' });
const watchTone = root => $$('[data-tone]', root).forEach(s => s !== head && toneIO.observe(s));
watchTone($('#v-home'));
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  head.classList.toggle('hide', y > lastY && y > 400 && !document.body.classList.contains('locked'));
  lastY = y;
}, { passive: true });

/* ===== régua de luz ===== */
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
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); el.classList.add('drag'); el.classList.remove('hint'); set(fromX(e.clientX), false); });
  el.addEventListener('pointermove', e => { if (el.classList.contains('drag')) set(fromX(e.clientX), false); });
  const end = () => { if (!el.classList.contains('drag')) return; el.classList.remove('drag'); if (steps) set(Math.round(v * max) / max, true); };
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

/* hero: a luz acende na entrada; o pó de luz (three.quarks + bloom) segue a régua */
const hero = $('#topo');
let fx = null;
const heroLux = lux($('.lux', hero), { onChange: v => { hero.style.setProperty('--lux', v.toFixed(3)); fx?.setLux(v); } });
if (!reduce) {
  const t0 = performance.now() + 450, from = .12, to = .62, dur = 1900;
  const tick = t => {
    const p = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
    if (!$('.lux', hero).classList.contains('drag')) heroLux.set(from + (to - from) * e, false);
    if (p < 1) requestAnimationFrame(tick); else $('.lux', hero).classList.add('hint');
  };
  requestAnimationFrame(tick);
  addEventListener('load', () => setTimeout(() => {
    import('./assets/vendor/luz3d.js').then(m => { fx = m.mountLuz($('.hero-fx', hero)); fx?.setLux(heroLux.get()); }).catch(() => {});
  }, 300));
} else heroLux.set(.62);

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

/* ===== escolha + cuidados na página inicial ===== */
const pick = $('#escolha');
let cat = 'rosto';
const pickLux = lux($('.lux-steps', pick), { steps: 3, onChange: v => { const k = order[Math.round(v * 2)]; if (k !== cat) setCat(k, { fromSlider: true }); } });
function placeOrbit(i) {
  const vis = $('.pick-visual'), w = vis.clientWidth * 1.14 / 2, h = vis.clientHeight * 1.14 / 2;
  const a = (-60 + i * 62) * Math.PI / 180;
  $('.orbit-dot').style.setProperty('--ox', (Math.cos(a) * w).toFixed(1) + 'px');
  $('.orbit-dot').style.setProperty('--oy', (Math.sin(a) * h).toFixed(1) + 'px');
}
function setCat(k, { fromSlider = false } = {}) {
  cat = k;
  const c = CATS[k], i = order.indexOf(k);
  pick.dataset.cat = k;
  $$('[data-cat-btn]', pick).forEach(b => b.setAttribute('aria-pressed', b.dataset.catBtn === k));
  $$('[data-oval]', pick).forEach(img => img.classList.toggle('on', img.dataset.oval === k));
  $('[data-cat-word]').textContent = c.word === 'olhar' ? 'sobrancelhas' : c.word;
  $('[data-pick-link]').setAttribute('href', '#' + k);
  const sl = $('.lux-steps', pick);
  sl.setAttribute('aria-valuenow', i); sl.setAttribute('aria-valuetext', c.tab);
  if (!fromSlider) pickLux.set(i / 2);
  placeOrbit(i);
  renderCare(k);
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
  $('[data-cat-kicker]', care).textContent = c.name;
  $('[data-cat-title]', care).textContent = c.title;
  $('[data-cat-note]', care).textContent = c.note;
  $('#services').innerHTML = SERVICES.filter(s => s.cat === k).map((s, n) =>
    `<li><a class="svc" href="#${route(s)}" data-preview="${s.img}" style="--i:${n}"><small>0${n + 1}</small><span>${esc(s.name)}</span><em aria-hidden="true">→</em></a></li>`).join('') +
    `<li><a class="svc svc-all" href="#${k}" style="--i:${SERVICES.filter(s => s.cat === k).length}"><small>+</small><span>Ver a página de ${esc(c.name.toLowerCase())}</span><em aria-hidden="true">→</em></a></li>`;
}
tabs.forEach(t => t.addEventListener('click', () => setCat(t.dataset.tab)));
care.querySelector('[role=tablist]').addEventListener('keydown', e => {
  const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
  if (n === null) return;
  const t = tabs[(n + 3) % 3]; setCat(t.dataset.tab); t.focus(); e.preventDefault();
});
addEventListener('load', moveBar);
document.fonts?.ready.then(moveBar);
setCat('rosto');

/* ===== primeira visita ===== */
const visit = $('#visita'), vbtn = $$('[data-visit]', visit), vimg = $$('.visit-media img', visit);
vbtn.forEach((b, i) => b.addEventListener('click', () => {
  visit.dataset.step = i;
  vbtn.forEach((x, n) => x.setAttribute('aria-selected', n === i));
  vimg.forEach((im, n) => im.classList.toggle('on', n === i));
  $$('.swap-item', visit).forEach(x => x.hidden = +x.dataset.for !== i);
}));

/* ===== perguntas ===== */
const card = $('#faq-card'), qs = $$('[data-q]');
qs.forEach(b => b.addEventListener('click', () => {
  const i = +b.dataset.q, r = ['-3deg', '2deg', '-1.5deg', '2.5deg'][i];
  qs.forEach(x => x.setAttribute('aria-selected', x === b));
  $('[data-a-title]', card).textContent = ANSWERS[i][0];
  $('[data-a-text]', card).textContent = ANSWERS[i][1];
  card.style.setProperty('--r', r); card.style.transform = `rotate(${r})`;
  card.classList.remove('flip'); void card.offsetWidth; card.classList.add('flip');
}));

/* ===== fecho ===== */
const close = $('#marcar');
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { $('.draw', close).classList.add('go'); o.disconnect(); } }), { threshold: .4 }).observe(close);
if (hover && !reduce) close.addEventListener('pointermove', e => {
  const r = close.getBoundingClientRect();
  close.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  close.style.setProperty('--my', (e.clientY - r.top) + 'px');
});

/* ===== pedido por WhatsApp ===== */
const book = $('#book'), sel = $('#bk-service'), msg = $('#bk-msg'), send = $('#bk-send'), scrim = $('[data-scrim]');
const menu = $('#menu'), mbtn = $('[data-open-menu]');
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
let returnTo = null;
function openBook(v) {
  if (!v) v = lastService?.id || 'ainda';
  sel.value = v; if (sel.value !== v) sel.value = 'ainda';
  if (!edited) msg.value = template(sel.value);
  syncLink();
  if (!menu.hidden) toggleMenu(false);
  returnTo = document.activeElement;
  book.hidden = false; scrim.hidden = false;
  document.body.classList.add('locked'); document.documentElement.style.overflow = 'hidden';
  requestAnimationFrame(() => { book.classList.add('open'); scrim.classList.add('open'); });
  setTimeout(() => $('.x', book).focus({ preventScroll: true }), 60);
}
function closeBook() {
  if (book.hidden) return;
  book.classList.remove('open'); scrim.classList.remove('open');
  document.body.classList.remove('locked'); document.documentElement.style.overflow = '';
  setTimeout(() => { if (!book.classList.contains('open')) { book.hidden = true; scrim.hidden = true; } }, reduce ? 0 : 560);
  returnTo?.focus?.({ preventScroll: true });
}
scrim.addEventListener('click', closeBook);
$$('[data-close]').forEach(b => b.addEventListener('click', closeBook));
$('#book-form').addEventListener('submit', e => e.preventDefault());
msg.value = template('ainda'); syncLink();
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!book.hidden) closeBook(); else if (!menu.hidden) toggleMenu(false); }
  if (e.key === 'Tab' && !book.hidden) {
    const f = $$('button,a[href],select,textarea', book).filter(x => x.offsetParent !== null);
    if (e.shiftKey && document.activeElement === f[0]) { f.at(-1).focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { f[0].focus(); e.preventDefault(); }
  }
});
document.addEventListener('click', e => {
  const acc = e.target.closest('.acc button');
  if (acc) acc.setAttribute('aria-expanded', acc.getAttribute('aria-expanded') !== 'true');
  const bk = e.target.closest('[data-book]'); if (bk) { e.preventDefault(); openBook(bk.dataset.book); }
  const sc = e.target.closest('[data-scroll]');
  if (sc) { e.preventDefault(); $(sc.dataset.scroll)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
});

/* ===== menu ===== */
function toggleMenu(open) {
  mbtn.setAttribute('aria-expanded', open);
  if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); head.dataset.tone = 'dark'; }
  else { menu.classList.remove('open'); setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, reduce ? 0 : 350); }
}
mbtn.addEventListener('click', () => toggleMenu(menu.hidden));
$$('a', menu).forEach(a => a.addEventListener('click', () => toggleMenu(false)));

/* ===== pré-visualização que segue o cursor (listas de cuidados) ===== */
const pv = $('.preview'), pvImg = $('img', pv);
if (hover && anim) {
  const qx = G.quickTo(pv, 'x', { duration: .55, ease: 'power3' }), qy = G.quickTo(pv, 'y', { duration: .55, ease: 'power3' });
  const qr = G.quickTo(pv, 'rotation', { duration: .8, ease: 'power3' });
  let px = 0;
  addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); qr(Math.max(-8, Math.min(8, (e.clientX - px) * .6))); px = e.clientX; }, { passive: true });
  document.addEventListener('pointerover', e => {
    const a = e.target.closest('[data-preview]');
    if (!a) return;
    if (!pvImg.src.endsWith(a.dataset.preview)) pvImg.src = 'assets/img/' + a.dataset.preview;
    pv.classList.add('on');
  });
  document.addEventListener('pointerout', e => { const a = e.target.closest('[data-preview]'); if (a && !a.contains(e.relatedTarget)) pv.classList.remove('on'); });
  addEventListener('scroll', () => pv.classList.remove('on'), { passive: true });
}

/* ===== animações com GSAP + ScrollTrigger ===== */
function splitWords(el) {
  if (el.dataset.split) return $$('.w > span', el);
  el.dataset.split = 1;
  el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');
  return $$('.w > span', el);
}
function animate(root) {
  if (!anim) return;
  // títulos: palavras sobem da linha (stagger curto, saída forte)
  $$('.split', root).forEach(h => {
    const w = splitWords(h);
    G.from(w, { yPercent: 110, rotate: 4, duration: .9, ease: 'expo.out', stagger: .045,
      scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });
  // fotografias: cortina que abre de baixo e imagem que assenta
  $$('.rv', root).forEach(fr => {
    const img = $('img', fr);
    G.timeline({ scrollTrigger: { trigger: fr, start: 'top 85%', once: true } })
      .fromTo(fr, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' })
      .from(img, { scale: 1.3, duration: 1.8, ease: 'expo.out' }, '<.15');
  });
  // parallax dentro da moldura
  $$('img[data-px], [data-px-wrap] > img', root).forEach(img => {
    const fit = img.offsetHeight <= img.parentElement.offsetHeight * 1.05;   // sem margem extra: aproxima um pouco
    G.fromTo(img, { yPercent: -7, scale: fit ? 1.16 : 1 }, { yPercent: 7, scale: fit ? 1.16 : 1, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // galerias: cartões entram em leque e mudam de escala com o scroll
  $$('.gal', root).forEach(g => {
    const items = $$('.gal-item', g);
    G.from(items, { y: 80, rotate: i => (i % 2 ? 3 : -3), opacity: 0, duration: 1, ease: 'expo.out', stagger: .07,
      scrollTrigger: { trigger: g, start: 'top 80%', once: true } });
  });
  // citação: as palavras acendem-se com o scroll
  $$('.glow-words', root).forEach(q => {
    const w = splitWords(q);
    G.fromTo(w, { opacity: .16 }, { opacity: 1, ease: 'none', stagger: .1,
      scrollTrigger: { trigger: q, start: 'top 75%', end: 'bottom 45%', scrub: true } });
  });
  // linha do tempo do cuidado desenha-se com o scroll
  $$('.timeline', root).forEach(t => {
    const line = $('.tl-line i', t), steps = $$('.tl-step', t);
    G.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: t, start: 'top 70%', end: 'bottom 60%', scrub: true,
        onUpdate: s => steps.forEach((st, i) => st.classList.toggle('lit', s.progress >= i / steps.length + .02)) } });
  });
  // cartões de outros cuidados
  $$('.more-grid', root).forEach(g => G.from($$('.mcard', g), { y: 60, opacity: 0, duration: .9, ease: 'expo.out', stagger: .08,
    scrollTrigger: { trigger: g, start: 'top 85%', once: true } }));
}
function animateHome() {
  if (!anim) return;
  // hero: ao sair, a foto aproxima-se e o texto afasta-se
  G.to('.hero-media img', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  G.to('.hero-copy', { y: -80, opacity: .2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  // oval flutua e a órbita roda com o scroll
  G.fromTo('.pick-visual .oval', { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: pick, start: 'top bottom', end: 'bottom top', scrub: true } });
  G.fromTo('.orbit', { rotate: -6 }, { rotate: 6, ease: 'none', scrollTrigger: { trigger: pick, start: 'top bottom', end: 'bottom top', scrub: true } });
  G.from('.pick-names button', { yPercent: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: pick, start: 'top 70%', once: true } });
  // leque dos Stories: abre com o scroll
  const cards = $$('.fan-card');
  const mm = G.matchMedia();
  mm.add('(min-width: 901px)', () => {
    G.fromTo(cards, { x: i => (1.5 - i) * 210, rotate: 0, y: 40 },
      { x: 0, rotate: i => [-9, -3, 3, 9][i], y: i => [26, 0, 0, 26][i], ease: 'power2.out',
        scrollTrigger: { trigger: '.fan', start: 'top 85%', end: 'center 55%', scrub: .6 } });
  });
  mm.add('(max-width: 900px)', () => {
    G.from(cards, { y: 80, opacity: 0, rotate: i => (i % 2 ? 4 : -4), duration: 1, ease: 'expo.out', stagger: .08,
      scrollTrigger: { trigger: '.fan', start: 'top 85%', once: true } });
  });
}
animate($('#v-home')); animateHome();

/* ===== páginas de secção e de cuidado ===== */
const vHome = $('#v-home'), vPage = $('#v-page');
let pageCtx = null, current = 'home';
const img = (f, alt = '', cls = '') => `<img src="assets/img/${f}" alt="${esc(alt)}" ${cls} loading="lazy">`;
const crumbs = list => `<nav class="crumbs" aria-label="Caminho">${list.map(([t, h]) => h ? `<a href="${h}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`).join('<i aria-hidden="true">/</i>')}</nav>`;

function catPage(k) {
  const c = CATS[k], list = SERVICES.filter(s => s.cat === k), next = CATS[order[(order.indexOf(k) + 1) % 3]];
  const nk = order[(order.indexOf(k) + 1) % 3];
  return `
  <section class="cp-hero" data-tone="dark" aria-labelledby="pg-title">
    <div class="cp-hero-media rv">${img(c.hero, '', 'data-px')}</div>
    <div class="wrap cp-hero-copy">
      ${crumbs([['Início', '#topo'], [c.name]])}
      <p class="kicker">${c.n} · Cuidados de ${esc(c.name.toLowerCase())}</p>
      <h1 id="pg-title" class="split">${esc(c.title)}</h1>
      <p class="lead">${esc(c.intro)}</p>
      <div class="cp-actions"><button class="pill" type="button" data-scroll="#pg-lista">Ver os cuidados <b aria-hidden="true">↓</b></button>
      <button class="ulink" type="button" data-book="ainda">Ajude-me a escolher <b aria-hidden="true">→</b></button></div>
    </div>
  </section>
  <section class="cp-list" id="pg-lista" data-tone="light" aria-labelledby="pg-lista-t">
    <div class="wrap">
      <p class="kicker">Escolha o cuidado</p>
      <h2 id="pg-lista-t" class="split">Cuidados de ${esc(c.name.toLowerCase())}</h2>
      <ol class="rows" role="list">${list.map((s, i) => `
        <li><a class="row" href="#${route(s)}" data-preview="${s.img}">
          <small>0${i + 1}</small><span class="row-name">${esc(s.name)}</span><span class="row-lead">${esc(s.lead)}</span><em aria-hidden="true">→</em>
          <span class="row-thumb">${img(s.img)}</span></a></li>`).join('')}
      </ol>
    </div>
  </section>
  <section class="cp-quote" data-tone="dark" aria-label="Pergunta da Aline">
    <div class="wrap"><p class="glow-words">${esc(c.quote)}</p><p class="quote-by">Aline Rodrigues</p></div>
  </section>
  <section class="cp-gallery" data-tone="light" aria-labelledby="pg-gal-t">
    <div class="wrap">
      <p class="kicker">Da campanha</p>
      <h2 id="pg-gal-t" class="split">${esc(c.name)} em imagens</h2>
      <div class="gal">${c.gallery.map((f, i) => { const ig = f.startsWith('ig-');   // publicações com texto: mostrar inteiras
        return `<figure class="gal-item g${i}${ig ? ' ig' : ''}"><div class="rv">${img(f, ig ? `Publicação da campanha no Instagram (${c.name})` : `${c.name}, imagem ilustrativa`, ig ? '' : 'data-px')}</div></figure>`; }).join('')}</div>
    </div>
  </section>
  <a class="cp-next" href="#${nk}" data-tone="dark" aria-label="Seguinte: ${esc(next.name)}">
    <span class="cp-next-media">${img(next.hero)}</span>
    <span class="wrap cp-next-copy"><small class="kicker">Seguinte</small><span class="cp-next-name">${esc(next.name)} <b aria-hidden="true">→</b></span></span>
  </a>`;
}
function svcPage(s) {
  const c = CATS[s.cat], sibs = SERVICES.filter(x => x.cat === s.cat && x !== s), i = SERVICES.indexOf(s);
  const prev = SERVICES[(i - 1 + SERVICES.length) % SERVICES.length], next = SERVICES[(i + 1) % SERVICES.length];
  const qa = [s.faq, PRICE, HOLD];
  return `
  <section class="sp-hero" data-tone="light" aria-labelledby="pg-title">
    <div class="wrap sp-hero-grid">
      <div class="sp-hero-copy">
        ${crumbs([['Início', '#topo'], [c.name, '#' + s.cat], [s.name]])}
        <p class="kicker">${c.n} · ${esc(c.name)}</p>
        <h1 id="pg-title" class="split">${esc(s.name)}</h1>
        <p class="lead">${esc(s.lead)}</p>
        <div class="cp-actions"><button class="pill pill-dark" type="button" data-book="${s.id}">Pedir horário <b aria-hidden="true">→</b></button>
        <button class="ulink" type="button" data-book="duvida">Tenho uma dúvida <b aria-hidden="true">→</b></button></div>
      </div>
      <div class="sp-hero-media rv">${img(s.img, `${s.name}, imagem ilustrativa`, 'data-px')}</div>
    </div>
  </section>
  <section class="sp-detail" data-tone="dark" aria-labelledby="pg-como">
    <div class="wrap sp-detail-grid">
      <div>
        <p class="kicker">Para quem é</p>
        <ul class="who" role="list">${s.who.map(w => `<li><i aria-hidden="true"></i>${esc(w)}</li>`).join('')}</ul>
      </div>
      <div>
        <h2 id="pg-como" class="split">Como decorre</h2>
        <ol class="timeline" role="list"><span class="tl-line" aria-hidden="true"><i></i></span>${s.steps.map(([t, d], n) => `
          <li class="tl-step"><small>0${n + 1}</small><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
      </div>
    </div>
  </section>
  <section class="sp-faq" data-tone="light" aria-labelledby="pg-faq">
    <div class="wrap sp-faq-grid">
      <div>
        <p class="kicker">Antes de marcar</p>
        <h2 id="pg-faq" class="split">Perguntas sobre ${esc(s.name.toLowerCase())}</h2>
        <div class="accs">${qa.map((q, n) => `
          <div class="acc"><button type="button" aria-expanded="${n === 0}" aria-controls="pacc-${n}" id="paccb-${n}">${esc(q[0])}<i aria-hidden="true">+</i></button>
          <div class="acc-panel" id="pacc-${n}" role="region" aria-labelledby="paccb-${n}"><div><p>${esc(q[1])}</p></div></div></div>`).join('')}</div>
      </div>
      <aside class="card after-card" aria-label="Depois da sessão">
        <svg class="card-mark" aria-hidden="true"><use href="#mono"/></svg>
        <h3>Depois da sessão</h3><p>${esc(s.after)}</p>
      </aside>
    </div>
  </section>
  <section class="sp-more" data-tone="dark" aria-labelledby="pg-more">
    <div class="wrap">
      <p class="kicker">Ainda em ${esc(c.name.toLowerCase())}</p>
      <h2 id="pg-more" class="split">Outros cuidados</h2>
      <div class="more-grid">${sibs.map(x => `
        <a class="mcard" href="#${route(x)}"><span class="mcard-media">${img(x.img)}</span><span class="mcard-name">${esc(x.name)} <b aria-hidden="true">→</b></span><span class="mcard-lead">${esc(x.lead)}</span></a>`).join('')}
        <a class="mcard mcard-cat" href="#${s.cat}"><span class="mcard-media">${img(c.hero)}</span><span class="mcard-name">Todos os cuidados de ${esc(c.name.toLowerCase())} <b aria-hidden="true">→</b></span></a>
      </div>
      <nav class="pn" aria-label="Outros cuidados">
        <a href="#${route(prev)}"><small>Anterior</small>${esc(prev.name)}</a>
        <a href="#${route(next)}"><small>Seguinte</small>${esc(next.name)}</a>
      </nav>
    </div>
  </section>
  <div class="sticky-book"><button class="pill pill-dark" type="button" data-book="${s.id}">Pedir horário: ${esc(s.name)} <b aria-hidden="true">→</b></button></div>`;
}

function resolve(h) {
  if (CATS[h]) return { kind: 'cat', key: h, title: `Cuidados de ${CATS[h].name.toLowerCase()} · Aline Rodrigues` };
  const s = SERVICES.find(x => route(x) === h);
  if (s) return { kind: 'svc', key: h, s, title: `${s.name} · Aline Rodrigues` };
  return { kind: 'home', key: 'home', anchor: h };
}
const curtain = $('.curtain');
function swap(r) {
  pageCtx?.revert(); pageCtx = null;
  if (r.kind === 'home') {
    vPage.hidden = true; vPage.innerHTML = ''; vHome.hidden = false;
    document.title = 'Aline Rodrigues · Estética e bem-estar';
  } else {
    vHome.hidden = true; vPage.hidden = false;
    vPage.innerHTML = r.kind === 'cat' ? catPage(r.key) : svcPage(r.s);
    document.body.dataset.page = r.kind;
    if (r.kind === 'svc') lastService = r.s;
    document.title = r.title;
    watchTone(vPage);
  }
  if (r.kind === 'home') delete document.body.dataset.page;
  scrollTo({ top: 0, behavior: 'instant' });            // antes de criar os gatilhos novos
  if (r.kind !== 'home' && anim) pageCtx = G.context(() => animate(vPage), vPage);
  ST?.refresh();
  const target = r.anchor && document.getElementById(r.anchor);
  if (target) target.scrollIntoView({ behavior: 'instant' });
  if (r.kind !== 'home') $('#pg-title')?.focus?.({ preventScroll: true });
}
let busy = false;
function go(first) {
  const h = decodeURIComponent(location.hash.slice(1));
  const r = resolve(h);
  const same = r.kind === 'home' && current === 'home';
  if (same) return;                       // âncora dentro da página inicial: o navegador trata do scroll
  current = r.kind === 'home' ? 'home' : r.key;
  if (first || !anim) { swap(r); if (first && r.kind !== 'home' && anim) G.from(vPage, { opacity: 0, duration: .6 }); return; }
  if (busy) { swap(r); return; }
  busy = true;
  const draw = $('.draw', curtain);
  G.timeline({ onComplete: () => { busy = false; } })
    .set(curtain, { visibility: 'visible' })
    .fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: .6, ease: 'expo.inOut' })
    .add(() => { draw.classList.remove('go'); void draw.offsetWidth; draw.classList.add('go'); swap(r); })
    .to({}, { duration: .55 })
    .to(curtain, { yPercent: -100, duration: .7, ease: 'expo.inOut' })
    .set(curtain, { visibility: 'hidden' });
}
$$('#pg-title').forEach(x => x.setAttribute('tabindex', '-1'));
addEventListener('hashchange', () => go(false));
go(true);

/* ===== entrada ===== */
requestAnimationFrame(() => requestAnimationFrame(() => {
  document.body.classList.add('ready');
  $('.brand .draw')?.classList.add('go');
}));
}

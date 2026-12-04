/* ==========================================================
   Clínica Estímulos — interações
   ========================================================== */

// >>> Troque pelo número oficial da clínica (DDI + DDD + número, só dígitos)
const WHATSAPP_NUMBER = '5500000000000';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- header ---------- */
const header = $('.top');
const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 30);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const burger = $('.burger'), nav = $('.nav');
burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') !== 'true';
  burger.setAttribute('aria-expanded', open);
  nav.classList.toggle('is-open', open);
});
$$('.nav a').forEach(a => a.addEventListener('click', () => { burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }));

/* ---------- hero: sinapses ---------- */
(() => {
  const vis = $('.hero__visual'), svg = $('#synapses'), allChips = $$('.chip', vis);
  let chips = allChips;
  const NS = 'http://www.w3.org/2000/svg';
  let paths = [], hub;

  function build() {
    svg.innerHTML = '';
    chips = allChips.filter(c => getComputedStyle(c).display !== 'none'); // no celular alguns chips ficam ocultos
    const r = vis.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    const hx = r.width * 0.53, hy = r.height * 0.5, vw = document.documentElement.clientWidth;
    paths = chips.map((c, i) => {
      // mantém o chip dentro da tela em qualquer largura
      const half = c.offsetWidth / 2, min = half + 10 - r.left, max = vw - 10 - half - r.left;
      const cx = Math.min(Math.max(parseFloat(c.dataset.x) / 100 * r.width, min), max), cy = parseFloat(c.dataset.y) / 100 * r.height;
      c.style.left = cx + 'px'; c.style.top = cy + 'px';
      const mx = (hx + cx) / 2 + (i % 2 ? 1 : -1) * r.width * 0.08, my = (hy + cy) / 2 + (i % 2 ? -1 : 1) * r.height * 0.06;
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${hx},${hy} Q${mx},${my} ${cx},${cy}`);
      svg.appendChild(p);
      return { el: p, len: p.getTotalLength(), chip: c };
    });
    hub = document.createElementNS(NS, 'circle');
    hub.setAttribute('cx', hx); hub.setAttribute('cy', hy); hub.setAttribute('r', 9); hub.setAttribute('class', 'hub');
    svg.appendChild(hub);
  }
  build(); document.fonts && document.fonts.ready.then(build);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });

  // sequência de entrada
  addEventListener('load', () => document.body.classList.add('is-loaded'));
  setTimeout(() => document.body.classList.add('is-loaded'), 900);
  chips.forEach((c, i) => setTimeout(() => c.classList.add('is-in'), 500 + i * 140));

  if (reduced) return;
  // pulsos viajando do centro para cada função cognitiva
  function fire() {
    if (!paths.length) return;
    const p = paths[Math.floor(Math.random() * paths.length)];
    const dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('r', 4.5); dot.setAttribute('class', 'pulse');
    svg.insertBefore(dot, hub);
    const t0 = performance.now(), dur = 1100;
    (function step(t) {
      const k = Math.min((t - t0) / dur, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const pt = p.el.getPointAtLength(e * p.len);
      dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
      if (k < 1) requestAnimationFrame(step);
      else { dot.remove(); p.chip.classList.add('is-fire'); setTimeout(() => p.chip.classList.remove('is-fire'), 700); }
    })(t0);
  }
  setTimeout(() => { fire(); setInterval(() => { if (!document.hidden) fire(); }, 900); }, 1600);
})();

/* ---------- fases da vida (tabs) ---------- */
(() => {
  const tabs = $$('.phases__tabs [role=tab]'), ink = $('.phases__ink');
  function move(t) { ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translateX(${t.offsetLeft - 6}px)`; }
  function select(t) {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      const panel = $('#' + x.getAttribute('aria-controls'));
      panel.hidden = !on; panel.classList.toggle('is-active', on);
    });
    move(t);
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); select(n);
      }
    });
  });
  const init = () => move(tabs.find(t => t.getAttribute('aria-selected') === 'true'));
  init(); addEventListener('resize', init); document.fonts && document.fonts.ready.then(init);
})();

/* ---------- tratamentos ---------- */
(() => {
  const items = $$('.tr'), float = $('.treat__float'), fimg = $('img', float);
  items.forEach(li => {
    const btn = $('.tr__row', li);
    btn.addEventListener('click', () => {
      const open = !li.classList.contains('is-open');
      items.forEach(o => { o.classList.remove('is-open'); $('.tr__row', o).setAttribute('aria-expanded', 'false'); });
      li.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open);
    });
  });
  if (!matchMedia('(pointer:fine)').matches || reduced) return;
  let x = 0, y = 0, cx = 0, cy = 0, raf;
  const loop = () => { cx += (x - cx) * .16; cy += (y - cy) * .16; float.style.left = cx + 'px'; float.style.top = cy + 'px'; raf = requestAnimationFrame(loop); };
  items.forEach(li => {
    const row = $('.tr__row', li);
    row.addEventListener('mouseenter', e => {
      if (li.classList.contains('is-open')) return;
      fimg.src = li.dataset.img; x = cx = e.clientX + 150; y = cy = e.clientY;
      float.classList.add('is-on'); cancelAnimationFrame(raf); loop();
    });
    row.addEventListener('mousemove', e => { x = e.clientX + 150; y = e.clientY; });
    row.addEventListener('mouseleave', () => { float.classList.remove('is-on'); setTimeout(() => cancelAnimationFrame(raf), 400); });
    row.addEventListener('click', () => float.classList.remove('is-on'));
  });
  addEventListener('scroll', () => float.classList.remove('is-on'), { passive: true });
})();

/* ---------- jogo de atenção (efeito Stroop) ---------- */
(() => {
  const COLORS = { azul: 'var(--g-blue)', laranja: 'var(--g-orange)', verde: 'var(--g-green)', roxo: 'var(--g-purple)' };
  const names = Object.keys(COLORS), DURATION = 20000;
  const word = $('#g-word'), intro = $('#g-intro'), end = $('#g-end'), keys = $$('#g-keys button');
  const hitEl = $('#g-hit'), missEl = $('#g-miss'), bar = $('#g-time'), screen = $('.game__screen');
  let ink, hit, miss, times, shown, t0, timer, running = false;

  function next() {
    const w = names[Math.floor(Math.random() * 4)];
    let c; do { c = names[Math.floor(Math.random() * 4)]; } while (c === w && Math.random() < .8);
    ink = c; word.textContent = w.toUpperCase(); word.style.color = COLORS[c];
    word.classList.remove('pop'); void word.offsetWidth; word.classList.add('pop');
    shown = performance.now();
  }
  function start() {
    hit = miss = 0; times = []; hitEl.textContent = missEl.textContent = 0;
    intro.hidden = true; end.hidden = true; word.hidden = false;
    keys.forEach(k => k.disabled = false); running = true; t0 = performance.now(); next(); keys[0].focus({ preventScroll: true });
    (function tick() {
      const k = 1 - (performance.now() - t0) / DURATION;
      bar.style.transform = `scaleX(${Math.max(k, 0)})`;
      if (k <= 0) return finish();
      timer = requestAnimationFrame(tick);
    })();
  }
  function finish() {
    running = false; cancelAnimationFrame(timer);
    keys.forEach(k => k.disabled = true); word.hidden = true; end.hidden = false;
    const total = hit + miss, avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
    const acc = total ? Math.round(hit / total * 100) : 0;
    $('#g-score').textContent = `${hit} acertos`;
    $('#g-text').textContent = total
      ? `${acc}% de precisão, com ${avg} ms em média por resposta. Cada vez que você ignorou a palavra para ver a cor, seu cérebro exercitou o controle inibitório.`
      : 'Sem respostas desta vez. Que tal tentar de novo?';
  }
  keys.forEach(k => k.addEventListener('click', () => {
    if (!running) return;
    const ok = k.dataset.c === ink;
    ok ? hit++ : miss++;
    if (ok) times.push(performance.now() - shown);
    hitEl.textContent = hit; missEl.textContent = miss;
    screen.classList.remove('ok', 'no'); void screen.offsetWidth; screen.classList.add(ok ? 'ok' : 'no');
    setTimeout(() => screen.classList.remove('ok', 'no'), 260);
    next();
  }));
  $('#g-start').addEventListener('click', start);
  $('#g-again').addEventListener('click', start);
})();

/* ---------- jornada: linha que se desenha com a rolagem ---------- */
(() => {
  const ol = $('#steps'), svg = $('.steps__line', ol), path = $('#steps-path'), steps = $$('.step', ol);
  let len = 0;
  function build() {
    const r = ol.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${r.width} 60`);
    const pts = steps.map(s => { const n = $('.step__n', s).getBoundingClientRect(); return [n.left - r.left + n.width / 2, n.top - r.top + n.height / 2]; });
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2, w = i % 2 ? -22 : 22;
      d += ` Q${mx},${y0 + w} ${x1},${y1}`;
    }
    path.setAttribute('d', d); len = path.getTotalLength();
    path.style.strokeDasharray = len; update();
  }
  function update() {
    const r = ol.getBoundingClientRect(), vh = innerHeight;
    const k = Math.min(Math.max((vh * .85 - r.top) / (vh * .55), 0), 1);
    if (len) path.style.strokeDashoffset = len * (1 - k);
    steps.forEach((s, i) => s.classList.toggle('is-lit', k >= i / (steps.length - 1) - .02 || (innerWidth <= 1080 && s.getBoundingClientRect().top < vh * .8)));
  }
  build(); addEventListener('resize', build); addEventListener('scroll', update, { passive: true });
  document.fonts && document.fonts.ready.then(build);
})();

/* ---------- CTA final: rede de neurônios ---------- */
(() => {
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W, H, pts = [], vis = false, dpr = Math.min(devicePixelRatio || 1, 2);
  function size() {
    W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(W * H / 16000);
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, s: Math.random() < .12 }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      if (!reduced) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1; }
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) { ctx.strokeStyle = `rgba(150,170,240,${(1 - d / 130) * .35})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.fillStyle = a.s ? '#F08A24' : 'rgba(214,221,247,.75)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.s ? 3 : 2, 0, 7); ctx.fill();
    }
    if (vis && !reduced) requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) draw(); }).observe(cv);
})();

/* ==========================================================
   FORMULÁRIO DE QUALIFICAÇÃO -> WHATSAPP
   ========================================================== */
(() => {
  const flow = $('#flow'), form = $('#flow-form'), steps = $$('.fstep', form), nodes = $$('#nodes li');
  const bar = $('#flow-bar'), done = $('#done'), err = $('#f-err');
  const nome = $('#f-nome'), tel = $('#f-tel'), seg = $('#f-periodo');
  const data = {}; let cur = 0, lastFocus = null, waUrl = '#';

  function render(dir = 1) {
    steps.forEach((s, i) => { s.classList.toggle('is-on', i === cur); s.classList.toggle('is-back', i === cur && dir < 0); });
    nodes.forEach((n, i) => { n.classList.toggle('is-current', i === cur); });
    $('#flow-steplabel').textContent = `Etapa ${cur + 1} de ${steps.length}: ${$('b', nodes[cur]).textContent}`;
    bar.style.width = (cur / steps.length * 100) + '%';
    const q = $('.fstep__q', steps[cur]); q.id = 'flow-q';
    steps.forEach((s, i) => { if (i !== cur) $('.fstep__q', s).removeAttribute('id'); });
    const first = $('.opt, .tag, input', steps[cur]);
    setTimeout(() => first && first.focus({ preventScroll: true }), 60);
  }
  function mark(i, label) {
    const n = nodes[i]; n.classList.add('is-done'); $('span', n).textContent = label;
  }
  function go(i, dir = 1) { cur = i; render(dir); }

  // escolha única: avança sozinho
  $$('.fstep[data-type=single]').forEach(fs => {
    const i = +fs.dataset.step;
    $$('.opt', fs).forEach(o => o.addEventListener('click', e => {
      $$('.opt', fs).forEach(x => x.classList.remove('is-sel'));
      const r = o.getBoundingClientRect();
      o.style.setProperty('--mx', (e.clientX ? e.clientX - r.left : r.width / 2) + 'px');
      o.style.setProperty('--my', (e.clientY ? e.clientY - r.top : r.height / 2) + 'px');
      o.classList.add('is-sel');
      data[fs.dataset.key] = o.dataset.v; mark(i, o.dataset.v);
      setTimeout(() => go(i + 1), 420);
    }));
  });

  // múltipla escolha
  const multi = $('.fstep[data-type=multi]'), nextBtn = $('[data-next]', multi);
  $$('.tag', multi).forEach(t => t.addEventListener('click', () => {
    t.classList.toggle('is-sel'); t.setAttribute('aria-pressed', t.classList.contains('is-sel'));
    nextBtn.disabled = !$$('.tag.is-sel', multi).length;
  }));
  nextBtn.addEventListener('click', () => {
    const v = $$('.tag.is-sel', multi).map(t => t.dataset.v);
    data.motivo = v; mark(+multi.dataset.step, v.join(', ')); go(+multi.dataset.step + 1);
  });

  $$('[data-back]', form).forEach(b => b.addEventListener('click', () => go(Math.max(cur - 1, 0), -1)));

  // período
  $$('button', seg).forEach(b => b.addEventListener('click', () => { $$('button', seg).forEach(x => x.classList.remove('is-on')); b.classList.add('is-on'); }));

  // máscara de telefone
  tel.addEventListener('input', () => {
    let d = tel.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 6) tel.value = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    else if (d.length > 2) tel.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else tel.value = d.length ? `(${d}` : '';
    tel.classList.remove('is-bad');
  });
  nome.addEventListener('input', () => nome.classList.remove('is-bad'));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const n = nome.value.trim(), t = tel.value.replace(/\D/g, '');
    err.textContent = '';
    if (n.length < 2) { nome.classList.add('is-bad'); err.textContent = 'Digite seu nome para continuarmos.'; nome.focus(); return; }
    if (t.length < 10) { tel.classList.add('is-bad'); err.textContent = 'Confira o WhatsApp com DDD, por exemplo (11) 98765-4321.'; tel.focus(); return; }
    data.nome = n; data.tel = tel.value; data.periodo = $('.is-on', seg).dataset.v;
    mark(5, n);
    bar.style.width = '100%';

    const msg = [
      `Olá, Clínica Estímulos! Meu nome é ${data.nome} e gostaria de agendar uma conversa.`,
      ``,
      `• Atendimento: ${data.paraQuem}`,
      `• Fase da vida: ${data.fase}`,
      `• O que motivou a busca: ${(data.motivo || []).join(', ')}`,
      `• Diagnóstico/encaminhamento: ${data.historico}`,
      `• Formato preferido: ${data.formato}`,
      `• Melhor período para retorno: ${data.periodo}`,
      `• Meu WhatsApp: ${data.tel}`
    ].join('\n');
    waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    $('#done-wa').href = waUrl;
    $('#done-title').textContent = `Tudo certo, ${data.nome.split(' ')[0]}!`;

    $('#flow-steplabel').textContent = 'Tudo pronto';
    form.hidden = true; done.hidden = false; $('#done-wa').focus({ preventScroll: true });
    window.open(waUrl, '_blank', 'noopener');
  });

  function reset() {
    Object.keys(data).forEach(k => delete data[k]);
    $$('.is-sel', form).forEach(x => x.classList.remove('is-sel'));
    $$('.tag', form).forEach(x => x.setAttribute('aria-pressed', 'false'));
    nextBtn.disabled = true; nome.value = ''; tel.value = ''; err.textContent = '';
    nodes.forEach(n => { n.classList.remove('is-done'); $('span', n).textContent = 'aguardando'; });
    form.hidden = false; done.hidden = true; go(0);
  }
  $('#done-redo').addEventListener('click', reset);

  function open() {
    lastFocus = document.activeElement;
    flow.hidden = false; flow.classList.remove('is-closing');
    document.documentElement.style.overflow = 'hidden';
    if (!done.hidden) { $('#done-wa').focus(); } else render();
  }
  function close() {
    flow.classList.add('is-closing');
    setTimeout(() => { flow.hidden = true; flow.classList.remove('is-closing'); document.documentElement.style.overflow = ''; lastFocus && lastFocus.focus({ preventScroll: true }); }, 280);
  }
  $$('[data-open-flow]').forEach(b => b.addEventListener('click', open));
  $$('[data-close-flow]').forEach(b => b.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if (flow.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // prende o foco no popup
      const f = $$('button:not([disabled]), a[href], input', $('.flow__card')).filter(x => x.offsetParent !== null);
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();

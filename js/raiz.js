/* Raiz Dourada: WhatsApp com mensagem pronta, entradas, barra fixa e lembrete de datas */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LOJA1 = '5511959962071';

  // todo link do WhatsApp ganha a mensagem pronta e abre em nova aba
  $$('a[href^="https://wa.me/"]').forEach(a => {
    if (a.dataset.msg) a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent(a.dataset.msg);
    a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', () => (window.dataLayer = window.dataLayer || []).push({ event: 'clique_whatsapp', origem: (a.textContent || 'flutuante').trim().slice(0, 40) }));
  });

  // entradas ao rolar (base.css: .js .rv → .ver)
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ver'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  // barra fixa no celular depois do topo
  const barra = $('#barra'), heroi = $('.heroi');
  const mostra = () => barra.classList.toggle('ver', heroi.getBoundingClientRect().bottom < 0);
  addEventListener('scroll', mostra, { passive: true }); mostra();

  // lembrete de datas
  const oc = $('#ocasiao'), qd = $('#quando'), ap = $('#apelido'), sn = $('#seunome');
  const aviso = $('#avisoData'), dias = $('#dias'), diasTxt = $('#diasTxt'), msg = $('#msgTexto'), diaMsg = $('#diaMsg'), balao = $('#balao');
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const ddmm = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  const ex = new Date(hoje); ex.setDate(ex.getDate() + 10); qd.value = iso(ex);
  const proxima = v => { if (!v) return null; const [, m, d] = v.split('-').map(Number); let a = new Date(hoje.getFullYear(), m - 1, d); if (a < hoje) a = new Date(hoje.getFullYear() + 1, m - 1, d); return a; };
  const frase = () => { const o = oc.value, a = ap.value.trim(); if (o === 'Dia das Mães' || o === 'Dia dos Namorados') return o; if (o === 'aniversário') return a ? `o aniversário de ${a}` : 'o aniversário de alguém especial'; if (o === 'outra data especial') return a ? `a data especial de ${a}` : 'a sua data especial'; if (a) return `o ${o} com ${a}`; return `o seu ${o}`; };
  function atualiza() {
    const alvo = proxima(qd.value); aviso.hidden = true; if (!alvo) { dias.textContent = '—'; diasTxt.textContent = 'escolha o dia'; return; }
    const n = Math.round((alvo - hoje) / 864e5), quem = sn.value.trim() || 'Lucas';
    dias.textContent = n === 0 ? 'Hoje' : n;
    diasTxt.textContent = n === 0 ? `hoje é ${frase()}` : `${n === 1 ? 'dia' : 'dias'} para ${frase()}`;
    const av = Math.min(10, n);
    diaMsg.textContent = av <= 0 ? 'no dia' : `${av} ${av === 1 ? 'dia' : 'dias'} antes · ${ddmm(alvo)}`;
    const quando = av <= 0 ? 'Hoje é' : (av === 1 ? 'Amanhã é' : `Daqui a ${av} dias é`);
    msg.textContent = `Oi, ${quem}! ${quando} ${frase()}. Quer que a gente prepare um presente? Separamos umas ideias para você.`;
    balao.classList.remove('novo'); void balao.offsetWidth; balao.classList.add('novo');
  }
  [oc, qd, ap, sn].forEach(el => el.addEventListener('input', atualiza)); atualiza();
  $('#ficha').addEventListener('submit', e => {
    e.preventDefault(); const alvo = proxima(qd.value); if (!alvo) { aviso.hidden = false; qd.focus(); return; }
    const a = ap.value.trim(), q = sn.value.trim();
    const t = `Olá! ${q ? `Sou ${q} e q` : 'Q'}uero que vocês me lembrem pelo WhatsApp: ${oc.value}${a ? ` (${a})` : ''}, dia ${ddmm(alvo)}. Autorizo receber esse lembrete.`;
    window.open(`https://wa.me/${LOJA1}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
    (window.dataLayer = window.dataLayer || []).push({ event: 'cadastro_data', ocasiao: oc.value });
  });
})();

/* filtros, quantidade de rosas e monte o seu presente */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const setMsg = (a, m) => { a.dataset.msg = m; a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent(m); };
  $$('.filtros button').forEach(b => b.addEventListener('click', () => {
    $$('.filtros button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const f = b.dataset.f;
    $$('.catalogo .produto').forEach(p => { p.hidden = !(f === 'todos' || (p.dataset.c || '').split(' ').includes(f)); if (!p.hidden) p.classList.add('ver'); });
  }));
  const pr = $('#pedirRosas');
  $$('.tamanhos button').forEach(b => b.addEventListener('click', () => {
    $$('.tamanhos button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    setMsg(pr, `Olá! Quero um buquê com ${b.dataset.q} rosas.`);
  }));
  $('#monteForm').addEventListener('submit', e => {
    e.preventDefault();
    const base = ($('input[name="base"]:checked') || {}).value || 'presente';
    const extras = $$('input[name="extra"]:checked').map(i => i.value);
    const cartao = $('#cartao').value.trim();
    let t = `Olá! Montei meu presente no site:\n• Base: ${base}`;
    if (extras.length) t += `\n• Acrescentar: ${extras.join(', ')}`;
    if (cartao) t += `\n• Cartão: "${cartao}"`;
    t += '\nPode me passar o valor e o horário de entrega?';
    window.open('https://wa.me/5511959962071?text=' + encodeURIComponent(t), '_blank', 'noopener');
    (window.dataLayer = window.dataLayer || []).push({ event: 'monte_presente', base });
  });
})();

/* vídeo: só baixa e toca quando chega perto da tela (sempre toca, mesmo com animações do sistema desligadas) */
(() => {
  const v = document.querySelector('video[data-src]'); if (!v) return;
  const liga = () => { if (!v.src) { v.src = v.dataset.src; } v.play().catch(() => {}); };
  if (!('IntersectionObserver' in window)) return liga();
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? liga() : v.pause()), { rootMargin: '200px 0px' }).observe(v);
})();

/* v5: emenda em degradê entre seções (cor da seção anterior desmancha na próxima) */
(() => {
  const blocos = [...document.querySelectorAll('section, aside.gancho, footer.rodape')].filter(b => !b.parentElement.closest('section, aside, footer'));
  const solida = el => { const c = getComputedStyle(el).backgroundColor, n = (c.match(/[\d.]+/g) || []).map(Number); return n.length >= 3 && (n.length < 4 || n[3] > 0.9) ? c : null; };
  for (let i = 1; i < blocos.length; i++) {
    const ant = solida(blocos[i - 1]), atual = blocos[i];
    if (!ant || ant === solida(atual)) continue;
    const pad = parseFloat(getComputedStyle(atual).paddingTop) || 0;
    const alt = Math.round(Math.min(90, Math.max(28, pad * .85)));
    const e = document.createElement('div');
    e.className = 'emenda'; e.setAttribute('aria-hidden', 'true');
    e.style.height = alt + 'px';
    e.style.background = `linear-gradient(${ant}, transparent)`;
    atual.prepend(e);
  }
})();

/* v5: rolagem suave com inércia (roda do mouse e links internos), independente das animações do sistema */
(() => {
  if (!matchMedia('(pointer: fine)').matches) return;
  let alvo = scrollY, atual = scrollY, rodando = false, t0 = 0;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const passo = t => {
    const dt = Math.min(64, t - (t0 || t)); t0 = t;
    atual += (alvo - atual) * (1 - Math.pow(0.9, dt / 16.67));
    if (Math.abs(alvo - atual) < 0.5) { atual = alvo; rodando = false; t0 = 0; }
    window.scrollTo(0, atual);
    if (rodando) requestAnimationFrame(passo);
  };
  const vai = y => { alvo = Math.max(0, Math.min(max(), y)); if (!rodando) { atual = scrollY; rodando = true; requestAnimationFrame(passo); } };
  const rolavel = el => { if (!(el instanceof Element)) return false; for (; el && el !== document.body; el = el.parentElement) { const s = getComputedStyle(el); if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight) return true; } return false; };
  addEventListener('wheel', ev => {
    if (ev.ctrlKey || ev.defaultPrevented || Math.abs(ev.deltaX) > Math.abs(ev.deltaY) || rolavel(ev.target)) return;
    ev.preventDefault();
    const d = ev.deltaMode === 1 ? ev.deltaY * 40 : ev.deltaMode === 2 ? ev.deltaY * innerHeight : ev.deltaY;
    vai((rodando ? alvo : scrollY) + d);
  }, { passive: false });
  addEventListener('scroll', () => { if (!rodando) { alvo = atual = scrollY; } }, { passive: true });
  document.addEventListener('click', ev => {
    const a = ev.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
    const el = document.querySelector(a.getAttribute('href')); if (!el) return;
    ev.preventDefault();
    vai(el.getBoundingClientRect().top + scrollY - 70);
    history.replaceState(null, '', a.getAttribute('href'));
  });
})();

/* v7: aquarelas nas laterais ao longo da página (Redouté, domínio público) */
(() => {
  // seção, flor, lado, altura (topo/meio/base), largura em px no PC, giro
  const mapa = [
    ['#presentes', 'peonia',   'd', 'top:6%',     330, -10],
    ['#monte',     'lirio',    'e', 'bottom:-8%', 210,  10],
    ['#casamentos','cha',      'd', 'top:18%',    300,   8],
    ['#avaliacoes','rosa-a',    'e', 'top:4%',     300, -12],
    ['#como',      'turbante', 'd', 'bottom:-4%', 330,  14],
    ['#video',     'tulipa',   'e', 'top:12%',    230,  -8],
    ['#lembrete',  'pink',     'd', 'top:8%',     300, -14],
    ['#lojas',     'rosa-a',   'e', 'bottom:-12%',290,  16],
    ['#duvidas',   'lirio',    'd', 'top:22%',    200,  -6],
    ['.final',     'rosa-b',   'e', 'top:-6%',    300, -18],
  ];
  mapa.forEach(([sel, flor, lado, pos, larg, giro]) => {
    const sec = document.querySelector(sel); if (!sec) return;
    const img = new Image();
    img.src = `fotos/aquarela-${flor}.webp`; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    img.className = `fl fl-lat fl-${lado}`; img.setAttribute('aria-hidden', 'true');
    const [k, v] = pos.split(':');
    img.style.cssText = `${k}:${v};--w:${larg}px;--r:${giro}deg;--sx:${lado === 'd' ? -1 : 1}`;
    sec.classList.add('com-flor');
    sec.prepend(img);
  });
})();

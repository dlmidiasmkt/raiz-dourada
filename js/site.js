/* Floricultura Raiz Dourada — comportamento do site (sem bibliotecas) */
(() => {
  document.body.classList.remove('sem-js');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LOJA1 = '5511959962071';
  const wa = (num, txt) => `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
  const abrir = url => window.open(url, '_blank', 'noopener');

  /* evento de clique no WhatsApp (pronto para GA4 / Pixel) */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-wa]');
    if (a) (window.dataLayer = window.dataLayer || []).push({ event: 'clique_whatsapp', origem: a.textContent.trim().slice(0, 40) });
  });

  /* entradas: cascata por seção */
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dist = calmo ? 10 : 28;
  const io = new IntersectionObserver(ents => {
    const novos = ents.filter(en => en.isIntersecting).map(en => en.target);
    novos.forEach((el, i) => {
      io.unobserve(el);
      if (el.getBoundingClientRect().top < 0) return; // já passou: não anima
      el.style.opacity = '0'; el.style.translate = `0 ${dist}px`;
      el.getBoundingClientRect();
      el.style.transition = `opacity ${calmo ? .5 : .8}s cubic-bezier(.2,.7,.1,1) ${Math.min(i, 6) * 80}ms, translate ${calmo ? .5 : .8}s cubic-bezier(.2,.7,.1,1) ${Math.min(i, 6) * 80}ms`;
      requestAnimationFrame(() => { el.style.opacity = ''; el.style.translate = ''; });
      setTimeout(() => { el.style.transition = ''; }, 1600);
    });
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
  $$('.rev').forEach(el => io.observe(el));

  /* herói: espécime que troca de foto, cor do campo e do palco */
  const fotos = $$('#campoHeroi img');
  const campo = $('#campoHeroi'), palco = $('#palco'), nome = $('#nomeHeroi'), fato = $('#fatoHeroi'), pontos = $('#pontos');
  let atual = 0, timer;
  fotos.forEach((img, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', img.dataset.nome);
    b.addEventListener('click', () => { mostra(i); reinicia(); });
    pontos.appendChild(b);
  });
  function mostra(i) {
    fotos[atual].classList.remove('on');
    atual = (i + fotos.length) % fotos.length;
    const f = fotos[atual];
    if (f.loading === 'lazy') f.loading = 'eager';
    f.classList.add('on');
    campo.style.background = f.dataset.campo;
    palco.style.background = f.dataset.palco;
    nome.textContent = f.dataset.nome; fato.textContent = f.dataset.fato;
    $$('button', pontos).forEach((b, k) => b.setAttribute('aria-current', k === atual ? 'true' : 'false'));
  }
  function reinicia() { clearInterval(timer); timer = setInterval(() => mostra(atual + 1), 3600); }
  fotos.slice(1).forEach(f => { const pre = new Image(); pre.src = f.src; });
  mostra(0); reinicia();
  palco.addEventListener('mouseenter', () => clearInterval(timer));
  palco.addEventListener('mouseleave', reinicia);
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(timer) : reinicia());

  /* catálogo: filtro e "pedir este" */
  $$('.filtros button').forEach(b => b.addEventListener('click', () => {
    $$('.filtros button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const f = b.dataset.f;
    $$('#lista .item').forEach(it => { it.hidden = !(f === 'todos' || it.dataset.c.split(' ').includes(f)); });
  }));
  $$('.pedir').forEach(a => {
    a.href = wa(LOJA1, `Olá! Vi no site e quero pedir: ${a.dataset.pedido}.`);
    a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('data-wa', '');
  });

  /* lembrete: o cartão da data */
  const oc = $('#ocasiao'), qd = $('#quando'), ap = $('#apelido'), sn = $('#seunome');
  const dias = $('#dias'), diasTxt = $('#diasTxt'), msg = $('#msgTexto'), diaMsg = $('#diaMsg');
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const exemplo = new Date(hoje); exemplo.setDate(exemplo.getDate() + 10); qd.value = iso(exemplo);
  function proxima(v) {
    if (!v) return null;
    const [, m, d] = v.split('-').map(Number);
    let alvo = new Date(hoje.getFullYear(), m - 1, d);
    if (alvo < hoje) alvo = new Date(hoje.getFullYear() + 1, m - 1, d);
    return alvo;
  }
  const ddmm = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  function frase() {
    const o = oc.value, a = ap.value.trim();
    if (o === 'Dia das Mães' || o === 'Dia dos Namorados') return o;
    if (o === 'aniversário' && a) return `o aniversário de ${a}`;
    if (a) return `o ${o} com ${a}`;
    return `o seu ${o}`;
  }
  function atualiza() {
    const alvo = proxima(qd.value);
    const n = alvo ? Math.round((alvo - hoje) / 864e5) : null;
    const quem = sn.value.trim() || 'Lucas';
    if (n === null) { dias.textContent = '—'; diasTxt.textContent = 'escolha o dia para ver quanto falta'; return; }
    dias.textContent = n === 0 ? 'Hoje' : n;
    diasTxt.textContent = n === 0 ? 'é o grande dia' : (n === 1 ? 'dia para ' : 'dias para ') + frase().replace(/^o /, 'o ');
    const aviso = Math.min(10, n);
    diaMsg.textContent = aviso <= 0 ? 'no dia' : `${aviso} ${aviso === 1 ? 'dia' : 'dias'} antes · ${ddmm(alvo)}`;
    const quando = aviso <= 0 ? 'Hoje é' : (aviso === 1 ? 'Amanhã é' : `Daqui a ${aviso} dias é`);
    msg.textContent = `Oi, ${quem}! ${quando} ${frase()}. Quer que a gente prepare algo especial? Separamos umas ideias para você.`;
    const b = msg.closest('.balao'); b.classList.remove('sai'); void b.offsetWidth; b.classList.add('sai');
  }
  [oc, qd, ap, sn].forEach(el => el.addEventListener('input', atualiza));
  atualiza();
  $('#cartaoData').addEventListener('submit', e => {
    e.preventDefault();
    const alvo = proxima(qd.value);
    if (!alvo) { qd.focus(); return; }
    const a = ap.value.trim(), quem = sn.value.trim();
    const t = `Olá! ${quem ? `Sou ${quem} e q` : 'Q'}uero que vocês me lembrem pelo WhatsApp: ${oc.value}${a ? ` (${a})` : ''}, dia ${ddmm(alvo)}. Autorizo receber esse lembrete.`;
    abrir(wa(LOJA1, t));
    (window.dataLayer = window.dataLayer || []).push({ event: 'cadastro_data', ocasiao: oc.value });
  });

  /* leque: as cartas vão sendo dadas conforme a rolagem */
  const leque = $('#porque'), cartas = $$('#mesa .carta');
  const rot = [-4, 3, -2, 4];
  const desktop = matchMedia('(min-width: 1101px)');
  function dar() {
    if (!desktop.matches) { cartas.forEach(c => { c.classList.remove('fora'); c.style.transform = ''; }); return; }
    const r = leque.getBoundingClientRect();
    const total = leque.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const n = Math.min(4, 1 + Math.floor(p * 4.2));
    cartas.forEach((c, i) => {
      if (i < n) { c.classList.remove('fora'); c.style.transform = `rotate(${rot[i]}deg)`; }
      else { c.classList.add('fora'); c.style.transform = ''; }
    });
  }
  addEventListener('scroll', dar, { passive: true });
  addEventListener('resize', dar);
  dar();

  /* cupom: monta o pedido e abre o WhatsApp da loja escolhida */
  $('#cupom').addEventListener('submit', e => {
    e.preventDefault();
    const oque = $('#o-que').value || 'quero ajuda para escolher';
    const v = $('#p-quando').value; const d = v ? ddmm(new Date(v + 'T12:00')) : 'a combinar';
    const bairro = $('#p-bairro').value.trim() || 'a combinar';
    const t = `Olá! Vim pelo site e quero fazer um pedido.\n• O quê: ${oque}\n• Para quando: ${d}\n• Entrega: ${bairro}`;
    abrir(wa($('#p-loja').value, t));
  });
})();

/* Vértice no celular: barra de baixo, menu, tabelas em cartões e faixas que passam para o lado. No computador não faz nada visível. */
(() => {
  'use strict';
  const D = document, B = D.body, cel = matchMedia('(max-width:760px)'), app = D.getElementById('app'), nav = D.querySelector('nav.top');
  const el = (t, c, h) => { const e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  /* ---------- menu do site ---------- */
  const lk = nav && nav.querySelector('.lk');
  if (lk) {
    const b = el('button', 'hamb', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>');
    b.type = 'button'; b.setAttribute('aria-label', 'Menu'); const poe = v => { nav.classList.toggle('ab', v); b.setAttribute('aria-expanded', String(v)); }; poe(false);
    b.onclick = () => poe(!nav.classList.contains('ab')); nav.append(b); lk.addEventListener('click', e => { if (e.target.closest('a')) poe(false); });
    D.addEventListener('click', e => { if (!e.target.closest('nav.top')) poe(false); }); D.addEventListener('keydown', e => { if (e.key === 'Escape') poe(false); });
  }
  /* ---------- pontos das faixas do site ---------- */
  const faixa = f => {
    if (f._pt) return; const n = () => f.querySelectorAll(':scope>article').length; if (n() < 2) return;
    const p = f._pt = el('div', 'pontos'); p.setAttribute('aria-hidden', 'true'); f.after(p);
    const des = () => { if (!cel.matches) { p.hidden = true; return; } p.hidden = false; const k = n(); if (p.children.length !== k) p.innerHTML = '<i></i>'.repeat(k); const fim = f.scrollWidth - f.clientWidth, i = fim > 0 ? Math.round(f.scrollLeft / fim * (k - 1)) : 0; [...p.children].forEach((x, j) => x.classList.toggle('on', j === i)); };
    f.addEventListener('scroll', () => requestAnimationFrame(des), { passive: true }); cel.addEventListener('change', des); des();
  };
  const faixas = () => D.querySelectorAll('#site .emp,#site .ent,#site .sv,#site .pk').forEach(faixa);
  faixas(); setTimeout(faixas, 1200);
  if (!app) return;
  /* ---------- barra de baixo do CRM ---------- */
  const G = {
    vendas: [['vendas', 'Vendas'], ['rentabilidade', 'Fechadas'], ['comercial', 'Métricas'], ['posvenda', 'Pós-venda'], ['cadastro', 'Clientes'], ['contratos', 'Contratos']],
    financeiro: [['financeiro', 'Resumo'], ['receber', 'A receber'], ['pagar', 'A pagar'], ['caixa', 'Fluxo de caixa'], ['custosfixos', 'Custos fixos'], ['precos', 'Precificação'], ['lucropacote', 'Lucro por pacote'], ['planejamento', 'Metas'], ['socios', 'Sócios'], ['simulador', 'Simulador']]
  };
  const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  const ab = el('nav', '', `<a href="#painel" data-g="painel">${ic('M4 13h6V4H4zM14 20h6V4h-6zM4 20h6v-3H4z')}Painel</a><a href="#vendas" data-g="vendas">${ic('M4 5h16l-6 8v6l-4-2v-4z')}Vendas</a><a href="#projetos" data-g="projetos">${ic('M5 6h14v14H5zM5 10h14M9 3v4M15 3v4')}Agenda</a><a href="#financeiro" data-g="financeiro">${ic('M4 7h16v12H4zM4 11h16M15 15h2')}Financeiro</a><button type="button" data-g="menu">${ic('M4 7h16M4 12h16M4 17h16')}Menu</button>`);
  ab.id = 'abas'; ab.setAttribute('aria-label', 'Telas principais'); B.append(ab);
  const menu = v => { B.classList.toggle('menu-ab', v); ab.lastChild.setAttribute('aria-expanded', String(v)); if (v) { const x = app.querySelector('.menu-fecha button'); if (x) x.focus(); } };
  ab.lastChild.onclick = () => menu(true);
  D.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  D.addEventListener('click', e => { if (!B.classList.contains('menu-ab')) return; if (e.target.closest('.side a, .side [data-a]:not([data-a=menuGrupo])') || !e.target.closest('.side,#abas')) menu(false); });
  addEventListener('hashchange', () => menu(false));
  const rota = () => { const a = app.querySelector('.side .sn a.on'); return a ? a.getAttribute('href').slice(1) : location.hash.slice(1); };
  /* ---------- tabelas em cartões ---------- */
  const abertas = new Set(), vazio = t => /^[\s—–-]*$/.test(t);
  function tabela(t, idx) {
    if (t._cart || !t.tHead || !t.tBodies[0]) return; t._cart = 1;
    const hs = [...t.tHead.rows[t.tHead.rows.length - 1].cells].map(c => c.textContent.trim()).map((h, i, l) => l.indexOf(h) !== l.lastIndexOf(h) && i ? h + ' (' + l[i - 1].split(' ')[0].toLowerCase() + ')' : h), sim = t.classList.contains('sim');
    const linhas = [...t.tBodies[0].rows]; if (linhas.some(r => [...r.cells].some(c => c.colSpan > 1))) { if (linhas.length === 1) return; }
    t.classList.add('cart');
    const iv = hs.findIndex((h, i) => i > 0 && /^(em aberto|contratado|valor|total|receita$|receita gerada|saldo (final|projetado)|preço)/i.test(h));
    for (const r of linhas) {
      const cs = [...r.cells]; cs.forEach((c, i) => { if (!c.dataset.l && hs[i]) c.dataset.l = hs[i]; }); if (sim) continue;
      const ac = cs.filter(c => c.classList.contains('acts') || c.querySelector('button:not(.lnk):not(.ib),a.wa:not(.sm)')), it = cs.findIndex(c => !ac.includes(c) && c.querySelector('.lnk')), tit = cs[it >= 0 ? it : 0];
      cs.forEach((c, i) => { if (ac.includes(c)) { c.classList.add('c-ac'); if (!c.children.length) c.classList.add('c-nada'); } else if (c === tit) c.classList.add('c-tit'); else if (vazio(c.textContent) && !c.querySelector('input,select,svg,img,.barra')) c.classList.add('c-nada'); else if (i === iv) c.classList.add('c-val'); else if (c.textContent.trim().length > 45) c.classList.add('c-lar'); });
    }
    if (sim) return;
    const k = rota() + idx, N = 5; if (linhas.length <= N + 2 || abertas.has(k)) return;
    linhas.slice(N).forEach(r => r.classList.add('alem'));
    const b = el('button', 'vermais', 'Mostrar todos (' + linhas.length + ')'); b.type = 'button'; b.onclick = () => { abertas.add(k); linhas.forEach(r => r.classList.remove('alem')); b.remove(); }; t.after(b);
  }
  // quem busca precisa achar também o que está recolhido
  D.addEventListener('input', e => { if (!e.target.matches || !e.target.matches('[data-filtro]')) return; const c = D.getElementById(e.target.dataset.filtro); if (c) { c.querySelectorAll('tr.alem').forEach(r => r.classList.remove('alem')); c.querySelectorAll('.vermais').forEach(b => b.remove()); } });
  /* ---------- a cada desenho da tela ---------- */
  let kbX = 0;
  function arruma() {
    const ct = app.querySelector('.ct2'), dentro = !!ct && B.classList.contains('app-on') && !app.hidden; B.classList.toggle('dentro', dentro); if (!dentro) { B.classList.remove('menu-ab'); return; }
    const r = rota(), g = Object.keys(G).find(k => G[k].some(x => x[0] === r)) || r;
    ab.querySelectorAll('[data-g]').forEach(x => { const on = x.dataset.g === g || (x.dataset.g === 'menu' && !['painel', 'vendas', 'projetos', 'financeiro'].includes(g)); x.classList.toggle('on', on); });
    if (G[g] && !ct.querySelector('.subnav')) {
      const s = el('nav', 'subnav', G[g].map(([k, n]) => `<a href="#${k}"${k === r ? ' class="on" aria-current="page"' : ''}>${n}</a>`).join('')); s.setAttribute('aria-label', 'Telas deste grupo'); ct.prepend(s);
      const on = s.querySelector('.on'); if (on && cel.matches) s.scrollLeft = on.offsetLeft - s.offsetLeft - (s.clientWidth - on.offsetWidth) / 2;
    }
    const sd = app.querySelector('.side'); if (sd && !sd.querySelector('.menu-fecha')) { const m = el('div', 'menu-fecha', '<span>Menu</span><button type="button" aria-label="Fechar o menu">✕</button>'); m.lastChild.onclick = () => { menu(false); ab.lastChild.focus(); }; sd.prepend(m); }
    if (!cel.matches) return;
    // tabela larga com texto comprido também vira cartão
    ct.querySelectorAll('table:not([class])').forEach(t => { if (t.tHead && t.tHead.rows[0].cells.length > 3 && [...t.querySelectorAll('tbody td')].some(c => c.textContent.length > 45)) t.classList.add('stack'); });
    ct.querySelectorAll('table.stack:not(.mov),table.sim').forEach(tabela);
    const kb = ct.querySelector('.kb'); if (kb && !kb._x) { kb._x = 1; kb.scrollLeft = kbX; kb.addEventListener('scroll', () => { kbX = kb.scrollLeft; }, { passive: true }); }
  }
  new MutationObserver(arruma).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => { if (cel.matches) D.querySelectorAll('#mod table.stack:not(.mov)').forEach((t, i) => tabela(t, 'm' + i)); }).observe(B, { childList: true, subtree: true });
  cel.addEventListener('change', arruma); addEventListener('hashchange', () => { kbX = 0; setTimeout(arruma, 60); }); arruma();
})();

/* Vértice — site institucional (orçamento inteligente e envio de pedidos) */
{
  const C = window.VCore;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = v => 'R$ ' + Math.round(Number(v) || 0).toLocaleString('pt-BR');

  /* ---------- UI compartilhada (modal e aviso) ---------- */
  const mod = $('#mod');
  const UI = window.VUI = {
    esc, brl,
    modal(titulo, html, acoes) {
      $('#mT').textContent = titulo; $('#mB').innerHTML = html; mod.querySelector('.box').style.width = ''; const a = $('#mA'); a.innerHTML = '';
      for (const [rot, fn, cls] of acoes || [['Fechar', () => UI.fechar()]]) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = rot; if (cls) b.className = cls;
        b.addEventListener('click', async () => { try { const r = await fn(); if (r !== false) { /* fn decide se fecha */ } } catch (e) { UI.toast('Erro: ' + (e && e.message || e)); } });
        a.appendChild(b);
      }
      mod.classList.add('on'); setTimeout(() => { const f = mod.querySelector('input,select,textarea,button'); f && f.focus(); }, 30);
    },
    fechar() { mod.classList.remove('on'); },
    toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(UI._t); UI._t = setTimeout(() => el.classList.remove('on'), 3800); },
    async copiar(t) { try { await navigator.clipboard.writeText(t); UI.toast('Copiado.'); } catch (e) { UI.toast('Não foi possível copiar automaticamente. Selecione o texto e copie.'); } }
  };
  mod.addEventListener('click', e => { if (e.target === mod) UI.fechar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && mod.classList.contains('on')) UI.fechar(); });

  /* ---------- canais oficiais (A CONFIRMAR) ---------- */
  // Todos os canais ficam em js/tabela-site.js (CRM: Precificação > Tabela do site > Canais e integrações)
  const CN = C.SITE_TAB.canais, WHATSAPP = CN.whatsapp;
  const EMAIL_PRIVACIDADE = CN.email; // e-mail para pedidos sobre dados pessoais (LGPD) — a confirmar pelos sócios
  // Planilha Google: cole aqui a URL do App Script publicado (veja google-sheets/LEIA-ME.txt)
  const SHEETS_URL = CN.pedidosUrl;
  // Cálculo de deslocamento: cole aqui a URL do App Script (veja google-sheets/deslocamento-apps-script.txt).
  // Só funciona com o site no GitHub Pages ou em domínio próprio. Vazio = deslocamento fora da cidade fica "a confirmar".
  const DESLOC_URL = CN.deslocUrl;
  // Google Analytics 4: cole aqui o código de medição (G-XXXXXXXXXX). Funciona no GitHub Pages e em domínio próprio.
  const GA_ID = CN.gaId;

  if (WHATSAPP || CN.instagram || EMAIL_PRIVACIDADE) document.querySelector('#canais').textContent = [WHATSAPP && 'WhatsApp +' + WHATSAPP, CN.instagram && 'Instagram ' + CN.instagram, EMAIL_PRIVACIDADE].filter(Boolean).join(' · ');

  /* ---------- telefone: só aceita celular ou fixo brasileiro completo, com DDD ---------- */
  const DDD = new Set('11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' '));
  const digTel = v => { let d = String(v || '').replace(/\D/g, ''); if (d.length >= 12 && d.startsWith('55')) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; };
  function telErro(v) {
    const d = digTel(v);
    if (!d) return 'Informe seu WhatsApp com DDD.';
    if (d.length < 10) return 'Número incompleto. Use DDD + número, por exemplo (11) 9 1234-5678.';
    if (d.length > 11) return 'Número com dígitos a mais. Confira o DDD e o número.';
    if (!DDD.has(d.slice(0, 2))) return 'DDD inválido. Confira os dois primeiros números.';
    if (d.length === 11 && d[2] !== '9') return 'Celular precisa começar com 9 depois do DDD.';
    if (d.length === 10 && !/[2-5]/.test(d[2])) return 'Para celular, inclua o 9 depois do DDD.';
    if (/^(\d)\1+$/.test(d.slice(2))) return 'Número inválido. Confira os dígitos.';
    return '';
  }
  const fmtTel = d => d.length === 11 ? `(${d.slice(0, 2)}) ${d[2]} ${d.slice(3, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d;
  function ligarTel(inp) {
    if (!inp) return;
    const err = document.createElement('div'); err.className = 'fone-err'; err.setAttribute('aria-live', 'polite'); inp.insertAdjacentElement('afterend', err);
    inp.setAttribute('maxlength', '20'); inp.setAttribute('autocomplete', 'tel-national');
    inp.addEventListener('blur', () => { const e = inp.value.trim() ? telErro(inp.value) : ''; err.textContent = e; inp.setAttribute('aria-invalid', e ? 'true' : 'false'); if (!e && inp.value.trim()) inp.value = fmtTel(digTel(inp.value)); });
    inp.addEventListener('input', () => { if (err.textContent && !telErro(inp.value)) { err.textContent = ''; inp.setAttribute('aria-invalid', 'false'); } });
    inp._err = err;
  }
  // devolve o telefone formatado ou null (e mostra o erro no campo)
  function telValido(inp) { const e = telErro(inp.value); if (inp._err) inp._err.textContent = e; inp.setAttribute('aria-invalid', e ? 'true' : 'false'); if (e) { inp.focus(); return null; } return fmtTel(digTel(inp.value)); }
  ligarTel(document.getElementById('fone')); ligarTel(document.getElementById('cFone'));

  /* ---------- aviso de privacidade (LGPD) ---------- */
  const PRIV_VERSAO = '2026-12-22';
  const privHTML = () => `<p class="small mut">Versão de ${PRIV_VERSAO.split('-').reverse().join('/')}</p>
    <p><b>Quem cuida dos seus dados.</b> Vértice Audiovisual${EMAIL_PRIVACIDADE ? `, contato: <a href="mailto:${esc(EMAIL_PRIVACIDADE)}">${esc(EMAIL_PRIVACIDADE)}</a>` : ' (canal de contato oficial a confirmar)'}.</p>
    <p><b>O que coletamos.</b> Nome, WhatsApp, e-mail (se informado), dados do evento ou da empresa (tipo, data, endereço, número de convidados, porte, Instagram ou site), as opções escolhidas no orçamento e os itens do site em que você clicou.</p>
    <p><b>Para que usamos.</b> Para responder ao seu pedido, montar a proposta, verificar a disponibilidade da data e falar com você sobre esse atendimento. Não vendemos seus dados e não enviamos propaganda sem a sua autorização.</p>
    <p><b>Base legal.</b> Procedimentos preliminares a um contrato, a seu pedido (Lei 13.709/2018, art. 7º, V), e o seu consentimento, dado ao marcar a caixa do formulário (art. 7º, I).</p>
    <p><b>Com quem compartilhamos.</b> Apenas com as ferramentas que usamos para atender você: WhatsApp (para a conversa), o sistema interno de gestão da Vértice a planilha de pedidos (Google) e o Google Maps, que recebe só o endereço do evento para calcular a rota. Se você aceitar os cookies de medição, o Google Analytics recebe dados de navegação, sem o seu nome ou telefone.</p>
    <p><b>Por quanto tempo.</b> Enquanto durar o atendimento e o contrato, e depois pelo prazo exigido por lei. Pedidos que não viram contrato são apagados em até 24 meses.</p>
    <p><b>Seus direitos.</b> Você pode pedir a qualquer momento para confirmar, ver, corrigir, levar para outro fornecedor ou apagar seus dados, e retirar o consentimento (art. 18). Basta falar com a gente pelo mesmo canal em que foi atendido${EMAIL_PRIVACIDADE ? ' ou pelo e-mail acima' : ''}.</p>`;
  document.addEventListener('click', e => { if (e.target.closest('[data-priv]')) { e.preventDefault(); UI.modal('Aviso de privacidade', privHTML()); } });
  const consentiu = id => { const c = document.getElementById(id); return !!(c && c.checked); };

  /* ---------- Google Analytics (só carrega com GA_ID preenchido e cookies aceitos) ---------- */
  const CK_K = 'vtx_cookies';
  const ckLer = () => { try { return localStorage.getItem(CK_K); } catch (e) { return null; } };
  const ckGravar = v => { try { localStorage.setItem(CK_K, v); } catch (e) {} };
  function carregarGA() {
    if (!GA_ID || window.gtag) return;
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', GA_ID, { anonymize_ip: true });
    const sc = document.createElement('script'); sc.async = true; sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID); document.head.appendChild(sc);
  }
  if (GA_ID) {
    const ck = ckLer();
    if (ck === 'sim') carregarGA();
    else if (!ck) { const b = document.getElementById('ck'); if (b) b.classList.add('on'); }
    const fecha = v => { ckGravar(v); document.getElementById('ck').classList.remove('on'); if (v === 'sim') carregarGA(); };
    document.getElementById('ckSim').onclick = () => fecha('sim'); document.getElementById('ckNao').onclick = () => fecha('nao');
  }

  /* ---------- planilha Google: todo pedido é gravado, mesmo se o cliente não enviar o WhatsApp ---------- */
  async function salvarPlanilha(l) {
    if (!SHEETS_URL) return false;
    const linha = { recebidoEm: l.criadoEm, pedido: l.pedido, origem: l.origem, segmento: l.segmento, nome: l.nome, whatsapp: l.fone, email: l.email || '', empresa: l.empresa || '', porte: l.porte || '', instagram: l.instagram || '',
      frequencia: l.frequencia || '', tipo: l.tipoEvento || l.assunto || '', data: l.dataEvento || l.dataDesejada || '', hora: l.hora || '', local: l.local || '', convidados: l.convidados || '', km: (l.desloc && l.desloc.kmTotal) ?? l.km ?? '', pacote: l.pacote || '', horas: l.horas || '',
      extras: (l.extras || []).join(', '), pagamento: l.pagamento || '', valorEstimado: l.valorEstimado || '', mensagem: l.mensagem || '', interesses: (l.interesses || []).join(', '), reserva: l.reserva || '', expiraEm: l.expiraEm || '',
      ...(l.desloc ? { enderecoEvento: C.endTxt(l.desloc.endereco), cidadeEvento: l.desloc.endereco.cidade, ufEvento: l.desloc.endereco.uf, deslocStatus: l.desloc.status, rota: l.desloc.rotaIda || '', tempoIdaMin: l.desloc.minIda ?? '', tempoVoltaMin: l.desloc.minVolta ?? '', tarifaKm: l.desloc.tarifaKm ?? '',
        valorDeslocamento: l.desloc.valorKm ?? '', pedagios: l.desloc.pedagios ?? '', totalAdicional: l.desloc.status === 'a_confirmar' ? '' : l.desloc.total, consultaEm: l.desloc.consultadoEm || '' } : {}),
      consentimento: l.consentimento ? 'Sim · ' + l.consentimento.em : '', codigoCRM: C.codificarLead(l) };
    try { const r = await (await fetch(SHEETS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(linha) })).json(); return !!(r && r.ok); } catch (e) { return false; }
  }

  /* ---------- hero e portfólio provisório ---------- */
  $('#blades').innerHTML = Array.from({ length: 9 }, (_, i) => `<path d="M200 200 L${200 + 150 * Math.cos(i * .698)} ${200 + 150 * Math.sin(i * .698)} A150 150 0 0 1 ${200 + 150 * Math.cos(i * .698 + .85)} ${200 + 150 * Math.sin(i * .698 + .85)} Z" fill="${i % 2 ? '#1c1a16' : '#242018'}" stroke="#c9a54c" stroke-width="1" opacity=".95"/>`).join('');
  const SC = [['big', 'Melhores momentos', 'Showreel: o melhor da Vértice em 1 a 2 minutos de vídeo', ['#1a1408', '#0b0b0c']], ['', 'Casamentos', 'Cerimônia e festa', ['#3a2414', '#0b0b0c']], ['', 'Pré-wedding', 'Ensaio do casal antes do grande dia', ['#2a1d14', '#0b0b0c']], ['', 'Aniversários e 15 anos', 'Parabéns, valsa e momentos-chave', ['#2a1226', '#0b0b0c']], ['wide', 'Drone', 'Vistas aéreas', ['#16201a', '#0b0b0c']], ['wide', 'Corporativo', 'Palestras e lançamentos', ['#0f1a24', '#070a0d']], ['wide', 'Marcas e empresas', 'Posicionamento, equipe e produto', ['#22190c', '#0b0b0c']]];
  // Fotos reais por quadro do portfólio (os quadros sem fotos continuam com o fundo provisório).
  // Portfólio: em cada categoria, o vídeo montado e as fotos aparecem juntos, lado a lado (sem abas para escolher).
  // Para atualizar, troque o arquivo do vídeo ou acrescente fotos na lista. Categorias sem material levam ao orçamento.
  const PF_VIDEO = {
    'pf-showreel': { u: 'img/showreel-video.mp4', capa: 'img/showreel-video.jpg', alt: 'Melhores momentos: entrada de noivos sorrindo na igreja, aplaudidos pelos convidados' },
    'pf-marcas': { u: 'img/marcas-video.mp4', capa: 'img/marcas-video.jpg', capaPos: 'center 30%', vertical: true, alt: 'Vídeo vertical para redes de uma marca: apresentador mostrando o produto à beira da piscina, com legendas' },
    'pf-corporativo': { semSom: true, u: 'img/corporativo-video.mp4', capa: 'img/corporativo-video.jpg', alt: 'Vídeo de evento corporativo: participantes em um evento sobre delivery, com palco e telão' },
    'pf-drone': { semSom: true, u: 'img/drone-video.mp4', capa: 'img/drone-video.jpg', vertical: true, alt: 'Vídeo de drone em formato vertical: vista aérea de um espaço de eventos com estacionamento, lago e área verde' },
    'pf-casamentos': { u: 'img/casamento-video.mp4', capa: 'img/casamento-capa.jpg', poster: 'img/casamento-video.jpg', alt: 'Vídeo de casamento: preparação da noiva, detalhes e o casal no campo ao pôr do sol',
      fotos: [['img/casamento-capa.jpg', 'Noiva sorrindo e mostrando a aliança']] },
    'pf-15anos': { u: 'img/aniversario-video.mp4', capa: 'img/aniversario-video.jpg', alt: 'Vídeo de festa de aniversário: convidados dançando, buffet e show ao vivo',
      fotos: [['img/aniversario-1.jpg', 'Convidada sorrindo e mostrando um drink de pitaya'], ['img/aniversario-2.jpg', 'Convidada de vermelho brindando com um drink']] }
  };
  const rotMidia = vd => vd.u && (vd.fotos || []).length ? 'Vídeo e fotos' : vd.u ? 'Assistir vídeo' : 'Ver fotos';
  const PF_TRK = ['pf-showreel', 'pf-casamentos', 'pf-prewedding', 'pf-15anos', 'pf-drone', 'pf-corporativo', 'pf-marcas'];
  /* ---------- portfólio: cada card toca o vídeo e, quando ele termina, mostra as fotos da mesma categoria ---------- */
  const PF_LINHAS = [['pf-showreel', 'pf-drone'], ['pf-casamentos', 'pf-marcas', 'pf-prewedding'], ['pf-15anos', 'pf-corporativo']];
  const PF_FOTO_MS = 3500; // tempo de cada foto depois do vídeo
  const pfInfo = k => { const i = PF_TRK.indexOf(k); return { t: SC[i][1], d: SC[i][2], v: PF_VIDEO[k] }; };
  const pfCard = k => {
    const { t, d, v } = pfInfo(k);
    const orc = `<button type="button" class="pforc" data-trk="${k}">Pedir orçamento</button>`;
    if (!v) return `<figure class="pc v breve" data-pk="${k}" style="flex:0.5625 1 0;aspect-ratio:9/16"><div class="pcbreve"><span>Vídeo em breve</span></div><figcaption><b>${t}</b><span>${d}</span><div class="pcacts">${orc}</div></figcaption></figure>`;
    const fs = v.fotos || [];
    return `<figure class="pc ${v.vertical ? 'v' : 'h'}" data-pk="${k}" style="flex:${(v.vertical ? 9 / 16 : 16 / 9).toFixed(4)} 1 0;aspect-ratio:${v.vertical ? '9/16' : '16/9'}" tabindex="0" role="button" aria-label="Assistir ${t} em tela cheia">
      <div class="pcst" tabindex="-1"><div class="pcsl"><video muted playsinline preload="none" poster="${v.poster || v.capa}" data-src="${v.u}" aria-hidden="true"></video></div>${fs.map(([u, alt]) => `<div class="pcsl pcfo"><img class="bgf" src="${u}" alt="" loading="lazy"><img class="fg" src="${u}" alt="${alt}" loading="lazy"></div>`).join('')}</div>
      ${fs.length ? `<button type="button" class="pcarr ant" aria-label="Anterior">‹</button><button type="button" class="pcarr prx" aria-label="Próximo">›</button>` : ''}
      <div class="pcbts">${v.semSom ? '' : `<button type="button" class="pcsom" aria-label="Ativar o som: ${t}"><span class="ic">🔇</span><span class="tx">Ativar som</span></button>`}<button type="button" class="pccheia" aria-label="Abrir ${t} em tela cheia com som"><span class="ic">⛶</span><span class="tx">Tela cheia</span></button></div>
      ${fs.length ? `<span class="pcdots" aria-hidden="true">${['v'].concat(fs.map(() => 'f')).map((x, n) => `<i class="${n ? '' : 'on'}"></i>`).join('')}</span>` : ''}
      <figcaption><b>${t}</b><span>${d}${fs.length ? ` · vídeo e ${fs.length} foto${fs.length > 1 ? 's' : ''}` : ''}</span><div class="pcacts">${orc}</div></figcaption>
    </figure>`;
  };
  $('#pf').className = 'pfv';
  $('#pf').innerHTML = PF_LINHAS.map(l => `<div class="pfrow">${l.map(pfCard).join('')}</div>`).join('');
  {
    const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; // quem pede menos movimento vê a capa parada
    const cards = [...document.querySelectorAll('#pf .pc:not(.breve)')];
    const pontos = (c, n) => c.querySelectorAll('.pcdots i').forEach((p, j) => p.classList.toggle('on', j === n));
    const nSl = c => c.querySelectorAll('.pcsl').length;
    function mostrar(c, n, suave) { // n = 0 vídeo, 1.. fotos
      const st = c.querySelector('.pcst'); c._n = n; pontos(c, n); c.classList.toggle('foto', n > 0);
      c._auto = true; st.scrollTo({ left: n * st.clientWidth, behavior: suave === false ? 'auto' : 'smooth' }); setTimeout(() => { c._auto = false; }, 700);
      if (n > 0) c.querySelector('video').pause();
    }
    function tocar(c) {
      clearTimeout(c._t); if (!c._vis || calmo) return;
      const v = c.querySelector('video'), nf = nSl(c) - 1;
      if (!c._n) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); return; }
      c._t = setTimeout(() => { if (c._n < nf) { mostrar(c, c._n + 1); tocar(c); } else { mostrar(c, 0); try { v.currentTime = 0; } catch (e) {} tocar(c); } }, PF_FOTO_MS);
    }
    cards.forEach(c => {
      c._n = 0; const v = c.querySelector('video');
      const st = c.querySelector('.pcst');
      st.addEventListener('scroll', () => { // arrastar para o lado: a apresentação segue a partir do que a pessoa escolheu
        clearTimeout(c._r); c._r = setTimeout(() => { const n = Math.round(st.scrollLeft / Math.max(1, st.clientWidth)); if (n !== c._n) { c._n = n; pontos(c, n); c.classList.toggle('foto', n > 0); if (n > 0) v.pause(); else { try { v.currentTime = 0; } catch (er) {} } } if (!c._auto) tocar(c); }, 160);
      }, { passive: true });
      v.addEventListener('ended', () => { if (nSl(c) > 1) { mostrar(c, 1); tocar(c); } else { v.currentTime = 0; v.play().catch(() => {}); } });
    });
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const c = e.target; c._vis = e.isIntersecting; if (c._vis) tocar(c); else { clearTimeout(c._t); c.querySelector('video').pause(); } }), { threshold: .35 }) : null;
    cards.forEach(c => io ? io.observe(c) : (c._vis = true, tocar(c)));
    const abrirCard = c => { cards.forEach(o => { clearTimeout(o._t); const ov = o.querySelector('video'); ov.pause(); if (!ov.muted) { ov.muted = true; rotSom(o, false); } }); track('clique', c.dataset.pk); pfAbrir(c.dataset.pk, () => cards.forEach(o => tocar(o))); };
    const rotSom = (c, on) => { const b = c.querySelector('.pcsom'); if (!b) return; b.querySelector('.ic').textContent = on ? '🔊' : '🔇'; b.querySelector('.tx').textContent = on ? 'Som ligado' : 'Ativar som'; c.classList.toggle('som', on); };
    function somAqui(c) {
      const v = c.querySelector('video'), ligar = v.muted;
      cards.forEach(o => { if (o !== c) { const ov = o.querySelector('video'); if (!ov.muted) { ov.muted = true; rotSom(o, false); } } });
      v.muted = !ligar; rotSom(c, ligar);
      if (ligar) { track('clique', c.dataset.pk); if (c._n) { clearTimeout(c._t); mostrar(c, 0); try { v.currentTime = 0; } catch (er) {} } c._vis = true; tocar(c); }
    }
    $('#pf').addEventListener('click', e => {
      const c = e.target.closest('.pc'); if (!c || c.classList.contains('breve') || e.target.closest('.pforc')) return;
      const ar = e.target.closest('.pcarr'); if (ar) { clearTimeout(c._t); const t2 = nSl(c); mostrar(c, ((c._n || 0) + (ar.classList.contains('prx') ? 1 : -1) + t2) % t2); if (!c._n) { const vv = c.querySelector('video'); try { vv.currentTime = 0; } catch (er) {} } c._vis = true; setTimeout(() => tocar(c), 650); return; }
      if (e.target.closest('.pcsom')) { somAqui(c); return; }
      if (c.classList.contains('som') && !e.target.closest('.pccheia')) { somAqui(c); return; } // com som ligado, tocar no vídeo desliga o som
      abrirCard(c);
    });
    $('#pf').addEventListener('keydown', e => { const c = e.target.closest('.pc'); if (c && !c.classList.contains('breve') && e.target === c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirCard(c); } });
  }
  /* tela cheia: vídeo com som e, quando termina, as fotos da categoria */
  function pfAbrir(k, aoFechar) {
    const { t, v } = pfInfo(k); if (!v) return;
    const itens = [['v', v.u]].concat((v.fotos || []).map(([u, alt]) => ['f', u, alt]));
    let m = document.getElementById('pfm');
    if (!m) {
      m = document.createElement('div'); m.id = 'pfm'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'pfmT');
      m.innerHTML = '<div class="galtop"><b id="pfmT"></b><span id="pfmN" class="small"></span><button type="button" class="galx" aria-label="Fechar">× Fechar</button></div><div class="pfmst" id="pfmSt"></div><div class="galbot"><button type="button" class="galp" aria-label="Anterior">‹</button><button type="button" class="gold" id="pfmOrc">Quero um orçamento</button><button type="button" class="galn" aria-label="Próximo">›</button></div>';
      document.body.appendChild(m);
      m.addEventListener('click', e => {
        if (e.target.closest('.galx')) m._fechar();
        else if (e.target.closest('.galp')) m._ir(m._i - 1);
        else if (e.target.closest('.galn')) m._ir(m._i + 1);
        else if (e.target.closest('.galsom')) { const vv = m.querySelector('video'); if (vv) { vv.muted = false; e.target.closest('.galsom').hidden = true; vv.play().catch(() => {}); } }
        else if (e.target.closest('#pfmOrc')) { const k2 = m._k; m._fechar(); const el = document.querySelector(`#pf [data-trk="${k2}"]`); if (el) orcamentoDe(el); }
      });
      document.addEventListener('keydown', e => { if (m.hidden) return; if (e.key === 'Escape') m._fechar(); else if (e.key === 'ArrowRight') m._ir(m._i + 1); else if (e.key === 'ArrowLeft') m._ir(m._i - 1); });
    }
    m._k = k; m._itens = itens; m.querySelector('#pfmT').textContent = t;
    m._fechar = () => { clearTimeout(m._t); const vv = m.querySelector('video'); if (vv) vv.pause(); m.hidden = true; m.querySelector('#pfmSt').innerHTML = ''; document.body.style.overflow = ''; if (aoFechar) aoFechar(); };
    m._ir = n => {
      clearTimeout(m._t); const c = m._itens.length; n = (n + c) % c; m._i = n; const [tp, u, alt] = m._itens[n], st = m.querySelector('#pfmSt');
      m.querySelector('#pfmN').textContent = c > 1 ? (tp === 'v' ? 'Vídeo' : 'Foto ' + n + ' de ' + (c - 1)) : '';
      m.querySelectorAll('.galp,.galn').forEach(b => b.hidden = c < 2);
      if (tp === 'v') {
        st.innerHTML = `<video src="${u}" poster="${v.poster || v.capa}" controls playsinline autoplay class="${v.vertical ? 'vert' : ''}" aria-label="${v.alt}"></video><button type="button" class="galsom" hidden>Toque para ouvir o som</button>`;
        const vv = st.querySelector('video');
        vv.addEventListener('ended', () => { if (c > 1) m._ir(1); });
        vv.play().catch(() => { vv.muted = true; st.querySelector('.galsom').hidden = false; vv.play().catch(() => {}); });
      } else {
        st.innerHTML = `<img src="${u}" alt="${alt}">`;
        m._t = setTimeout(() => m._ir(n + 1), PF_FOTO_MS + 1000);
      }
    };
    m.hidden = false; document.body.style.overflow = 'hidden'; m._ir(0);
    setTimeout(() => m.querySelector('.galx').focus(), 30);
  }
  /* ---------- tabela de preços DEMONSTRATIVA ---------- */
  // Duas frentes: eventos (casamentos, 15 anos, festas, corporativo) e empresas e marcas (posicionamento, redes, institucional).
  // Preços, tipos e adicionais vêm de js/tabela-site.js, editável pelo CRM (Precificação > Tabela do site).
  const TAB = C.SITE_TAB;
  const montar = (s, pre) => ({
    PK: Object.fromEntries(Object.entries(TAB.pk).filter(([k]) => k.startsWith(pre)).map(([k, v]) => [k.slice(3), v])),
    AD: Object.entries(TAB.ad).filter(([k, v]) => k.startsWith(pre) && !v.off).map(([k, v]) => [k.slice(3), v.n, v.d, v.v]),
    TIPO: TAB.tipos[s].map(([n, p]) => [n, 1 + p / 100])
  });
  const SEG = {
    evento: Object.assign(montar('evento', 'ev-'), { padrao: 'combo', tipoPadrao: 'Casamento',
      txt: { legenda: 'Seu evento', tipo: 'Tipo de evento', data: 'Data', local: 'Nome do local (opcional)', localPh: 'Ex.: Espaço Villa', horas: 'Horas de cobertura', nomePh: 'Ex.: Mariana Souza' } }),
    empresa: Object.assign(montar('empresa', 'em-'), { padrao: 'full', tipoPadrao: 'Fotos de posicionamento / marca',
      txt: { legenda: 'Sua empresa e o projeto', tipo: 'O que você precisa', data: 'Data desejada para a captação', local: 'Nome do local da captação (opcional)', localPh: 'Ex.: nossa loja', horas: 'Horas de captação', nomePh: 'Seu nome (contato)' } })
  };
  for (const S of Object.values(SEG)) if (!S.TIPO.some(x => x[0] === S.tipoPadrao)) S.tipoPadrao = S.TIPO[0][0];
  // faixa de convidados: quanto maior o público, maior a complexidade da cobertura; adicional sobre pacote + tipo + horas
  const CONV = TAB.conv.map(([n, p, q]) => [n, p / 100, q || 0]);
  const usaConv = () => st.seg === 'evento' || $('#tipo').value === 'Evento corporativo';
  const PORTES = ['Pequena empresa / MEI', 'Média empresa', 'Grande empresa'];
  const FREQ = ['Uma produção', 'Conteúdo todo mês (recorrente)'];
  const PAY = []; // condições de pagamento combinadas direto com a equipe
  const BASE_H = TAB.horasBase, SUN = TAB.domingoPct / 100;
  const adicHorario = (hhmm, horas) => C.adicHorario(TAB.faixas, hhmm, horas);
  const seg = () => SEG[st.seg];

  const cardPk = (k, p) => `<article class="${k === 'combo' || k === 'full' ? 'hl' : ''}" data-trk="pk-${k}" data-pk="${k}" tabindex="0" role="button" aria-label="Escolher ${esc(p.n)}"><h3>${esc(p.n)}</h3><div class="pr num">${brl(p.base)}</div><span class="mut small">${BASE_H} horas · + ${brl(p.h)} por hora contratada a mais</span><ul>${p.it.map(i => `<li>${esc(i)}</li>`).join('')}</ul></article>`;
  $('#pkList').innerHTML = Object.entries(SEG.evento.PK).map(([k, p]) => cardPk(k, p)).join('');
  const pk2 = $('#pkList2'); if (pk2) pk2.innerHTML = Object.entries(SEG.empresa.PK).map(([k, p]) => cardPk(k, p)).join('');

  const st = { seg: 'evento', pk: 'combo', h: BASE_H, ad: new Set(), pay: '' };
  $('#data').min = C.hojeISO();
  const porteEl = $('#porte'), freqEl = $('#freq'), convEl = $('#conv');
  if (convEl) { convEl.innerHTML = CONV.map(([n, m]) => `<option value="${esc(n)}">${esc(n)}${m ? ' pessoas (+' + Math.round(m * 100) + '%)' : ' pessoas'}</option>`).join(''); convEl.selectedIndex = 0; }
  if (porteEl) porteEl.innerHTML = PORTES.map(n => `<option>${n}</option>`).join('');
  if (freqEl) freqEl.innerHTML = FREQ.map(n => `<option>${n}</option>`).join('');
  const setTxt = (sel, t) => { const el = $(sel); if (el) el.textContent = t; };

  // troca a frente do orçamento (eventos ↔ empresas) e redesenha opções, rótulos e extras
  function setSeg(s, tipo, pk) {
    const mudou = st.seg !== s;
    st.seg = s; const S = seg();
    if (mudou) { st.ad = new Set(); st.pk = S.padrao; }
    if (pk && S.PK[pk]) st.pk = pk;
    document.querySelectorAll('#segOpts input').forEach(i => { i.checked = i.value === s; });
    const emp = $('#empFields'); if (emp) emp.hidden = s !== 'empresa';
    const prev = $('#tipo').value;
    $('#tipo').innerHTML = S.TIPO.map(([n]) => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
    $('#tipo').value = tipo && S.TIPO.some(x => x[0] === tipo) ? tipo : (!mudou && S.TIPO.some(x => x[0] === prev) ? prev : S.tipoPadrao);
    $('#pkOpts').innerHTML = Object.entries(S.PK).map(([k, p]) => `<label class="opt"><input type="radio" name="pk" value="${k}" ${k === st.pk ? 'checked' : ''}><b>${esc(p.n)}</b><span>${brl(p.base)}</span></label>`).join('');
    $('#adOpts').innerHTML = S.AD.map(([k, n, d, v]) => `<label class="opt"><input type="checkbox" value="${k}" ${st.ad.has(k) ? 'checked' : ''}><b>${esc(n)}</b><span>${esc(d)} · +${brl(v)}</span></label>`).join('');
    setTxt('#lgEv', S.txt.legenda); setTxt('#tipoLb', S.txt.tipo); setTxt('#dataLb', S.txt.data); setTxt('#localLb', S.txt.local); setTxt('#horasLb', S.txt.horas);
    $('#local').placeholder = S.txt.localPh; $('#nome').placeholder = S.txt.nomePh;
    render();
  }

  /* ---------- deslocamento: com o App Script ligado, rotas e pedágios do Google; sem ele, estimativa pela distância entre as cidades (js/distancias.js) ---------- */
  const DS = { d: null, seq: 0, espera: false, chave: '', erro: '' };
  const totTxt = v => Number.isInteger(v) ? brl(v) : C.reais(v);
  const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
  $('#evUf').innerHTML = UFS.map(u => `<option ${u === C.DESLOC_PADRAO.uf ? 'selected' : ''}>${u}</option>`).join('');
  const lerEnd = () => ({ cep: $('#evCep').value.trim(), rua: $('#evRua').value.trim(), numero: $('#evNum').value.trim(), compl: $('#evCompl').value.trim(), cidade: $('#evCidade').value.trim(), uf: $('#evUf').value });
  const chaveEnd = e => C.normTxt([e.cep, e.rua, e.numero, e.cidade, e.uf].join('|'));
  const endOk = e => !!(e.rua && e.numero && e.cidade && e.uf && (!e.cep || /^\d{5}-?\d{3}$/.test(e.cep)));
  const naBase = e => C.normTxt(e.cidade) === C.normTxt(C.DESLOC_PADRAO.cidade) && e.uf === C.DESLOC_PADRAO.uf;
  const ERROS_D = { endereco_nao_encontrado: 'Não encontramos esse endereço no mapa. Confira a rua e o número. Se estiver certo, pode enviar: a equipe confirma o deslocamento.',
    endereco_incompleto: 'Complete rua, número, cidade e estado para calcular.' };
  const semCalculo = (e, motivo) => ({ v: 1, status: 'a_confirmar', motivo, endereco: e, origem: C.DESLOC_PADRAO.cidade + ' – ' + C.DESLOC_PADRAO.uf, consultadoEm: new Date().toISOString(), total: 0 });
  const KM_INCLUSO = 30, _dist = {}; // km de ida e volta que já estão no custo do pacote
  const distDe = e => { if (!_dist[e.uf]) _dist[e.uf] = Object.fromEntries(String((window.VDIST || {})[e.uf] || '').split(';').filter(Boolean).map(x => x.split('|'))); return Number(_dist[e.uf][C.normTxt(e.cidade)]) || 0; };
  function estimar(e) {
    const km = distDe(e); if (!km) return null;
    const cobr = Math.max(0, km * 2 - KM_INCLUSO), t = C.DESLOC_PADRAO.tarifaKm, v = C.r2(cobr * t);
    return { v: 1, status: 'pedagio_a_confirmar', estimado: true, origem: C.DESLOC_PADRAO.cidade + ' – ' + C.DESLOC_PADRAO.uf, tarifaKm: t, consultadoEm: new Date().toISOString(), kmIda: km, kmVolta: km, kmTotal: km * 2, kmInclusos: KM_INCLUSO, kmCobrado: cobr, valorKm: v, pedagios: null, total: v, endereco: e };
  }
  function pintarDesloc() {
    const d = DS.d, box = $('#dsRes'), msg = $('#dsMsg');
    $('#dsCalc').disabled = DS.espera; $('#dsCalc').textContent = DS.espera ? 'Calculando a rota…' : DESLOC_URL && d && d.status === 'a_confirmar' ? 'Tentar de novo' : 'Calcular deslocamento';
    msg.hidden = !DS.erro; msg.textContent = DS.erro;
    box.hidden = !d; if (!d) { box.innerHTML = ''; return; }
    const viaveis = s => (d.rotas || []).filter(r => r.s === s && r.viavel), comp = ['ida', 'volta'].filter(s => viaveis(s).length > 1);
    box.innerHTML = `<h4>Resumo do deslocamento</h4><ul class="lines">${C.deslocLinhas(d).map(([n, v]) => `<li><span>${esc(n)}</span><span class="num">${esc(v)}</span></li>`).join('')}</ul>
      <div class="dstot"><span>Total adicional</span><b class="num">${esc(C.deslocTotalTxt(d))}</b></div>
      ${d.status === 'incluso' ? `<p class="small mut">Eventos em ${esc(d.origem)} têm deslocamento incluso no pacote.</p>` : ''}
      ${d.estimado ? '<p class="small mut">Estimativa pela distância entre as cidades. A equipe confirma o valor final na proposta.</p>' : d.status === 'pedagio_a_confirmar' ? '<p class="small dsav">Esta rota tem pedágio, mas o valor não está disponível agora. A equipe confirma antes de fechar.</p>' : ''}
      ${comp.length ? `<details><summary>Comparar as rotas consultadas</summary>${comp.map(s => `<p class="small mut">${s === 'ida' ? 'Ida' : 'Volta'}</p><ul class="lines">${viaveis(s).map(r => `<li><span>${esc(r.desc)}${r.ref ? ' (referência)' : ''}</span><span class="num">${esc(C.kmTxt(r.km))} · ${esc(String(r.min))} min · pedágio ${r.pedagio == null ? 'a confirmar' : esc(C.reais(r.pedagio))}</span></li>`).join('')}</ul>`).join('')}${d.politica === 'maior' ? '<p class="small mut">O pedágio estimado usa a maior tarifa entre essas rotas em cada sentido. Tarifas de rotas diferentes não são somadas.</p>' : ''}</details>` : ''}
      ${d.validoAte ? `<p class="small mut">Estimativa válida até ${esc(new Date(d.validoAte).toLocaleDateString('pt-BR'))}.</p>` : ''}`;
  }
  async function calcularDesloc(forcar) {
    const e = lerEnd(), k = chaveEnd(e);
    if (!DESLOC_URL && !e.cidade) { if (forcar) { DS.erro = 'Informe a cidade do evento.'; pintarDesloc(); } return; }
    if (DESLOC_URL && !endOk(e)) { if (forcar) { DS.erro = e.cep && !/^\d{5}-?\d{3}$/.test(e.cep) ? 'CEP inválido. Use 8 números.' : ERROS_D.endereco_incompleto; pintarDesloc(); } return; }
    if (!forcar && DS.chave === k) return;
    const n = ++DS.seq; DS.chave = k; DS.erro = ''; DS.d = null;
    if (!DESLOC_URL) {
      DS.d = naBase(e) ? Object.assign(semCalculo(e, ''), { status: 'incluso', valorKm: 0, pedagios: 0 }) : estimar(e) || semCalculo(e, 'Cidade fora da tabela de distâncias');
      if (DS.d.status === 'a_confirmar') DS.erro = 'Não achamos essa cidade a até 400 km de Indaiatuba. Confira o nome e o estado. Se estiver certo, pode enviar: a equipe confirma o deslocamento.';
      pintarDesloc(); render(); return;
    }
    DS.espera = true; pintarDesloc(); render();
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 25000);
    let r = null; try { r = await (await fetch(DESLOC_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ cep: e.cep, rua: e.rua, numero: e.numero, cidade: e.cidade, uf: e.uf }), signal: ctl.signal })).json(); } catch (x) {}
    clearTimeout(tm); if (n !== DS.seq) return; // o endereço mudou enquanto calculava
    DS.espera = false;
    if (r && r.ok && r.desloc) DS.d = Object.assign({}, r.desloc, { endereco: e });
    else {
      const cod = r && r.erro || 'servico'; DS.d = semCalculo(e, 'Falha na consulta: ' + cod);
      DS.erro = cod === 'cidade_diferente' ? `Esse endereço aparece em ${r.cidade || 'outra cidade'}. Confira a cidade e o estado.` : ERROS_D[cod] || 'Não conseguimos calcular a rota agora. Tente de novo ou envie o pedido: a equipe confirma o deslocamento e os pedágios.';
    }
    pintarDesloc(); render();
  }
  const EV_END = ['#evCep', '#evRua', '#evNum', '#evCidade', '#evUf'];
  EV_END.forEach(s => {
    // mudou o endereço: o valor anterior deixa de valer na hora
    $(s).addEventListener('input', () => { if (chaveEnd(lerEnd()) !== DS.chave) { DS.seq++; DS.espera = false; DS.chave = ''; DS.d = null; DS.erro = ''; pintarDesloc(); render(); } });
    $(s).addEventListener('change', () => calcularDesloc(false));
  });
  // CEP → cidade e estado sem consulta externa: faixas dos Correios (fonte: ceps.io) para Grande SP, litoral, Vale, Campinas e Sorocaba
  const CEP_CID = "São Paulo|01000|05999;Osasco|06000|06299;Carapicuíba|06300|06399;Barueri|06400|06499;Santana de Parnaíba|06500|06549;Pirapora do Bom Jesus|06550|06599;Jandira|06600|06649;Itapevi|06650|06699;Cotia|06700|06729;Vargem Grande Paulista|06730|06742;Taboão da Serra|06750|06799;Embu das Artes|06800|06849;Itapecerica da Serra|06850|06889;São Lourenço da Serra|06890|06899;Embu-Guaçu|06900|06934;Juquitiba|06950|06999;Guarulhos|07000|07399;Arujá|07400|07499;Santa Isabel|07500|07599;Mairiporã|07600|07669;Caieiras|07700|07749;Cajamar|07750|07799;Franco da Rocha|07800|07899;Francisco Morato|07900|07999;São Paulo|08000|08499;Ferraz de Vasconcelos|08500|08549;Poá|08550|08569;Itaquaquecetuba|08570|08599;Suzano|08600|08699;Mogi das Cruzes|08700|08889;Guararema|08900|08939;Biritiba Mirim|08940|08969;Salesópolis|08970|08999;Santo André|09000|09299;Mauá|09300|09399;Ribeirão Pires|09400|09449;Rio Grande da Serra|09450|09499;São Caetano do Sul|09500|09599;São Bernardo do Campo|09600|09899;Diadema|09900|09999;Santos|11000|11199;Bertioga|11250|11299;São Vicente|11300|11399;Guarujá|11400|11499;Cubatão|11500|11599;São Sebastião|11600|11629;Ilhabela|11630|11659;Caraguatatuba|11660|11679;Ubatuba|11680|11699;Praia Grande|11700|11729;Mongaguá|11730|11739;Itanhaém|11740|11759;Peruíbe|11770|11789;Taubaté|12000|12119;Tremembé|12120|12129;São José dos Campos|12200|12249;Caçapava|12280|12299;Jacareí|12300|12349;Igaratá|12350|12379;Santa Branca|12380|12399;Pindamonhangaba|12400|12449;Santo Antônio do Pinhal|12450|12459;Campos do Jordão|12460|12479;São Bento do Sapucaí|12490|12499;Guaratinguetá|12500|12524;Bragança Paulista|12900|12929;Tuiuti|12930|12934;Vargem|12935|12939;Atibaia|12940|12954;Bom Jesus dos Perdões|12955|12959;Nazaré Paulista|12960|12969;Piracaia|12970|12979;Joanópolis|12980|12989;Pinhalzinho|12995|12999;Campinas|13000|13139;Paulínia|13140|13149;Cosmópolis|13150|13159;Artur Nogueira|13160|13169;Sumaré|13170|13182;Hortolândia|13183|13189;Monte Mor|13190|13199;Jundiaí|13200|13219;Várzea Paulista|13220|13229;Campo Limpo Paulista|13230|13239;Jarinu|13240|13249;Itatiba|13250|13259;Morungaba|13260|13269;Valinhos|13270|13279;Vinhedo|13280|13289;Louveira|13290|13294;Itupeva|13295|13299;Itu|13300|13314;Cabreúva|13315|13319;Salto|13320|13329;Indaiatuba|13330|13349;Elias Fausto|13350|13359;Capivari|13360|13369;Rafard|13370|13374;Mombuca|13375|13379;Nova Odessa|13380|13389;Rio das Pedras|13390|13399;Piracicaba|13400|13434;Saltinho|13440|13444;Engenheiro Coelho|13445|13449;Santa Bárbara d'Oeste|13450|13464;Americana|13465|13479;Limeira|13480|13489;Cordeirópolis|13490|13494;Iracemápolis|13495|13499;Rio Claro|13500|13509;Santa Gertrudes|13510|13514;Charqueada|13515|13519;São Pedro|13520|13524;Águas de São Pedro|13528|13529;Itirapina|13530|13536;Ipeúna|13537|13539;São Carlos|13560|13577;Araras|13600|13609;Leme|13610|13624;Pirassununga|13630|13644;Porto Ferreira|13660|13669;Casa Branca|13700|13709;Mococa|13730|13749;Mogi Mirim|13800|13817;Monte Alegre do Sul|13820|13824;Holambra|13825|13829;Santo Antônio de Posse|13830|13834;Conchal|13835|13839;Mogi Guaçu|13840|13855;Estiva Gerbi|13857|13859;Aguaí|13860|13869;São João da Boa Vista|13870|13879;Águas da Prata|13890|13899;Amparo|13900|13909;Jaguariúna|13910|13919;Pedreira|13920|13929;Serra Negra|13930|13939;Águas de Lindóia|13940|13949;Lindóia|13950|13959;Socorro|13960|13969;Itapira|13970|13985;Espírito Santo do Pinhal|13990|13994;Sorocaba|18000|18109;Votorantim|18110|18119;Mairinque|18120|18124;Alumínio|18125|18129;São Roque|18130|18146;Araçariguama|18147|18149;Ibiúna|18150|18159;Salto de Pirapora|18160|18169;Piedade|18170|18179;Pilar do Sul|18185|18189;Araçoiaba da Serra|18190|18194;Capela do Alto|18195|18199;Itapetininga|18200|18215;Tatuí|18270|18282".split(';').map(x => x.split('|'));
  const CEP_UF = [[199, 'SP'], [289, 'RJ'], [299, 'ES'], [399, 'MG'], [489, 'BA'], [499, 'SE'], [569, 'PE'], [579, 'AL'], [589, 'PB'], [599, 'RN'], [639, 'CE'], [649, 'PI'], [659, 'MA'], [688, 'PA'], [689, 'AP'], [692, 'AM'], [693, 'RR'], [698, 'AM'], [699, 'AC'], [727, 'DF'], [729, 'GO'], [736, 'DF'], [767, 'GO'], [769, 'RO'], [779, 'TO'], [788, 'MT'], [789, ''], [799, 'MS'], [879, 'PR'], [899, 'SC'], [999, 'RS']];
  const CEPB = { ult: '', auto: false };
  $('#evCep').addEventListener('input', async () => {
    const el = $('#evCep'), dg = el.value.replace(/\D/g, '').slice(0, 8), msg = $('#cepMsg'), atual = () => el.value.replace(/\D/g, '') === dg;
    if (dg.length !== 8) { CEPB.ult = ''; msg.textContent = ''; return; }
    el.value = dg.slice(0, 5) + '-' + dg.slice(5); if (dg === CEPB.ult) return; CEPB.ult = dg;
    const por = (rua, cidade, uf) => {
      if (rua) { $('#evRua').value = rua; CEPB.auto = true; }
      if (cidade) $('#evCidade').value = cidade; if (UFS.includes(uf)) $('#evUf').value = uf;
      $('#evCidade').dispatchEvent(new Event('input', { bubbles: true })); calcularDesloc(false);
    };
    if (CEPB.auto) { $('#evRua').value = ''; CEPB.auto = false; } // a rua do CEP anterior não vale mais
    msg.textContent = 'Buscando o endereço…';
    let v = null; const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 6000);
    try { v = await (await fetch('https://viacep.com.br/ws/' + dg + '/json/', { signal: ctl.signal })).json(); } catch (x) {}
    clearTimeout(tm); if (!atual()) return;
    if (v && v.erro) { msg.textContent = 'CEP não encontrado. Confira os números ou digite o endereço.'; return; }
    if (v && v.localidade) { por(v.logradouro, v.localidade, v.uf); msg.textContent = v.logradouro ? 'Endereço encontrado. Falta o número.' : 'Cidade encontrada. Digite a rua e o número.'; return; }
    // sem a consulta (bloqueada ou fora do ar): cidade e estado saem da faixa do CEP; a rua fica com o cliente
    const p5 = dg.slice(0, 5), c = CEP_CID.find(x => p5 >= x[1] && p5 <= x[2]), uf = p5 < '01000' ? '' : CEP_UF.find(x => +dg.slice(0, 3) <= x[0])[1];
    $('#evCidade').value = ''; por('', c && c[0], c ? 'SP' : uf);
    msg.textContent = c ? 'Cidade preenchida pelo CEP. Digite a rua e o número.' : 'Digite a rua, o número e a cidade.';
  });
  $('#dsCalc').onclick = () => calcularDesloc(true);

  function calc() {
    const S = seg(), p = S.PK[st.pk], t = S.TIPO.find(x => x[0] === $('#tipo').value) || S.TIPO[0], L = [];
    L.push([p.n + ` (${BASE_H}h)`, p.base]);
    if (t[1] > 1) L.push(['Adicional ' + t[0], p.base * (t[1] - 1)]);
    const hx = st.h - BASE_H; if (hx > 0) L.push([`+${hx}h contratada${hx > 1 ? 's' : ''}`, hx * p.h]);
    const hr = adicHorario($('#hora').value, st.h); if (hr.pct > 0) L.push([`Adicional de horário: ${hr.rot} (+${Math.round(hr.pct * 100)}%)`, L.reduce((a, b) => a + b[1], 0) * hr.pct]);
    const cv = convEl && usaConv() ? CONV.find(c => c[0] === convEl.value) : null;
    if (cv && cv[1]) L.push([`Complexidade: ${cv[0].toLowerCase()} convidados (+${Math.round(cv[1] * 100)}%)`, L.reduce((a, b) => a + b[1], 0) * cv[1]]);
    const mais = cv ? cv[2] : 0; if (mais) L.push([`Equipe reforçada: +${mais} profissiona${mais > 1 ? 'is' : 'l'} para ${cv[0].toLowerCase()} convidados`, mais * (TAB.time.base + Math.max(0, hx) * TAB.time.hora)]);
    S.AD.forEach(([k, n, , v]) => st.ad.has(k) && L.push([n, v]));
    const dt = $('#data').value; if (dt && C.pd(dt).getDay() === 0 && SUN) L.push([`Taxa de domingo (${Math.round(SUN * 100)}%)`, L.reduce((a, b) => a + b[1], 0) * SUN]);
    // o deslocamento entra por último e sem acréscimos: só km × tarifa e pedágios
    const servicos = Math.round(L.reduce((a, b) => a + b[1], 0)), d = DS.d;
    if (!d || d.status === 'a_confirmar') L.push(['Deslocamento e pedágios', d ? 'A confirmar' : 'Informe o endereço']);
    else if (d.status === 'incluso') L.push(['Deslocamento', 'Incluso']);
    else if (d.estimado) L.push(['Deslocamento estimado', d.valorKm ? C.reais(d.valorKm) : 'Incluso']);
    else L.push([`Deslocamento (${C.kmTxt(d.kmTotal)}, ida e volta)`, C.reais(d.valorKm)], ['Pedágios estimados', d.politica === 'absorver' ? 'Inclusos' : d.pedagios == null ? 'A confirmar' : C.reais(d.pedagios)]);
    const tot = C.r2(servicos + C.deslocTotal(d));
    return { L, tot, servicos, t, p, conv: cv ? cv[0] : '', equipe: p.p + mais };
  }
  function render() {
    const { L, tot } = calc(), S = seg();
    $('#hV').textContent = st.h; $('#hxInfo').textContent = `${BASE_H}h inclusas · cada hora contratada a mais ${brl(S.PK[st.pk].h)} · hora extra pedida no dia do evento ${brl(S.PK[st.pk].x)}`;
    $('#tot').textContent = totTxt(tot);
    $('#totSub').textContent = (!DS.d || DS.d.status === 'a_confirmar' ? 'Sem o deslocamento. ' : C.deslocPendente(DS.d) ? (DS.d.estimado ? 'Pedágios, se houver, são confirmados pela equipe. ' : 'Sem os pedágios. ') : '') + 'Forma de pagamento combinada com a equipe';
    $('#lines').innerHTML = L.filter(l => l[1] !== 0).map(([n, v]) => `<li><span>${esc(n)}</span><span class="num">${typeof v === 'string' ? esc(v) : (v < 0 ? '− ' : '') + brl(Math.abs(v))}</span></li>`).join('');
    const cw = $('#convWrap'); if (cw) cw.hidden = !usaConv();
    const nota = $('#empNota');
    if (nota) {
      const n = [];
      if (st.seg === 'empresa' && porteEl && porteEl.value === 'Grande empresa') n.push('Para grandes empresas, várias diárias, unidades ou equipes, a gente monta uma proposta sob medida a partir deste pedido.');
      if (st.seg === 'empresa' && freqEl && freqEl.selectedIndex === 1) n.push('Conteúdo recorrente tem condição mensal própria, apresentada na proposta. O valor acima é de uma diária.');
      nota.hidden = !n.length; nota.textContent = n.join(' ');
    }
  }
  $('#qf').addEventListener('input', e => {
    const t = e.target;
    if (t.name === 'seg') { setSeg(t.value); return; }
    if (t.name === 'pk') st.pk = t.value;
    if (t.type === 'checkbox') t.checked ? st.ad.add(t.value) : st.ad.delete(t.value);
    render();
  });
  $('#qf').addEventListener('change', e => { if (e.target.tagName === 'SELECT') render(); });
  $('#hMin').onclick = () => { st.h = Math.max(BASE_H, st.h - 1); render(); };
  $('#hMax').onclick = () => { st.h = Math.min(14, st.h + 1); render(); };
  setSeg('evento');

  /* ---------- medição do site: impressões e cliques por item ---------- */
  // Cada item (portfólio, serviço, pacote, empresas) emite "impressão" quando aparece na tela e "clique" quando é tocado.
  // Os eventos vão para window.dataLayer / gtag (Google Analytics, com GA_ID preenchido, no GitHub Pages ou em domínio próprio)
  // e os itens clicados viajam junto com o pedido, para o CRM saber o que levou o cliente a pedir orçamento.
  const ITENS = Object.fromEntries((C.SITE_ITENS || []).map(i => [i.k, i]));
  const TRK = { vistos: new Set(), interesses: [] };
  function track(tipo, k) {
    const it = ITENS[k] || { k, nome: k, cat: '' };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'vtx_' + tipo, item_id: it.k, item_name: it.nome, item_category: it.cat });
    try { if (typeof window.gtag === 'function') window.gtag('event', tipo === 'impressao' ? 'view_item' : tipo === 'clique' ? 'select_item' : tipo, { items: [{ item_id: it.k, item_name: it.nome, item_category: it.cat }] }); } catch (e) {}
    if (tipo === 'clique' && !TRK.interesses.includes(k)) TRK.interesses.push(k);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const k = e.target.dataset.trk; if (TRK.vistos.has(k)) return; TRK.vistos.add(k); track('impressao', k); io.unobserve(e.target); }), { threshold: .5 });
    document.querySelectorAll('#site [data-trk]').forEach(el => io.observe(el));
  }
  // o que cada item pré-preenche no orçamento: [frente, tipo, pacote, extra, frequência]
  const PRE = {
    'pf-casamentos': ['evento', 'Casamento'], 'pf-prewedding': ['evento', 'Pré-wedding'], 'sv-prewedding': ['evento', 'Pré-wedding'], 'sv-sde': ['evento', null, null, 'sde'], 'pf-15anos': ['evento', '15 anos'], 'pf-corporativo': ['evento', 'Corporativo'], 'pf-festas': ['evento', 'Festa / Show'], 'pf-drone': ['evento', null, null, 'drone'],
    'pf-marcas': ['empresa', 'Fotos de posicionamento / marca', 'marca'], 'pf-reels': ['empresa', 'Conteúdo para Reels e Stories', 'social'],
    'sv-marca': ['empresa', 'Fotos de posicionamento / marca', 'marca'], 'sv-social': ['empresa', 'Conteúdo para Reels e Stories', 'social'], 'sv-inst': ['empresa', 'Vídeo institucional', 'full'],
    'emp-marca': ['empresa', 'Fotos de posicionamento / marca', 'marca'], 'emp-produto': ['empresa', 'Fotos de produto / cardápio', 'marca'], 'emp-reels': ['empresa', 'Conteúdo para Reels e Stories', 'social'],
    'emp-inst': ['empresa', 'Vídeo institucional', 'full'], 'emp-mensal': ['empresa', null, 'full', null, 1], 'emp-campanha': ['empresa', 'Campanha / lançamento', 'full'],
    'emp-peq': ['empresa', null, null, null, null, 'Pequena empresa / MEI'], 'emp-gde': ['empresa', null, null, null, null, 'Grande empresa']
  };
  const irOrcamento = () => { const o = document.getElementById('orcamento'); if (o) o.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  /* ---------- portfólio aberto: vídeo e fotos lado a lado, tudo visível de uma vez ---------- */
  let galK = null;
  function galeria(k) {
    const vd = PF_VIDEO[k]; if (!vd) return;
    let g = document.getElementById('gal');
    if (!g) {
      g = document.createElement('div'); g.id = 'gal'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'galT');
      g.innerHTML = '<div class="galtop"><b id="galT"></b><button type="button" class="galx" aria-label="Fechar">× Fechar</button></div><div class="galcorpo" id="galCorpo"></div><div class="galbot"><button type="button" class="gold" id="galOrc">Quero um orçamento</button></div><div class="galzoom" id="galZoom" hidden><img alt=""><button type="button" class="galx" aria-label="Fechar foto">× Fechar foto</button></div>';
      document.body.appendChild(g);
      g.addEventListener('click', e => {
        const t = e.target, z = g.querySelector('#galZoom');
        if (!z.hidden) { z.hidden = true; return; }
        if (t === g || t.closest('.galtop .galx')) { fecharGal(); return; }
        const f = t.closest('[data-galf]'); if (f) { const im = z.querySelector('img'); im.src = f.dataset.galf; im.alt = f.dataset.alt || ''; z.hidden = false; return; }
        if (t.closest('.galsom')) { const v = g.querySelector('video'); if (v) { v.muted = false; t.closest('.galsom').hidden = true; v.play().catch(() => {}); } return; }
        if (t.closest('#galOrc')) { const k2 = galK; fecharGal(); const el = document.querySelector(`#pf [data-trk="${k2}"]`); if (el) orcamentoDe(el); }
      });
      document.addEventListener('keydown', e => { if (!g.classList.contains('on') || e.key !== 'Escape') return; const z = g.querySelector('#galZoom'); if (!z.hidden) z.hidden = true; else fecharGal(); });
    }
    galK = k;
    const i = PF_TRK.indexOf(k); g.querySelector('#galT').textContent = i >= 0 ? SC[i][1] : 'Portfólio';
    const fs = vd.fotos || [], corpo = g.querySelector('#galCorpo');
    corpo.innerHTML = `<div class="galdup${fs.length && vd.u ? '' : ' um'}${vd.vertical ? ' vert' : ''}">
      ${vd.u ? `<section class="galcol"><h4>Vídeo</h4><div class="galsv"><video src="${vd.u}" poster="${vd.poster || vd.capa || ''}" controls playsinline preload="auto" aria-label="${vd.alt}"></video><button type="button" class="galsom" hidden>Toque para ouvir o som</button></div></section>` : ''}
      ${fs.length ? `<section class="galcol"><h4>Fotos <span>(toque para ampliar)</span></h4><div class="galfotos">${fs.map(([u, alt]) => `<button type="button" data-galf="${u}" data-alt="${alt}" aria-label="Ampliar foto: ${alt}"><img src="${u}" alt="${alt}" loading="lazy"></button>`).join('')}</div></section>` : ''}
    </div>`;
    g.querySelector('#galZoom').hidden = true;
    g.classList.add('on'); document.body.style.overflow = 'hidden'; corpo.scrollTop = 0;
    const v = corpo.querySelector('video');
    if (v) v.play().catch(() => { v.muted = true; corpo.querySelector('.galsom').hidden = false; v.play().catch(() => {}); });
  }
  function fecharGal() { const g = document.getElementById('gal'); if (g) { g.querySelectorAll('video').forEach(v => v.pause()); g.classList.remove('on'); g.querySelector('#galCorpo').innerHTML = ''; } document.body.style.overflow = ''; const el = galK && document.querySelector(`#pf [data-trk="${galK}"]`); if (el) el.focus(); }
  function aoClicarItem(el) {
    const k = el.dataset.trk; track('clique', k);
    orcamentoDe(el);
  }
  function orcamentoDe(el) {
    const k = el.dataset.trk;
    if (el.dataset.pk) { const s = SEG.evento.PK[el.dataset.pk] ? 'evento' : 'empresa'; setSeg(s, null, el.dataset.pk); irOrcamento(); return; }
    const p = PRE[k]; if (!p) return;
    const [s, tipo, pk, extra, freq, porte] = p;
    if (porte && porteEl) porteEl.value = porte;
    if (freq != null && freqEl) freqEl.selectedIndex = freq;
    setSeg(s, tipo, pk);
    if (extra) { const c = document.querySelector(`#adOpts input[value="${extra}"]`); if (c && !c.checked) { c.checked = true; st.ad.add(extra); render(); } }
    irOrcamento();
  }
  document.getElementById('site').addEventListener('click', e => {
    const sg = e.target.closest('[data-seg]'); if (sg) { setSeg(sg.dataset.seg); }
    const el = e.target.closest('[data-trk]'); if (el) aoClicarItem(el);
  });
  document.getElementById('site').addEventListener('keydown', e => { const el = e.target.closest('[data-trk][role="button"]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); aoClicarItem(el); } });

  /* ---------- envio do pedido: vira lead no CRM ---------- */
  function resumoTexto(l) {
    const emp = l.segmento === 'Empresa', dt = l.dataEvento || l.dataDesejada;
    const dtTxt = dt ? C.pd(dt).toLocaleDateString('pt-BR') + (l.hora ? ' às ' + l.hora : '') : 'a definir';
    const extra = [l.empresa ? `Empresa: ${l.empresa}` : '', l.porte ? `Porte: ${l.porte}` : '', l.instagram ? `Instagram / site: ${l.instagram}` : '', l.frequencia ? `Frequência: ${l.frequencia}` : '',
      l.pacote ? `Pacote: ${l.pacote}, ${l.horas}h` : '', l.equipe ? `Equipe: ${l.equipe} profissiona${l.equipe > 1 ? 'is' : 'l'}` : '', l.horaExtraDia ? `Hora extra, só se pedir no dia: ${brl(l.horaExtraDia)}` : '', l.extras && l.extras.length ? `Extras: ${l.extras.join(', ')}` : '', l.pagamento ? `Pagamento preferido: ${l.pagamento}` : '', l.assunto ? `Assunto: ${l.assunto}` : '', l.mensagem ? `Mensagem: ${l.mensagem}` : ''].filter(Boolean);
    const L = [`Olá! Meu nome é ${l.nome}.`, '', `Acabei de solicitar ${l.pacote ? 'um orçamento' : 'um atendimento'} pelo site da Vértice.`, '', `Número do pedido: ${l.pedido}.`, '',
      `Serviço: ${l.servico || l.assunto || 'a definir'}${l.tipoEvento ? ' · ' + l.tipoEvento : ''}`, `Data do ${emp ? 'projeto' : 'evento'}: ${dtTxt}`, `Local: ${l.local || 'a definir'}`];
    if (!emp || l.convidados) L.push(`Quantidade de convidados: ${l.convidados ? l.convidados + ' pessoas' : 'a definir'}`);
    if (l.desloc) L.push('', '*Deslocamento*', ...C.deslocLinhas(l.desloc).map(([n, v]) => `${n}: ${v}`), `Total adicional: ${C.deslocTotalTxt(l.desloc)}`, '', `Pacote e extras: ${brl(l.valorServicos)}`);
    const pd = l.desloc && C.deslocPendente(l.desloc) ? (l.desloc.status === 'a_confirmar' ? ' (sem o deslocamento)' : ' (sem os pedágios)') : '';
    L.push(`Valor estimado${pd}: ${l.valorEstimado ? totTxt(l.valorEstimado) : 'a calcular'}.`);
    if (extra.length) L.push('', ...extra);
    L.push('', 'Gostaria de dar continuidade ao atendimento.', '', `Código para o CRM: ${C.codificarLead(l)}`);
    return L.join('\n');
  }
  // abre o WhatsApp comercial; a janela é reservada no clique para o navegador não bloquear
  function abrirWhats(janela, url) {
    if (!url) { if (janela) try { janela.close(); } catch (e) {} return false; }
    try { if (janela && !janela.closed) { janela.location.href = url; return true; } } catch (e) {}
    try { return !!window.open(url, '_blank', 'noopener'); } catch (e) { return false; }
  }
  async function enviarLead(l, janela) {
    let direto = false;
    if (TRK.interesses.length) l.interesses = TRK.interesses.slice(0, 12);
    // identificação e prazo da pré-reserva nascem no envio
    l.criadoEm = new Date().toISOString(); l.pedido = C.novoPedido(l.criadoEm);
    if (l.origem === 'Site — orçamento') { l.reserva = 'PRÉ-RESERVA'; l.expiraEm = C.somaHoras(l.criadoEm, C.PRAZO_PRE_H); }
    track('pedido', l.origem || 'pedido');
    const bts = [$('#enviar'), $('#cf button')]; bts.forEach(b => { b.disabled = true; }); UI.toast('Registrando seu pedido…');
    // regra: grava primeiro; o WhatsApp só abre depois
    
    const naPlanilha = await salvarPlanilha(l); direto = direto || naPlanilha;
    bts.forEach(b => { b.disabled = false; });
    const txt = resumoTexto(l);
    const wa = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(txt)}` : '';
    const abriu = abrirWhats(janela, wa);
    UI.modal(direto ? 'Pedido registrado' : 'Pedido gerado', `<p>Seu número de pedido é <b class="num" style="color:var(--au2)">${esc(l.pedido)}</b>. Guarde-o para falar com a nossa equipe.</p>
      ${direto ? '<p class="small">O pedido já está registrado no nosso sistema.</p>' : ''}
      ${wa ? `<p>${abriu ? 'Abrimos o WhatsApp da Vértice com a mensagem pronta. Se ele não abriu, use o botão abaixo.' : 'Toque no botão abaixo para enviar a mensagem pronta pelo WhatsApp.'}</p>` : '<p class="small" style="color:#f0d08a">Canal oficial de WhatsApp a confirmar. Por enquanto, copie o resumo e envie à equipe.</p>'}
      <pre class="code">${esc(txt)}</pre>${wa ? `<p><a class="gold" style="display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;text-decoration:none" href="${esc(wa)}" target="_blank" rel="noopener">Abrir WhatsApp</a></p>` : ''}`,
      [['Copiar resumo', () => UI.copiar(txt), 'gold'], ['Fechar', () => UI.fechar()]]);
  }
  const janelaWhats = () => { if (!WHATSAPP) return null; try { return window.open('', '_blank'); } catch (e) { return null; } };
  const val = s => { const el = $(s); return el ? el.value.trim() : ''; };
  $('#enviar').addEventListener('click', () => {
    const nome = $('#nome').value.trim(), emp = st.seg === 'empresa';
    if (!nome) { $('#msg').textContent = 'Preencha seu nome.'; $('#nome').focus(); return; }
    const fone = telValido($('#fone')); if (!fone) { $('#msg').textContent = 'Confira o seu WhatsApp: ' + telErro($('#fone').value); return; }
    if (!$('#data').value) { $('#msg').textContent = 'Informe a data do evento. Se ainda não tem certeza, coloque a mais provável.'; $('#data').focus(); return; }
    if (!$('#evCidade').value.trim()) { $('#msg').textContent = 'Informe a cidade, em Calcule seu deslocamento.'; $('#evCidade').focus(); return; }
    if (!consentiu('lgpd1')) { $('#msg').textContent = 'Para enviar, marque que leu o aviso de privacidade.'; $('#lgpd1').focus(); return; }
    if (DS.espera) { $('#msg').textContent = 'Estamos calculando o deslocamento. Aguarde alguns segundos para ver o total antes de enviar.'; return; }
    const { tot, servicos, t, p, conv, equipe } = calc(), S = seg(), end = lerEnd(), jan = janelaWhats();
    const desloc = DS.d ? Object.assign({}, DS.d, { endereco: end }) : semCalculo(end, 'Endereço incompleto');
    enviarLead(Object.assign({ v: 1, origem: 'Site — orçamento', entrada: C.hojeISO(), segmento: emp ? 'Empresa' : 'Evento', nome, fone, email: $('#email').value.trim(), tipoEvento: t[0], dataEvento: $('#data').value, hora: $('#hora').value,
      consentimento: { em: new Date().toISOString(), versao: PRIV_VERSAO }, local: [$('#local').value.trim(), end.cidade].filter(Boolean).join(', '), desloc, valorServicos: servicos, convidados: conv, equipe, horaExtraDia: p.x, servico: p.n, pacote: p.n, horas: st.h, extras: S.AD.filter(a => st.ad.has(a[0])).map(a => a[1]), valorEstimado: tot, pagamento: (PAY.find(x => x[0] === st.pay) || [])[1] },
      emp ? { empresa: val('#empresa'), porte: val('#porte'), instagram: val('#insta'), frequencia: val('#freq') } : {}), jan);
  });
  $('#cf').addEventListener('submit', e => {
    e.preventDefault();
    const nome = $('#cNome').value.trim();
    if (!nome) { $('#cMsgOk').textContent = 'Preencha seu nome.'; $('#cNome').focus(); return; }
    const fone = telValido($('#cFone')); if (!fone) { $('#cMsgOk').textContent = 'Confira o seu WhatsApp: ' + telErro($('#cFone').value); return; }
    if (!consentiu('lgpd2')) { $('#cMsgOk').textContent = 'Para enviar, marque que leu o aviso de privacidade.'; $('#lgpd2').focus(); return; }
    const ass = $('#cAss').value;
    enviarLead({ v: 1, origem: 'Site — contato', entrada: C.hojeISO(), segmento: /empresa/i.test(ass) ? 'Empresa' : '', nome, fone, consentimento: { em: new Date().toISOString(), versao: PRIV_VERSAO }, assunto: ass, dataDesejada: $('#cData').value, mensagem: $('#cMsg').value.trim(), km: 0 }, janelaWhats());
  });

  /* ---------- avaliações dos clientes ---------- */
  // Com avaliacoesUrl preenchido em js/tabela-site.js, a avaliação vai para a planilha própria e aparece no site na hora.
  // Sem ele, vai para a planilha de pedidos, com origem "Site — avaliação", e o site mostra só o que está em js/avaliacoes.js.
  // Aqui no Claude, quem está logado na equipe grava e lê direto no banco do CRM.
  const AVAL_URL = CN.avaliacoesUrl;
  const AV_COL = 'com/main/avaliacoes', AV_PAG = 6;
  const AV = { lista: [], nota: 0, mostra: AV_PAG, db: null, pronto: false };
  const estrelas = n => { n = Math.round(Number(n) || 0); return '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i>'; };
  const nomePub = n => { const p = String(n || '').trim().split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1][0] + '.' : (p[0] || 'Cliente'); };
  const dataPub = iso => { try { return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }); } catch (e) { return ''; } };
  async function avBanco() {
    if (AV.db !== null) return AV.db || null;
    try {
      if (!(window.claude && window.claude.use)) { AV.db = false; return null; }
      const d = await Promise.race([window.claude.use('db'), new Promise(r => setTimeout(() => r(null), 10000))]);
      AV.db = d || false; return d || null;
    } catch (e) { AV.db = false; return null; }
  }
  async function avCarregar() {
    let ls = [];
    try {
      if (AVAL_URL) { const r = await fetch(AVAL_URL); const j = await r.json(); ls = Array.isArray(j) ? j : (j.avaliacoes || []); }
      else if (window.VAVAL) ls = window.VAVAL;
      else { const d = await avBanco(); if (d) { const q = await d.collection(AV_COL).get(); ls = q.docs.map(x => Object.assign({ id: x.id }, x.data())); } }
    } catch (e) { ls = []; }
    AV.lista = ls.filter(a => !a.oculta && Number(a.nota) >= 1 && Number(a.nota) <= 5).sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
    AV.pronto = true; avDesenhar();
  }
  function avDesenhar() {
    const ls = AV.lista, n = ls.length, media = n ? ls.reduce((t, a) => t + Number(a.nota), 0) / n : 0;
    $('#avMedia').textContent = n ? media.toFixed(1).replace('.', ',') : '—';
    $('#avSt').innerHTML = estrelas(media);
    $('#avTot').textContent = !AV.pronto ? 'Carregando avaliações…' : n ? n + (n === 1 ? ' avaliação' : ' avaliações') : '';
    $('#avBar').innerHTML = [5, 4, 3, 2, 1].map(k => { const c = ls.filter(a => Number(a.nota) === k).length; return `<div><em style="font-style:normal">${k} ★</em><span><i style="width:${n ? c / n * 100 : 0}%"></i></span><em style="font-style:normal;text-align:right">${c}</em></div>`; }).join('');
    $('#avLista').innerHTML = n ? ls.slice(0, AV.mostra).map(a => {
      const resp = a.resposta || C.respostaPadrao(Number(a.nota), a.nome);
      return `<article class="avc"><header><b>${esc(nomePub(a.nome))}</b><span class="small mut">${esc(dataPub(a.em))}${a.servico ? ' · ' + esc(a.servico) : ''}</span></header>
        <div class="st" aria-label="${Number(a.nota)} de 5 estrelas">${estrelas(a.nota)}</div>${a.texto ? `<p>${esc(a.texto)}</p>` : ''}
        ${resp ? `<div class="rp"><b>Resposta da Vértice</b>${esc(resp)}</div>` : ''}</article>`;
    }).join('') : `<div class="avc"><p style="margin:0">${AV.pronto ? 'Ainda não há avaliações publicadas.' : 'Carregando…'}</p></div>`;
    $('#avMais').hidden = n <= AV.mostra;
    document.querySelectorAll('.avm, #avBar').forEach(x => { x.style.display = n ? '' : 'none'; }); // sem nota média enquanto não há avaliação
  }
  function avPick() {
    $('#avPick').innerHTML = [1, 2, 3, 4, 5].map(k => `<button type="button" role="radio" aria-checked="${AV.nota === k}" aria-label="${k} estrela${k > 1 ? 's' : ''}" data-n="${k}" class="${k <= AV.nota ? 'on' : ''}">★</button>`).join('');
  }
  $('#avPick').addEventListener('click', e => { const b = e.target.closest('button[data-n]'); if (!b) return; AV.nota = +b.dataset.n; avPick(); });
  $('#avMais').addEventListener('click', () => { AV.mostra += AV_PAG; avDesenhar(); });
  $('#avForm').addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('#avMsg'), nome = $('#avNome').value.trim(), texto = $('#avTxt').value.trim(), fone = $('#avFone').value.trim();
    if (!AV.nota) { msg.textContent = 'Escolha de 1 a 5 estrelas.'; return; }
    if (nome.length < 2) { msg.textContent = 'Informe o seu nome.'; $('#avNome').focus(); return; }
    if (fone && telErro(fone)) { msg.textContent = 'Confira o WhatsApp: ' + telErro(fone); return; }
    const a = { nome, nota: AV.nota, texto, servico: $('#avServ').value, fone: fone ? digTel(fone) : '', em: new Date().toISOString(), origem: 'Site' };
    a.resposta = C.respostaPadrao(a.nota, nome); a.respostaAuto = true;
    const bt = e.submitter || $('#avForm button[type=submit]'); bt.disabled = true; msg.textContent = 'Enviando…';
    let ok = false;
    try {
      if (AVAL_URL) { const r = await (await fetch(AVAL_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(a) })).json(); ok = !!(r && r.ok); }
      else { const r = await (await fetch(SHEETS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ recebidoEm: a.em, pedido: C.novoPedido(a.em), origem: 'Site — avaliação', segmento: 'Avaliação', nome: a.nome, whatsapp: a.fone || 'não informado', tipo: a.servico, mensagem: `Nota ${a.nota} de 5. ${a.texto}`.trim(), consentimento: 'Sim · ' + a.em, codigoCRM: 'AVALIACAO' }) })).json();
      ok = !!(r && r.ok); }
    } catch (err) { ok = false; }
    bt.disabled = false;
    if (!ok) { msg.textContent = 'Não foi possível enviar agora. Tente de novo em instantes.'; return; }
    if (AVAL_URL) { AV.lista.unshift(Object.assign({}, a)); AV.mostra = Math.max(AV.mostra, AV_PAG); avDesenhar(); }
    $('#avForm').reset(); AV.nota = 0; avPick(); msg.textContent = AVAL_URL ? 'Obrigado! Sua avaliação já está publicada.' : 'Obrigado! Recebemos a sua avaliação. Em breve ela aparece aqui.';
    try { track('avaliacao', String(a.nota)); } catch (e2) {}
  });
  avPick(); avDesenhar(); avCarregar();
  window.VSite = { resumoTexto };
}

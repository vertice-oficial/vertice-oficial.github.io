/* Vértice: funções usadas pelo site público. Gerado por ferramentas/separar-site.js; não edite aqui. */
(function (G) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const pd = s => { const [a, b, c] = String(s).split('-').map(Number); return new Date(a, (b || 1) - 1, c || 1); };
  const hojeISO = () => iso(new Date());
  const PRAZO_PRE_H = 48;
  const somaHoras = (iso, h) => new Date(new Date(iso).getTime() + num(h) * 36e5).toISOString();
  const ALF_PED = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function novoPedido(dataISO) {
    const a = String(dataISO || new Date().toISOString()).slice(0, 4); let x = '';
    const r = typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(5)) : Array.from({ length: 5 }, () => Math.floor(Math.random() * 1e9));
    for (let i = 0; i < 5; i++) x += ALF_PED[r[i] % ALF_PED.length];
    return 'VERT-' + a + '-' + x;
  }
  const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
  const soma = (arr, f) => arr.reduce((a, x) => a + num(f(x)), 0);
  const r2 = v => Math.round(v * 100) / 100;
  const L = (grupo, desc, qtd, mult, unit, tag) => ({ grupo, desc, qtd, mult, unit, tag });
  const normTxt = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const normTabela = t => Object.assign({}, t, { time: t.time || { base: 0, hora: 0 }, pk: Object.fromEntries(Object.entries(t.pk || {}).map(([k, v]) => [k, Object.assign({ p: 1, h: v.x }, v)])) });
  const SITE_TAB = normTabela(G.VTAB || {});
  const faixasDe = f => [[num(f.madrIni), 'madrugada', num(f.madrPct)], [num(f.diaIni), 'dia', num(f.diaPct)], [num(f.noiteIni), 'noite', num(f.noitePct)]].sort((a, b) => a[0] - b[0]).map((x, i, l) => ({ de: x[0], ate: l[(i + 1) % 3][0], nome: x[1], pct: x[2] }));
  const faixaEm = (fs, h) => fs.filter(x => x.de <= h).pop() || fs[fs.length - 1];
  function adicHorario(f, hhmm, horas) {
    const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || ''); if (!m || !(horas > 0)) return { pct: 0, rot: '' };
    const t = +m[1] + +m[2] / 60, fs = faixasDe(f), por = {}, passo = .25, n = Math.round(horas / passo); let soma = 0;
    for (let i = 0; i < n; i++) { const x = faixaEm(fs, (t + i * passo + passo / 2) % 24); soma += x.pct / 100; if (x.pct > 0) por[x.nome] = (por[x.nome] || 0) + 1; }
    return { pct: soma / n, rot: Object.entries(por).sort((a, b) => b[1] - a[1]).map(x => x[0]).join(' e ') };
  }
  const DESLOC_PADRAO = { cidade: 'Indaiatuba', uf: 'SP', enderecoOrigem: '', tarifaKm: 2, criterio: 'rapida', toleranciaPct: 30, pedagio: 'maior', validadeDias: 7, permitirAjuste: true, permitirHospedagem: true };
  function reais(v) { return 'R$ ' + num(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  const kmTxt = v => num(v).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' km';
  const minTxt = m => { m = Math.round(num(m)); const h = Math.floor(m / 60), r = m % 60; return h ? h + 'h' + (r ? ' ' + r + 'min' : '') : r + ' min'; };
  const endTxt = e => e ? [[e.rua, e.numero].filter(Boolean).join(', '), e.compl, [e.cidade, e.uf].filter(Boolean).join(' – '), e.cep ? 'CEP ' + e.cep : ''].filter(Boolean).join(' · ') : '';
  const deslocTotal = d => d ? num(d.ajuste ? d.ajuste.total : d.total) : 0;
  const deslocPendente = d => !!d && !d.ajuste && (d.status === 'a_confirmar' || d.status === 'pedagio_a_confirmar');
  function deslocLinhas(d) {
    if (!d) return [];
    const L = [['Origem', d.origem || '—'], ['Destino', endTxt(d.endereco) || 'a definir']], a = d.ajuste;
    if (a) L.push(['Distância total', kmTxt(a.kmTotal)], ['Valor do deslocamento', reais(a.valorKm)], ['Pedágios', reais(a.pedagios)]);
    else if (d.status === 'incluso') L.push(['Valor do deslocamento', 'Incluso'], ['Pedágios', 'Sem cobrança']);
    else if (d.status === 'a_confirmar') L.push(['Valor do deslocamento', 'A confirmar pela equipe'], ['Pedágios estimados', 'A confirmar pela equipe']);
    else if (d.estimado) L.push(['Distância estimada', kmTxt(d.kmTotal) + ', ida e volta'], ['Já no pacote', kmTxt(d.kmInclusos)], ['Valor do deslocamento', d.valorKm ? reais(d.valorKm) + ' (' + kmTxt(d.kmCobrado) + ' × ' + reais(d.tarifaKm) + ')' : 'Incluso'], ['Pedágios', 'Se houver, a equipe confirma']);
    else L.push(['Distância total', kmTxt(d.kmTotal) + ' (ida ' + kmTxt(d.kmIda) + ' + volta ' + kmTxt(d.kmVolta) + ')'], ['Tempo estimado', 'ida ' + minTxt(d.minIda) + ' · volta ' + minTxt(d.minVolta)],
      ['Rota de referência', d.rotaIda === d.rotaVolta ? d.rotaIda : 'ida por ' + d.rotaIda + ' · volta por ' + d.rotaVolta], ['Valor do deslocamento', reais(d.valorKm) + ' (' + kmTxt(d.kmTotal) + ' × ' + reais(d.tarifaKm) + ')'],
      ['Pedágios estimados', d.politica === 'absorver' ? 'Inclusos' : d.pedagios == null ? 'A confirmar pela equipe' : d.pedagios ? reais(d.pedagios) : 'Sem pedágio na rota']);
    L.push(['Estacionamento', 'Incluso'], ['Hospedagem', a && a.hospedagem ? reais(a.hospedagem) : a ? 'Sem cobrança' : 'Sob avaliação, quando necessária']);
    return L;
  }
  const deslocTotalTxt = d => !d ? '' : d.status === 'a_confirmar' && !d.ajuste ? 'A confirmar' : reais(deslocTotal(d)) + (deslocPendente(d) ? ' + pedágios a confirmar' : '');
  const SITE_ITENS = [
    ['pf-showreel', 'Portfólio', 'Melhores momentos (showreel)', null], ['pf-casamentos', 'Portfólio', 'Casamentos', ['tipoEvento', 'Casamento']], ['pf-prewedding', 'Portfólio', 'Pré-wedding', ['tipoEvento', 'Pré-wedding']], ['pf-15anos', 'Portfólio', 'Aniversários e 15 anos', ['tipoEvento', '15 anos']],
    ['pf-drone', 'Portfólio', 'Drone', ['extra', 'Drone']], ['pf-corporativo', 'Portfólio', 'Corporativo', ['tipoEvento', 'Corporativo']], ['pf-festas', 'Portfólio', 'Festas e shows', ['tipoEvento', 'Festa / Show']],
    ['sv-foto', 'Serviços', 'Cobertura fotográfica', ['servico', 'Fotografia']], ['sv-video', 'Serviços', 'Vídeo do evento', ['servico', 'Filmmaker']], ['sv-prewedding', 'Serviços', 'Pré-wedding', ['tipoEvento', 'Pré-wedding']], ['sv-drone', 'Serviços', 'Drone', ['extra', 'Drone']],
    ['sv-reels', 'Serviços', 'Story Maker', ['extra', 'Story Maker']], ['sv-sde', 'Serviços', 'Same Day Edit', ['extra', 'Same Day Edit']], ['sv-live', 'Serviços', 'Transmissão ao vivo', ['servico', 'Transmissão ao vivo']], ['sv-album', 'Serviços', 'Álbuns e impressos', ['extra', 'Álbum impresso']],
    ['pk-foto', 'Pacotes', 'Fotografia', ['pacote', 'Fotografia']], ['pk-filme', 'Pacotes', 'Filmmaker', ['pacote', 'Filmmaker']], ['pk-combo', 'Pacotes', 'Foto + Vídeo', ['pacote', 'Foto + Vídeo']],
    ['pf-marcas', 'Portfólio', 'Marcas e empresas', ['segmento', 'Empresa']], ['pf-reels', 'Portfólio', 'Reels e Stories', ['tipoEvento', 'Conteúdo para Reels e Stories']],
    ['sv-marca', 'Serviços', 'Fotos de posicionamento de marca', ['tipoEvento', 'Fotos de posicionamento / marca']], ['sv-social', 'Serviços', 'Filmmaker (empresas)', ['pacote', 'Reels e Stories']], ['sv-inst', 'Serviços', 'Vídeo institucional', ['tipoEvento', 'Vídeo institucional']],
    ['emp-peq', 'Empresas', 'Pequenas empresas', ['porte', 'Pequena empresa / MEI']], ['emp-gde', 'Empresas', 'Médias e grandes empresas', ['porte', 'Grande empresa']],
    ['emp-marca', 'Empresas', 'Fotos de posicionamento', ['tipoEvento', 'Fotos de posicionamento / marca']], ['emp-produto', 'Empresas', 'Produto e cardápio', ['tipoEvento', 'Fotos de produto / cardápio']], ['emp-reels', 'Empresas', 'Reels e Stories', ['tipoEvento', 'Conteúdo para Reels e Stories']],
    ['emp-inst', 'Empresas', 'Vídeo institucional', ['tipoEvento', 'Vídeo institucional']], ['emp-mensal', 'Empresas', 'Conteúdo mensal', ['frequencia', 'Conteúdo todo mês (recorrente)']], ['emp-campanha', 'Empresas', 'Campanhas e lançamentos', ['tipoEvento', 'Campanha / lançamento']],
    ['pk-marca', 'Pacotes', 'Ensaio de marca', ['pacote', 'Ensaio de marca']], ['pk-social', 'Pacotes', 'Reels e Stories', ['pacote', 'Reels e Stories']], ['pk-full', 'Pacotes', 'Marca completa', ['pacote', 'Marca completa']]
  ].map(([k, cat, nome, m]) => ({ k, cat, nome, m }));
  function codificarLead(o) { const j = JSON.stringify(o); const b = typeof btoa !== 'undefined' ? btoa(unescape(encodeURIComponent(j))) : Buffer.from(j, 'utf8').toString('base64'); return 'VTX1:' + b; }
  const RESP_PADRAO = {
    5: 'Muito obrigado, {nome}! Ficamos muito felizes em fazer parte desse momento. Conte com a Vértice sempre que precisar.',
    4: 'Obrigado pela avaliação, {nome}! Que bom que você gostou. Se algo pudesse ter sido ainda melhor, conte para a gente: queremos chegar às 5 estrelas na próxima.',
    3: 'Obrigado pelo retorno, {nome}. Queremos entender o que faltou para a sua experiência ser completa. Nossa equipe vai falar com você.',
    2: '{nome}, sentimos muito que a experiência não tenha sido a esperada. Nossa equipe vai entrar em contato para entender o que houve e corrigir.',
    1: '{nome}, pedimos desculpas. Esse não é o padrão da Vértice. Nossa equipe vai falar com você o quanto antes para resolver.'
  };
  const primeiroNome = n => String(n || '').trim().split(/\s+/)[0] || 'cliente';
  const respostaPadrao = (nota, nome, modelos) => String((modelos && modelos[nota]) || RESP_PADRAO[nota] || '').replace(/\{nome\}/g, primeiroNome(nome));
  G.VCore = { SITE_TAB, endTxt, codificarLead, adicHorario, hojeISO, reais, DESLOC_PADRAO, normTxt, deslocLinhas, deslocTotalTxt, kmTxt, pd, r2, deslocTotal, deslocPendente, SITE_ITENS, novoPedido, somaHoras, PRAZO_PRE_H, respostaPadrao };
})(window);

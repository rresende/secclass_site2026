// Pesquisa dos termos do SECClasS (página /pesquisa/). Lê data/secclass.json, gerado por
// scripts/gerar_dados_pesquisa.py: { versao, termos: [[codigo, titulo PT, titulo Uniclass, nacional 0/1], ...] }
(function () {
  var form = document.getElementById('pesquisa');
  if (!form) return;
  var campo = form.elements.q, tabela = form.elements.tabela;
  var estado = document.getElementById('pesquisa-estado');
  var lista = document.getElementById('pesquisa-lista');
  var mais = document.getElementById('pesquisa-mais');
  var POR_PAGINA = 50, SEM_TRADUCAO = 'A aguardar tradução';
  var termos = null, encontrados = [], visiveis = 0, espera;

  // Sem acentos nem maiúsculas: "betao" encontra "Betão".
  function simples(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  // "ss 25 10", "Ss-25-10" e "Ss_25_10" são o mesmo código.
  function comoCodigo(s) { return simples(s).trim().replace(/[\s_.-]+/g, '_'); }

  function pontos(t, codigo, palavras, frase) {
    if (t.cod === codigo) return 0;
    if (t.cod.indexOf(codigo + '_') === 0) return 1;
    if (/^[a-z]{2}(_\d+)+$/.test(codigo)) return t.cod.indexOf(codigo) === 0 ? 2 : -1;
    for (var i = 0; i < palavras.length; i++) {
      if (t.pt.indexOf(palavras[i]) < 0 && t.en.indexOf(palavras[i]) < 0 && t.cod.indexOf(palavras[i]) < 0) return -1;
    }
    if (t.pt === frase || t.en === frase) return 2;
    if (t.pt.indexOf(frase) === 0 || t.en.indexOf(frase) === 0) return 3;
    if ((' ' + t.pt).indexOf(' ' + frase) >= 0 || (' ' + t.en).indexOf(' ' + frase) >= 0) return 4;
    return 5;
  }

  function el(nome, classe, texto) {
    var e = document.createElement(nome);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }

  function mostrarMais() {
    var bloco = document.createDocumentFragment();
    encontrados.slice(visiveis, visiveis + POR_PAGINA).forEach(function (r) {
      var t = r.t.dados, li = el('li', 'termo'), textos = el('div');
      li.appendChild(el('code', '', t[0]));
      var pt = el('p', t[1] === SEM_TRADUCAO ? 'termo-pt termo-falta' : 'termo-pt', t[1]);
      if (t[3]) pt.appendChild(el('span', 'pill', 'Termo nacional'));
      textos.appendChild(pt);
      if (t[2]) { var en = el('p', 'termo-en', t[2]); en.lang = 'en'; textos.appendChild(en); }
      li.appendChild(textos);
      bloco.appendChild(li);
    });
    lista.appendChild(bloco);
    visiveis = Math.min(visiveis + POR_PAGINA, encontrados.length);
    mais.hidden = visiveis >= encontrados.length;
  }

  function procurar() {
    if (!termos) return;
    var frase = simples(campo.value).trim().replace(/\s+/g, ' '), tab = tabela.value;
    var url = new URL(location.href);
    if (frase) url.searchParams.set('q', campo.value.trim()); else url.searchParams.delete('q');
    if (tab) url.searchParams.set('tabela', tab); else url.searchParams.delete('tabela');
    history.replaceState(null, '', url);
    lista.textContent = ''; visiveis = 0; encontrados = [];
    if (!frase && !tab) {
      mais.hidden = true;
      estado.textContent = 'Escreva um termo ou escolha uma tabela.';
      return;
    }
    var codigo = comoCodigo(frase), palavras = frase ? frase.split(' ') : [];
    termos.forEach(function (t, i) {
      if (tab && t.dados[0].split('_')[0] !== tab) return;
      var p = frase ? pontos(t, codigo, palavras, frase) : 0;
      if (p >= 0) encontrados.push({ t: t, p: p, i: i });
    });
    encontrados.sort(function (a, b) { return a.p - b.p || a.i - b.i; });
    var n = encontrados.length;
    estado.textContent = n === 0 ? 'Nenhum termo encontrado. Experimente outra palavra ou retire o filtro de tabela.'
      : n.toLocaleString('pt-PT') + (n === 1 ? ' termo encontrado.' : ' termos encontrados.');
    mostrarMais();
  }

  var inicio = new URLSearchParams(location.search);
  campo.value = inicio.get('q') || '';
  tabela.value = inicio.get('tabela') || '';
  if (tabela.selectedIndex < 0) tabela.value = '';

  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(espera); procurar(); });
  campo.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(procurar, 200); });
  tabela.addEventListener('change', procurar);
  mais.addEventListener('click', mostrarMais);

  fetch(form.dataset.dados)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      termos = d.termos.map(function (t) {
        return { dados: t, cod: t[0].toLowerCase(), pt: simples(t[1]), en: simples(t[2]) };
      });
      procurar();
    })
    .catch(function () { estado.textContent = 'Não foi possível carregar os termos. Recarregue a página ou descarregue as tabelas em Excel.'; });
})();

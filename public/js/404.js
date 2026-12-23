// Encaminha os endereços do WordPress sem equivalente neste site para o mesmo caminho em antigo.secclass.pt.
(function () {
  var destino = 'https://antigo.secclass.pt' + location.pathname + location.search + location.hash;
  document.getElementById('site-antigo').href = destino;
  var antigo = /^\/(\d{4}\/\d{2}\/|artigos\/|relatorios\/|apresentacoes\/|category\/|wp-content\/uploads\/|demonstrador-modelo-\d|product-data-templates)/;
  if (antigo.test(location.pathname)) location.replace(destino);
})();

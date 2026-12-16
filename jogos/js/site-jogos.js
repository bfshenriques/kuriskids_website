/*
 * Os Kuris — ligação entre o site e os jogos da app.
 * Este ficheiro NÃO existe na app Android: é acrescentado ao copiar os jogos
 * para o site (ver scripts/atualizar-jogos.sh).
 *
 *  - jogos/#memoria abre logo esse jogo (os cartões da homepage usam isto);
 *  - acrescenta ao menu um botão para voltar ao site.
 */
(function () {
  'use strict';

  // Botão "voltar ao site", no topo do menu dos jogos.
  var home = document.getElementById('home');
  if (home) {
    var a = document.createElement('a');
    a.href = '../';
    a.textContent = '← Voltar ao site dos Kuris';
    a.setAttribute('style', [
      'display:inline-block', 'margin:12px 0 0 12px', 'padding:8px 14px',
      'border-radius:999px', 'background:#fff4dc', 'color:#3b291b',
      'border:2px solid #9a672d', 'font-weight:800', 'text-decoration:none',
      'font-family:inherit', 'font-size:15px'
    ].join(';'));
    home.insertBefore(a, home.firstChild);
  }

  // Abrir um jogo diretamente a partir do endereço (#id).
  function abrirDoEndereco() {
    var id = decodeURIComponent(location.hash.replace('#', ''));
    if (!id || typeof GAMES_META === 'undefined' || typeof start !== 'function') return;
    if (GAMES_META.some(function (g) { return g.id === id; })) start(id);
  }
  abrirDoEndereco();
  window.addEventListener('hashchange', abrirDoEndereco);

  // Ao voltar ao menu, limpa o #id para não reabrir o jogo ao recarregar.
  var sair = document.getElementById('leave');
  if (sair) sair.addEventListener('click', function () {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
})();

/*
 * Os Kuris — ponte de comunicação entre o menu e os jogos.
 *
 * Os jogos correm num <iframe> dentro do menu. Toda a troca de mensagens
 * (resultados, pontuações, sons e navegação) passa por este ficheiro.
 *
 *  - Num jogo: incluir com <script src="../../js/kuris-ponte.js" data-jogo="<id>"></script>.
 *    Fica disponível window.KurisReport(resultado) e window.KurisPonte.voltarAoMenu().
 *    Os toques em botões e no canvas enviam pedidos de som ao menu.
 *  - No menu: chamar KurisPonte.ligarMenu({...}) uma vez (ver js/menu.js).
 *
 * O menu só aceita mensagens do <iframe> do jogo ativo, da mesma origem,
 * e com o formato esperado.
 */
(function () {
  'use strict';

  var SONS_VALIDOS = ['tap', 'action', 'collect', 'hit'];

  function eObjeto(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  // ---------------------------------------------------------------
  // Lado do menu
  // ---------------------------------------------------------------
  function ligarMenu(opcoes) {
    window.addEventListener('message', function (e) {
      var frame = opcoes.frame();
      if (!frame || e.source !== frame.contentWindow) return;
      if (e.origin !== window.location.origin) return;
      var d = e.data;
      if (!eObjeto(d) || typeof d.game !== 'string' || d.game !== opcoes.jogoAtivo()) return;

      if (d.kurisSfx === true) {
        if (SONS_VALIDOS.indexOf(d.kind) !== -1) opcoes.som(d.kind);
      } else if (d.kurisResult === true) {
        if (eObjeto(d.result) && typeof d.result.type === 'string') opcoes.resultado(d.game, d.result);
      } else if (d.kurisNav === 'menu') {
        if (opcoes.navegar) opcoes.navegar('menu');
      }
    });
  }

  // ---------------------------------------------------------------
  // Lado do jogo
  // ---------------------------------------------------------------
  var script = document.currentScript;
  var jogo = script && script.dataset ? script.dataset.jogo : null;

  function enviar(mensagem) {
    try { parent.postMessage(mensagem, window.location.origin === 'null' ? '*' : window.location.origin); } catch (e) {}
  }

  if (jogo && window.parent !== window) {
    window.KurisReport = function (result) {
      enviar({ kurisResult: true, game: jogo, result: result });
    };

    // Sons de toque: botões ('tap') e canvas ('action').
    document.addEventListener('click', function (e) {
      if (e.target.closest('button,[role="button"],.btn')) enviar({ kurisSfx: true, game: jogo, kind: 'tap' });
    }, true);
    var ultimo = 0;
    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button,[role="button"],.btn')) return;
      var t = Date.now();
      if (t - ultimo < 180) return;
      ultimo = t;
      if (e.target.closest('canvas')) enviar({ kurisSfx: true, game: jogo, kind: 'action' });
    }, { capture: true, passive: true });
  }

  window.KurisPonte = {
    ligarMenu: ligarMenu,
    voltarAoMenu: function () { if (jogo) enviar({ kurisNav: 'menu', game: jogo }); }
  };
})();

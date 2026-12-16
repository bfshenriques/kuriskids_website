// Botão (ou gesto) voltar do Android.
//
// Fecha primeiro o que estiver aberto por cima, e só sai da app no ecrã inicial:
//   galeria aberta  -> fecha a galeria
//   perfil aberto   -> fecha o perfil
//   aviso "Voltar ao menu?" aberto -> fecha o aviso e continua o jogo
//   dentro de um jogo -> mostra o aviso "Voltar ao menu?"
//   painel de som aberto -> fecha o painel
//   ecrã inicial   -> sai da app
//
// No Android, o plugin @capacitor/app regista o botão através do OnBackPressedDispatcher,
// por isso funciona também com o "voltar preditivo" do Android 16.
// No browser não há botão voltar nativo: kurisVoltar() pode ser chamado pelos testes.
(function () {
  'use strict';

  function aberto(id, classe) {
    const el = document.getElementById(id);
    return !!el && el.classList.contains(classe);
  }

  function kurisVoltar() {
    if (aberto('galleryPanel', 'active')) { document.getElementById('galleryClose').click(); return 'galeria'; }
    if (aberto('profilePanel', 'active')) { document.getElementById('profileClose').click(); return 'perfil'; }
    if (aberto('confirm', 'show')) { document.getElementById('stay').click(); return 'continuar'; }
    if (active) { document.getElementById('back').click(); return 'aviso'; }
    if (aberto('audioPanel', 'show')) { document.getElementById('audioPanel').classList.remove('show'); return 'som'; }
    return 'sair';
  }
  window.kurisVoltar = kurisVoltar;

  const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (App && typeof App.addListener === 'function') {
    App.addListener('backButton', function () {
      if (kurisVoltar() === 'sair') App.exitApp();
    });
  }
})();

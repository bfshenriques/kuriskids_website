// Ecrã inicial: cartões dos jogos, abrir/fechar jogos e diálogo de saída.

const $=id=>document.getElementById(id);let active=null;
function updateOrientationTip(){}
function restoreOrientation(){}
// reiniciar=true recarrega o jogo sem contar uma partida nova nem uma visita.
function start(id,reiniciar=false){const g=GAMES_META.find(x=>x.id===id);if(!g)return;active=id;if(!reiniciar){profile.sessions++;profile.visits[id]=(profile.visits[id]||0)+1;updateAchievements();saveProfile();}$('name').textContent=g.emoji+' '+g.title;$('viewer').classList.add('active');$('home').style.display='none';document.body.style.overflow='hidden';$('frame').src='jogos/'+id+'/index.html';updateOrientationTip();}
function leave(){syncRecords();saveProfile();renderProfile(); $('confirm').classList.remove('show');$('frame').src='about:blank';$('viewer').classList.remove('active');$('home').style.display='';document.body.style.overflow='';active=null;updateOrientationTip();restoreOrientation();updateMenuMusic();}
GAMES_META.forEach(g=>{const el=document.createElement('button');el.className='game';el.type='button';el.innerHTML=`<img class="game-art" src="${GAME_ART[g.id]}" alt="Ilustração de ${g.title}"><span class="play">▶ JOGAR</span>`;el.setAttribute('aria-label','Jogar '+g.title);el.addEventListener('click',()=>start(g.id));$('games').insertBefore(el,$('galleryOpen'))});
$('back').onclick=()=>{$('confirm').classList.add('show')};$('stay').onclick=()=>{$('confirm').classList.remove('show')};$('leave').onclick=leave;$('restart').onclick=()=>{if(active)start(active,true)};
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){$('confirm').classList.toggle('show')}});

// Mensagens dos jogos: sons, resultados e navegação (validação em kuris-ponte.js).
KurisPonte.ligarMenu({
 frame:()=>document.getElementById('frame'),
 jogoAtivo:()=>active,
 som:kind=>playKurisSfx(kind),
 resultado:(jogo,result)=>{
  // Som de celebração/derrota apenas quando o jogo comunica um resultado final.
  if(result.type==='finish')playKurisSfx(result.won===false?'lose':'win');
  else if(jogo==='pontaria'&&result.type==='shot'&&result.hit===true)playKurisSfx('hit');
  acceptGameResult(jogo,result);
 },
 navegar:()=>{$('confirm').classList.add('show')}
});

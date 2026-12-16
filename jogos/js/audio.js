// Música do menu e efeitos sonoros (preferências guardadas em os-kuris-audio-v1).

// Banda sonora original, independente e reutilizável na futura BD animada.
const KURIS_MENU_MUSIC='audio/musica.mp3'; KURIS_AUDIO_KEY='os-kuris-audio-v1';
const kurisAudioState={music:true,effects:true,volume:60};
try{Object.assign(kurisAudioState,JSON.parse(localStorage.getItem(KURIS_AUDIO_KEY)||'{}'))}catch(e){}
const kurisMusic=new Audio(KURIS_MENU_MUSIC);kurisMusic.loop=true;kurisMusic.preload='auto';
let kurisAudioUnlocked=false,kurisSoundCtx=null;
function saveAudioPrefs(){try{localStorage.setItem(KURIS_AUDIO_KEY,JSON.stringify(kurisAudioState))}catch(e){}}
function updateMenuMusic(){
 const status=document.getElementById('audioStatus'),btn=document.getElementById('audioPlayNow');
 kurisMusic.volume=kurisAudioState.volume/100*.75;
 if(kurisAudioUnlocked&&kurisAudioState.music&&!document.hidden&&kurisAudioState.volume>0){ // toca no menu e durante os jogos
  const p=kurisMusic.play();
  if(p&&p.then)p.then(()=>{if(status)status.textContent='♪ Música a tocar';if(btn)btn.textContent='⏸ PAUSAR MÚSICA'}).catch(()=>{if(status)status.textContent='Não foi possível iniciar. Toca novamente em ▶ TOCAR MÚSICA.'});
 }else{kurisMusic.pause();if(btn)btn.textContent='▶ TOCAR MÚSICA';if(status)status.textContent=kurisAudioState.music?'Música em pausa':'Música desligada nas opções';}
} 
function playMenuClick(){if(!kurisAudioUnlocked||!kurisAudioState.effects||!kurisAudioState.volume)return;try{kurisSoundCtx=kurisSoundCtx||new (window.AudioContext||window.webkitAudioContext)();if(kurisSoundCtx.state==='suspended')kurisSoundCtx.resume();const t=kurisSoundCtx.currentTime;const o=kurisSoundCtx.createOscillator(),g=kurisSoundCtx.createGain();o.type='sine';o.frequency.setValueAtTime(560,t);o.frequency.exponentialRampToValueAtTime(350,t+.085);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09*kurisAudioState.volume/100,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+.11);o.connect(g);g.connect(kurisSoundCtx.destination);o.start(t);o.stop(t+.12)}catch(e){}}
document.getElementById('audioMusic').checked=!!kurisAudioState.music;
document.getElementById('audioEffects').checked=!!kurisAudioState.effects;
document.getElementById('audioVolume').value=kurisAudioState.volume;
document.getElementById('audioOpen').addEventListener('click',()=>document.getElementById('audioPanel').classList.toggle('show'));
document.getElementById('audioPlayNow').addEventListener('click',()=>{kurisAudioUnlocked=true;if(!kurisAudioState.music){kurisAudioState.music=true;document.getElementById('audioMusic').checked=true;saveAudioPrefs()}if(kurisMusic.paused){updateMenuMusic()}else{kurisMusic.pause();document.getElementById('audioPlayNow').textContent='▶ TOCAR MÚSICA';document.getElementById('audioStatus').textContent='Música em pausa'}});
document.getElementById('audioMusic').addEventListener('change',e=>{kurisAudioState.music=e.target.checked;saveAudioPrefs();updateMenuMusic()});
document.getElementById('audioEffects').addEventListener('change',e=>{kurisAudioState.effects=e.target.checked;saveAudioPrefs()});
document.getElementById('audioVolume').addEventListener('input',e=>{kurisAudioState.volume=Number(e.target.value);saveAudioPrefs();updateMenuMusic()});
document.addEventListener('click',()=>{if(!kurisAudioUnlocked){kurisAudioUnlocked=true;updateMenuMusic()}},{capture:true});
document.addEventListener('click',e=>{if(e.target.closest('button'))playMenuClick()},true);
document.addEventListener('visibilitychange',updateMenuMusic);

// Efeitos leves e originais, sintetizados localmente (sem ficheiros externos).
// Independentes da música de menu e sujeitos às mesmas preferências.
const KURIS_SFX_COOLDOWN={};
function playKurisSfx(kind){
 if(!kurisAudioUnlocked||!kurisAudioState.effects||!kurisAudioState.volume)return;
 const now=performance.now(),delay=kind==='action'?140:kind==='tap'?85:300;
 if(now-(KURIS_SFX_COOLDOWN[kind]||0)<delay)return;
 KURIS_SFX_COOLDOWN[kind]=now;
 try{
  kurisSoundCtx=kurisSoundCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(kurisSoundCtx.state==='suspended')kurisSoundCtx.resume();
  const ctx=kurisSoundCtx, t=ctx.currentTime, vol=kurisAudioState.volume/100;
  function tone(freq,start,dur,type='sine',gain=.07,endFreq){
   const osc=ctx.createOscillator(),env=ctx.createGain();osc.type=type;
   osc.frequency.setValueAtTime(freq,t+start);
   if(endFreq)osc.frequency.exponentialRampToValueAtTime(endFreq,t+start+dur);
   env.gain.setValueAtTime(.0001,t+start);
   env.gain.exponentialRampToValueAtTime(Math.max(.0002,gain*vol),t+start+.008);
   env.gain.exponentialRampToValueAtTime(.0001,t+start+dur);
   osc.connect(env);env.connect(ctx.destination);osc.start(t+start);osc.stop(t+start+dur+.015);
  }
  if(kind==='win'){tone(392,0,.17,'triangle',.09);tone(523,.14,.18,'triangle',.09);tone(659,.29,.26,'triangle',.10);tone(784,.49,.34,'triangle',.08)}
  else if(kind==='lose'){tone(330,0,.19,'triangle',.065,270);tone(260,.18,.27,'triangle',.06,170)}
  else if(kind==='hit'){tone(260,0,.09,'triangle',.12,105);tone(130,.06,.16,'sine',.10,65)}
  else if(kind==='collect'){tone(630,0,.09,'sine',.06);tone(840,.075,.14,'sine',.065)}
  else if(kind==='action'){tone(420,0,.055,'triangle',.035,290)}
  else if(kind==='tap'){tone(470,0,.045,'triangle',.03,390)}
 }catch(e){}
}

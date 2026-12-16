(function(){
const $=id=>document.getElementById(id);
const IMG={"luki": "imagens/luki.webp", "puki": "imagens/puki.webp", "fuzi": "imagens/fuzi.webp", "mauzi": "../../imagens/personagens/mauzi.webp", "lola": "imagens/lola.webp", "bupi": "imagens/bupi.webp", "bufu": "imagens/bufu.webp", "bulo": "imagens/bulo.webp", "giri": "imagens/giri.webp", "leo": "imagens/leo.webp", "guni": "imagens/guni.webp"};
const PAW='<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#3a2414"><ellipse cx="50" cy="66" rx="24" ry="20"/><ellipse cx="22" cy="40" rx="10" ry="13" transform="rotate(-20 22 40)"/><ellipse cx="40" cy="24" rx="10" ry="13" transform="rotate(-6 40 24)"/><ellipse cx="60" cy="24" rx="10" ry="13" transform="rotate(6 60 24)"/><ellipse cx="78" cy="40" rx="10" ry="13" transform="rotate(20 78 40)"/></g></svg>';
const CH={
 luki:{name:'Luki',acc:'#f08a8a',line:'Mauzinho na aparência. Herói no coração.'},
 puki:{name:'Puki',acc:'#9fd0f2',line:'Juntos tudo é mais divertido!'},
 fuzi:{name:'Fuzi',acc:'#a6d98a',line:'Grandes desafios fazem grandes amigos!'},
 mauzi:{name:'Mauzi',acc:'#e88a8f',line:'Todos acabam por me obedecer.'},
 lola:{name:'Lola',acc:'#c9b0ea',line:'Sorrisos enganam. Resultados não.'},
 bupi:{name:'Bupi',acc:'#f5cf6e',line:'Trabalho é trabalho, mas diversão também conta!'},
 bufu:{name:'Bufu',acc:'#d9a0a4',line:'Respeito não se pede. Impõe-se.'},
 bulo:{name:'Bulo',acc:'#f0c968',line:'Confusão hoje? Estou dentro!'},
 giri:{name:'Giri',acc:'#c9b0ea',line:'Boa comida, boas amizades, um mundo melhor!'},
 leo:{name:'Leo',acc:'#f5cf6e',line:'Uma cidade segura é construída com pessoas corajosas!'}
};
const GUNI_LINES=['Os Gunis estão por todo o lado!','Mais um para os Gunis, ha ha!','Força ao serviço do Mauzi!'];
const LEVELS=[
 {id:'facil',label:'Fácil',pairs:['luki','puki','fuzi','mauzi','lola','bupi'],gunis:3},
 {id:'normal',label:'Normal',pairs:['luki','puki','fuzi','mauzi','lola','bupi','bufu','bulo'],gunis:4},
 {id:'dificil',label:'Difícil',pairs:['luki','puki','fuzi','mauzi','lola','bupi','bufu','bulo','giri','leo'],gunis:5}
];
const LOSE_AT=3;

let lvl=1,cards=[],first=null,lock=true,pairs=0,moves=0,found=0,secs=0,timer=null,playing=false;
let paused=false,runId=0,roundTimeouts=[],audioCtx=null,soundOn=true,previewRemaining=0,previewEnd=0,previewTimeout=null;
try{soundOn=localStorage.getItem('kuris-sound')!=='off';}catch(e){}
function later(fn,ms){const id=runId;const t=setTimeout(()=>{if(id===runId&&!paused)fn();},ms);roundTimeouts.push(t);return t;}
function clearRound(){runId++;roundTimeouts.forEach(clearTimeout);roundTimeouts=[];clearTimeout(previewTimeout);clearInterval(timer);timer=null;}
function tone(freq=440,dur=.08,type='sine'){
 if(!soundOn)return;
 try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();
 const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+dur);}catch(e){}
}
function updateSound(){$('soundBtn').textContent=soundOn?'🔊':'🔇';$('soundBtn').setAttribute('aria-label',soundOn?'Desligar som':'Ligar som');}
$('soundBtn').onclick=()=>{soundOn=!soundOn;try{localStorage.setItem('kuris-sound',soundOn?'on':'off');}catch(e){}updateSound();if(soundOn)tone();};updateSound();
function startClock(){clearInterval(timer);timer=setInterval(()=>{if(playing&&!paused){secs++;$('sTime').textContent=fmt(secs);}},1000);}
function pause(){if(!playing||paused)return;paused=true;clearInterval(timer);timer=null;
 if(previewEnd){previewRemaining=Math.max(0,previewEnd-Date.now());clearTimeout(previewTimeout);previewTimeout=null;}
 $('pauseDlg').hidden=false;$('board').classList.add('is-paused');$('pauseBtn').disabled=true;}
function resume(){if(!paused)return;paused=false;$('pauseDlg').hidden=true;$('board').classList.remove('is-paused');$('pauseBtn').disabled=false;
 if(previewEnd){previewEnd=Date.now()+previewRemaining;previewTimeout=later(finishPreview,previewRemaining);}else if(playing)startClock();}
$('pauseBtn').onclick=pause;$('resumeBtn').onclick=resume;
function toLevels(){clearRound();playing=false;paused=false;previewEnd=0;$('pauseDlg').hidden=true;$('board').classList.remove('is-paused');$('pauseBtn').disabled=false;$('endDlg').hidden=true;$('bubble').hidden=true;$('banner').hidden=true;renderLevels();$('startDlg').hidden=false;}
$('pauseMenuBtn').onclick=toLevels;
function finishPreview(){previewEnd=0;cards.forEach(c=>setUp(c,false));later(()=>{lock=false;startClock();banner('COMEÇA!',700);},450);}

function load(){try{return JSON.parse(localStorage.getItem('kuris-mem2')||'{}');}catch(e){return {};}}
function save(o){try{localStorage.setItem('kuris-mem2',JSON.stringify(o));}catch(e){}}
const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');

$('cast').innerHTML=['luki','puki','fuzi','mauzi','lola','bupi'].map(k=>'<img src="'+IMG[k]+'" alt="'+CH[k].name+'">').join('');
function renderLevels(){
  const best=load();$('levels').innerHTML='';
  LEVELS.forEach((L,i)=>{
    const b=document.createElement('button');b.type='button';b.className='lvl panel';b.setAttribute('aria-pressed',String(i===lvl));b.setAttribute('aria-label',L.label+(i===lvl?' — selecionado':' — selecionar')); 
    const r=best[L.id];
    b.innerHTML='<b>'+L.label+'</b><span>'+L.pairs.length+' pares · '+L.gunis+' Gunis</span><em>'+(i===lvl?'✓ SELECIONADO':(r?'★'.repeat(r.stars||0)+' '+r.m+' jogadas':''))+'</em>';
    b.onclick=()=>{lvl=i;renderLevels();};
    $('levels').appendChild(b);
  });
  const info=$('levelChoice');if(info)info.textContent='✓ Nível escolhido: '+LEVELS[lvl].label;
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function build(){
  const L=LEVELS[lvl];
  const keys=shuffle([...L.pairs,...L.pairs,...Array(L.gunis).fill('guni')]);
  const grid=$('grid');grid.innerHTML='';
  cards=keys.map(k=>{
    const isG=k==='guni',d=isG?{name:'Gunis',acc:'#8a2323'}:CH[k];
    const el=document.createElement('button');el.type='button';el.className='card'+(isG?' guni':'');el.setAttribute('aria-label','Carta virada para baixo');
    el.innerHTML='<div class="inner"><div class="side back">'+PAW+'<div class="tag">OS KURIS</div></div>'+
      '<div class="side front" style="--acc:'+d.acc+'"><img src="'+IMG[k]+'" alt="" draggable="false">'+(isG?'<span class="sfx">APANHADO!</span>':'')+'<div class="name">'+d.name+'</div></div></div>';
    const c={k,el,up:false,done:false,guni:isG};
    el.onclick=()=>flip(c);
    grid.appendChild(el);return c;
  });
  fit();
}
function fit(){
  const n=cards.length;if(!n)return;
  const board=$('board'),W=board.clientWidth,H=board.clientHeight-10;
  const gap=W<500?6:10;let best={cw:0,cols:4};
  for(let cols=3;cols<=10;cols++){
    const rows=Math.ceil(n/cols);
    const cw=Math.min((W-gap*(cols-1))/cols,((H-gap*(rows-1))/rows)*0.75,180);
    if(cw>best.cw+0.5)best={cw,cols};
  }
  document.documentElement.style.setProperty('--cw',Math.floor(best.cw)+'px');
  const g=$('grid').style;g.setProperty('--cols',best.cols);g.setProperty('--gap',gap+'px');
}
addEventListener('resize',fit);
function setUp(c,up){c.up=up;c.el.classList.toggle('up',up);c.el.setAttribute('aria-label',up?(c.guni?'Símbolo dos Gunis':CH[c.k].name):'Carta virada para baixo');}
function hud(){
  const L=LEVELS[lvl];
  $('sPairs').textContent=pairs+'/'+L.pairs.length;$('sMoves').textContent=moves;$('sTime').textContent=fmt(secs);
  $('sGunis').innerHTML=Array.from({length:LOSE_AT},(_,i)=>'<div class="gslot'+(i<found?' on':'')+'"></div>').join('');
}
let bubbleT=null;
function say(c,who,text){
  const b=$('bubble'),r=c.el.getBoundingClientRect();
  b.innerHTML='<b>'+who+'</b>'+text;b.hidden=false;
  b.style.left=Math.max(115,Math.min(innerWidth-115,r.left+r.width/2))+'px';b.style.top=Math.max(80,r.top+8)+'px';
  clearTimeout(bubbleT);bubbleT=setTimeout(()=>{b.hidden=true;},2000);
}
function banner(t,ms){const b=$('banner');b.textContent=t;b.hidden=false;setTimeout(()=>{b.hidden=true;},ms||1200);}

function flip(c){
  if(lock||c.up||c.done||!playing||paused)return;
  tone(c.guni?190:510,.07);
  setUp(c,true);
  if(c.guni){
    c.done=true;found++;moves++;lock=true;c.el.classList.add('hit');hud();
    say(c,'Mauzi',found>=LOSE_AT?'Apanhei-vos! Os Gunis ganham!':GUNI_LINES[(found-1)%GUNI_LINES.length]+' Faltam '+(LOSE_AT-found)+'…');
    const f=first;first=null;
    tone(180,.25,'sawtooth');later(()=>{if(found>=LOSE_AT){end(false);return;}if(f)setUp(f,false);lock=false;},1050);
    return;
  }
  if(!first){first=c;return;}
  moves++;const a=first;first=null;
  if(a.k===c.k){
    tone(780,.16);later(()=>tone(1040,.18),110);a.done=c.done=true;pairs++;a.el.classList.add('match');c.el.classList.add('match');
    say(c,CH[c.k].name,CH[c.k].line);hud();
    if(pairs===LEVELS[lvl].pairs.length){lock=true;later(()=>end(true),1000);}
  }else{lock=true;hud();tone(270,.14,'triangle');later(()=>{setUp(a,false);setUp(c,false);lock=false;},850);}
}
function start(){
  clearRound();paused=false;previewEnd=0;$('board').classList.remove('is-paused');$('pauseDlg').hidden=true;$('pauseBtn').disabled=false;
  $('startDlg').hidden=true;$('endDlg').hidden=true;$('bubble').hidden=true;
  pairs=moves=found=secs=0;first=null;lock=true;playing=true;
  build();hud();cards.forEach(c=>setUp(c,true));
  const duration=[2000,3000,4000][lvl];previewRemaining=duration;previewEnd=Date.now()+duration;
  banner('MEMORIZA! '+duration/1000+'s',1300);
  previewTimeout=later(finishPreview,duration);
}
function heroHTML(k,acc,text){return '<div class="pic" style="--acc:'+acc+'"><img src="'+IMG[k]+'" alt="'+CH[k].name+'"></div><div class="say">'+text+'</div>';}
function end(won){window.KurisReport?.({type:'finish',won:!!won,moves,seconds:secs,level:LEVELS[lvl].label});
  playing=false;clearRound();previewEnd=0;lock=true;
  const L=LEVELS[lvl];
  $('eMoves').textContent=moves;$('eTime').textContent=fmt(secs);$('eGunis').textContent=found;
  if(won){
    $('endCap').textContent='Nível '+L.label;
    $('endTitle').innerHTML='Todos os <span>pares!</span>';
    $('endHero').innerHTML=heroHTML('luki',CH.luki.acc,'Vês? Os Gunis não nos apanham!');
    const best=load(),r=best[L.id];
    const stars=moves<=L.pairs.length+2?3:moves<=L.pairs.length*2?2:1;
    $('endStars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars)+' · '+stars+' estrela'+(stars>1?'s':'');
    if(!r||moves<r.m||(moves===r.m&&secs<r.t)){best[L.id]={m:moves,t:secs,stars:Math.max(stars,r?.stars||0)};save(best);$('endBest').textContent=r?'Novo recorde de jogadas!':'Primeiro recorde neste nível.';}
    else {if(stars>(r.stars||0)){best[L.id].stars=stars;save(best);} $('endBest').textContent='Recorde neste nível: '+r.m+' jogadas.';}
    banner('BOA!',1000);
  }else{
    $('endStars').textContent='☆☆☆ · Tenta novamente';
    $('endCap').textContent='Nível '+L.label+' · '+pairs+' de '+L.pairs.length+' pares';
    $('endTitle').innerHTML='Os Gunis <span>ganharam!</span>';
    $('endHero').innerHTML=heroHTML('mauzi',CH.mauzi.acc,'Todos acabam por me obedecer. Ha ha ha!');
    $('endBest').textContent='Encontraste '+LOSE_AT+' símbolos dos Gunis. Na próxima, memoriza bem onde estão no início.';
    cards.forEach(c=>{if(!c.up)setUp(c,true);});
  }
  later(()=>{$('endDlg').hidden=false;},won?900:800);
}
$('playBtn').onclick=start;$('againBtn').onclick=start;
$('toMenu').onclick=toLevels;
$('menuBtn').onclick=toLevels;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!paused)pause();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(paused)resume();else if(playing)pause();}});

renderLevels();build();hud();
cards.forEach((c,i)=>{if(i%3===0)setUp(c,true);});
})();

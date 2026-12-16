window.addEventListener("error",e=>{const r=document.getElementById("roundStatus");if(r)r.textContent="Erro de execução: "+e.message;});
(function(){
const $=id=>document.getElementById(id);
const ART={"luki": "imagens/luki.webp", "puki": "imagens/puki.webp", "fuzi": "imagens/fuzi.webp", "mauzi": "imagens/mauzi.webp"};

const HEROES=[
 {k:'luki',art:'o',name:'Luki',found:'Encontraste-me! Só tenho ideias boas!'},
 {k:'puki',art:'a',name:'Puki',found:'Yupiii! Encontraste-me!'},
 {k:'fuzi',art:'o',name:'Fuzi',found:'Finalmente! Já estava a ficar apertado aqui.'}
];
const LV={3:{swaps:6,ms:520},4:{swaps:9,ms:440},5:{swaps:12,ms:380}};
const TAUNT=['Ha ha ha! Todos acabam por me obedecer.','Errado! Os Gunis ganham sempre.','Estratégia sempre à frente, ha ha!','Tão perto… e tão longe!'];
const SHUFFLE=['Olha bem… ou não!','Mais depressa, mais depressa!','Ninguém segue as minhas mãos!'];
const CUP='<svg viewBox="0 0 100 118" aria-hidden="true"><defs><linearGradient id="wd" x1="0" x2="1"><stop offset="0" stop-color="#c88a4f"/><stop offset=".5" stop-color="#a86a35"/><stop offset="1" stop-color="#6e4120"/></linearGradient></defs>'+
 '<g stroke="#24202b" stroke-width="3" stroke-linejoin="round">'+
 '<path d="M84 46 C 100 50 100 84 86 88" fill="none" stroke-width="12"/><path d="M84 46 C 100 50 100 84 86 88" fill="none" stroke="#8a5a2e" stroke-width="6"/>'+
 '<path d="M24 10 Q50 2 76 10 L88 100 Q50 110 12 100 Z" fill="url(#wd)"/>'+
 '<path d="M36 8 L30 104 M50 5 L50 107 M64 8 L70 104" stroke="#5e3a1c" stroke-width="1.6" fill="none" opacity=".7"/>'+
 '<path d="M20 30 Q50 22 80 30 L82 40 Q50 32 18 40 Z" fill="#4a3324"/>'+
 '<path d="M14 84 Q50 76 86 84 L87 94 Q50 86 13 94 Z" fill="#4a3324"/>'+
 '<circle cx="30" cy="35" r="2.2" fill="#e8b84a" stroke-width="1.2"/><circle cx="70" cy="35" r="2.2" fill="#e8b84a" stroke-width="1.2"/><circle cx="26" cy="89" r="2.2" fill="#e8b84a" stroke-width="1.2"/><circle cx="74" cy="89" r="2.2" fill="#e8b84a" stroke-width="1.2"/>'+
 '<path d="M12 100 Q50 110 88 100 L88 106 Q50 117 12 106 Z" fill="#7a4a24"/>'+
 '<path d="M23 7 Q50 1 77 7 L78 15 Q50 9 22 15 Z" fill="#5e3a1c"/>'+'<path d="M12 104 Q50 113 88 104" fill="none" stroke="#3a2414" stroke-width="2"/>'+
 '</g><path d="M30 14 L24 96" stroke="rgba(255,240,210,.45)" stroke-width="5" stroke-linecap="round"/></svg>';

let n=4,cups=[],heroCup=null,hero=HEROES[0],phase='idle',streak=0,total=0,tries=0;
const bestBy={};try{Object.assign(bestBy,JSON.parse(localStorage.getItem('kuris-copos')||'{}'));}catch(e){}
let audio=null;let soundOn=true;let points=0;let stars=0;
function beep(f,len,type){if(!soundOn)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(0.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+len);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+len);}catch(e){}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function geom(){
  const W=$('table').clientWidth,sp=Math.min(150,W/n),cw=Math.min(118,sp*0.82);
  return {W,sp,cw,x:i=>W/2+(i-(n-1)/2)*sp-cw/2};
}
function place(){
  const g=geom();$('table').style.setProperty('--cw',g.cw+'px');$('table').style.setProperty('--hw',(g.cw*0.78)+'px');
  cups.forEach(c=>c.el.style.setProperty('--x',g.x(c.slot)+'px'));
  if(heroCup)$('hero').style.setProperty('--x',(g.x(heroCup.slot)+g.cw*0.11)+'px');
}
addEventListener('resize',place);
function build(){
  const box=$('cups');box.innerHTML='';cups=[];
  for(let i=0;i<n;i++){
    const el=document.createElement('div');el.className='slot';
    el.innerHTML='<button class="cup" type="button" aria-label="Copo '+(i+1)+'"><div class="lift">'+CUP+'</div><div class="shadow"></div></button>';
    const c={el,btn:el.firstChild,slot:i};
    c.btn.onclick=()=>pick(c);c.btn.disabled=true;
    box.appendChild(el);cups.push(c);
  }
  heroCup=null;$('hero').classList.add('ghost');place();
}
function hud(){
  $('sStreak').textContent=streak;$('sBest').textContent=bestBy[n]||0;$('sTotal').textContent=total;$('sTries').textContent=tries;
  document.querySelectorAll('.lv').forEach(b=>{const active=+b.dataset.n===n;b.setAttribute('aria-pressed',String(active));b.classList.toggle('is-selected',active);b.disabled=phase!=='idle';});
}
function talk(who,text){$('say').innerHTML='<b>'+who.toUpperCase()+'</b><br>'+text;}
function mark(text,color){const m=$('mark');m.textContent=text;m.style.color=color;m.hidden=false;setTimeout(()=>{m.hidden=true;},1100);}
function lift(c,up){c.btn.classList.toggle('up',up);}

async function round(){
  if(phase!=='idle')return;
  phase='show';$('roundStatus').textContent='👀 Memoriza o copo que esconde o amigo!';hud();$('goBtn').disabled=true;cups.forEach(c=>{c.btn.disabled=true;lift(c,false);});
  hero=HEROES[Math.floor(Math.random()*HEROES.length)];
  $('heroImg').src=ART[hero.k];$('heroImg').alt=hero.name;
  heroCup=cups[Math.floor(Math.random()*n)];place();
  talk('Mauzi','Vou esconder '+hero.art+' '+hero.name+'. Segue bem o copo!');
  await sleep(250);
  lift(heroCup,true);$('hero').classList.remove('ghost');beep(660,.1);
  await sleep(1300);
  lift(heroCup,false);await sleep(380);$('hero').classList.add('ghost');
  await sleep(250);
  phase='shuffle';$('roundStatus').textContent='🔀 Segue o copo com muita atenção!';
  const L=LV[n],speed=Math.max(0.55,1-streak*0.05),ms=Math.round(L.ms*speed),k=L.swaps+Math.min(6,Math.floor(streak/2));
  talk('Mauzi',SHUFFLE[Math.floor(Math.random()*SHUFFLE.length)]);
  for(let s=0;s<k;s++){
    let a=Math.floor(Math.random()*n),b=Math.floor(Math.random()*(n-1));if(b>=a)b++;
    await swap(a,b,ms);
  }
  phase='pick';$('roundStatus').textContent='👆 Agora escolhe o copo certo!';
  talk('Mauzi','Então? Onde está '+hero.art+' '+hero.name+'?');
  cups.forEach(c=>c.btn.disabled=false);cups[0].btn.focus({preventScroll:true});
}
function swap(sa,sb,ms){
  const A=cups.find(c=>c.slot===sa),B=cups.find(c=>c.slot===sb),g=geom();
  const xa=g.x(sa),xb=g.x(sb),h=Math.min(70,Math.abs(xa-xb)*0.35+26);
  A.slot=sb;B.slot=sa;
  A.el.style.zIndex=3;B.el.style.zIndex=1;
  const kf=(x1,x2,dy)=>[{transform:'translateX('+x1+'px)'},{transform:'translateX('+((x1+x2)/2)+'px) translateY('+dy+'px) scale('+(dy<0?1.06:0.95)+')'},{transform:'translateX('+x2+'px)'}];
  const opt={duration:ms,easing:'cubic-bezier(.45,.05,.4,1)',fill:'forwards'};
  const pa=A.el.animate(kf(xa,xb,-h),opt),pb=B.el.animate(kf(xb,xa,h*0.35),opt);
  beep(300+Math.random()*80,.04,'square');
  return Promise.all([pa.finished,pb.finished]).then(()=>{
    A.el.style.setProperty('--x',xb+'px');B.el.style.setProperty('--x',xa+'px');pa.cancel();pb.cancel();A.el.style.zIndex=B.el.style.zIndex=1;
  });
}
async function pick(c){
  if(phase!=='pick')return;
  phase='reveal';cups.forEach(x=>x.btn.disabled=true);tries++;
  place();lift(c,true);
  const ok=c===heroCup;window.KurisReport?.({type:'round',won:ok,streak:ok?streak+1:0,points:ok?points+100+Math.min(200,streak*20):points});
  if(ok){
    points+=100+Math.min(200,streak*20);$('roundStatus').textContent='🎉 Acertaste! Continua assim!';document.querySelector('.host').classList.add('celebrate');setTimeout(()=>document.querySelector('.host').classList.remove('celebrate'),1400);
    $('hero').classList.remove('ghost');streak++;total++;
    if(streak>(bestBy[n]||0)){bestBy[n]=streak;try{localStorage.setItem('kuris-copos',JSON.stringify(bestBy));}catch(e){}}
    if(streak%3===0){stars++;$('reward').textContent='⭐ Estrela especial conquistada! Total: '+stars; $('reward').classList.add('earned');setTimeout(()=>$('reward').classList.remove('earned'),1600);}
    mark(streak>1?streak+' SEGUIDAS!':'ACERTASTE!','#f2b632');talk(hero.name,hero.found);
    beep(880,.1);setTimeout(()=>beep(1320,.16),90);
  }else{
    $('roundStatus').textContent='😼 O Mauzi ganhou esta ronda!';document.querySelector('.host').classList.add('taunt');setTimeout(()=>document.querySelector('.host').classList.remove('taunt'),1300);
    streak=0;mark('ERRADO!','#d62828');beep(180,.35,'sawtooth');
    talk('Mauzi',TAUNT[Math.floor(Math.random()*TAUNT.length)]);
    await sleep(600);lift(heroCup,true);$('hero').classList.remove('ghost');
  }
  hud();
  await sleep(1400);
  cups.forEach(x=>lift(x,false));await sleep(300);$('hero').classList.add('ghost');
  phase='idle';hud();$('goBtn').disabled=false;$('goBtn').textContent=ok?'Mais uma!':'Tentar outra vez';$('goBtn').focus({preventScroll:true});
}
$('goBtn').onclick=round;
document.querySelectorAll('.lv').forEach(b=>b.onclick=()=>{if(phase!=='idle'||+b.dataset.n===n)return;n=+b.dataset.n;streak=0;build();hud();talk('Mauzi','Agora com '+n+' copos. Boa sorte, ha ha!');});
$('mauziImg').alt='Mauzi — personagem oficial';
$('soundBtn').onclick=()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'🔊':'🔇';$('soundBtn').setAttribute('aria-label',soundOn?'Desligar som':'Ligar som');try{localStorage.setItem('kuris-sound',soundOn?'on':'off')}catch(e){}};
try{soundOn=localStorage.getItem('kuris-sound')!=='off';$('soundBtn').textContent=soundOn?'🔊':'🔇'}catch(e){}
const helpOverlay=document.createElement('div');helpOverlay.id='helpOverlay';helpOverlay.hidden=true;helpOverlay.innerHTML='<div class="helpCard"><h2>Como jogar</h2><p>Observa onde o Mauzi esconde o amigo, segue o copo durante a mistura e toca no copo certo!</p><button type="button" id="closeHelp">Entendido!</button></div>';document.body.appendChild(helpOverlay);$('helpBtn').onclick=()=>{helpOverlay.hidden=false};$('closeHelp').onclick=()=>{helpOverlay.hidden=true};

build();hud();
requestAnimationFrame(()=>{place();hud();});
})();

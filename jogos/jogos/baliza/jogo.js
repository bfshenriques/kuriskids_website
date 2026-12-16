(function(){
const $=id=>document.getElementById(id);
const ART={"luki": "imagens/luki.webp", "puki": "../../imagens/personagens/puki.webp", "fuzi": "imagens/fuzi.webp", "bufu": "imagens/bufu.webp", "bulo": "imagens/bulo.webp", "bupi": "imagens/bupi.webp", "lola": "imagens/lola.webp", "mauzi": "imagens/mauzi.webp"};
ART.leo='imagens/leo.webp';ART.giri='imagens/giri.webp';
const HEROES=[
 {k:'luki',name:'Luki',acc:'#f08a8a',win:'Mauzinho na aparência. Herói no coração!',lose:'Isto não fica assim!'},
 {k:'puki',name:'Puki',acc:'#9fd0f2',win:'Yupiii! Juntos tudo é mais divertido!',lose:'Ups… para a próxima defendo tudo!'},
 {k:'fuzi',name:'Fuzi',acc:'#a6d98a',win:'Grandes desafios fazem grandes amigos!',lose:'Como é que me meti nisto?!'},
 {k:'leo',name:'Léo',acc:'#f2bf68',win:'Que grande remate!',lose:'Na próxima vou conseguir!'},
 {k:'giri',name:'Giri',acc:'#b4dc9c',win:'Golo fantástico!',lose:'Vamos tentar outra vez!'}
];
const VILLAINS=[
 {k:'bufu',name:'Bufu',acc:'#d9a0a4',tag:'Grande mas lento',sp:300,wf:1.3,err:46,react:.3,line:'Respeito não se pede. Impõe-se.'},
 {k:'bulo',name:'Bulo',acc:'#f0c968',tag:'Matreiro',sp:390,wf:1.05,err:34,react:.22,line:'Confusão hoje? Estou dentro!'},
 {k:'bupi',name:'Bupi',acc:'#f5cf6e',tag:'Rápido mas trapalhão',sp:470,wf:.95,err:62,react:.16,line:'Trabalho é trabalho, mas diversão também conta!'},
 {k:'lola',name:'Lola',acc:'#c9b0ea',tag:'Calma e precisa',sp:450,wf:.92,err:20,react:.18,line:'Sorrisos enganam. Resultados não.'},
 {k:'mauzi',name:'Mauzi',acc:'#e88a8f',tag:'O mais difícil',sp:540,wf:1,err:12,react:.1,line:'Todos acabam por me obedecer.'}
];
const IMG={};for(const k in ART){const i=new Image();i.src=ART[k];IMG[k]=i;}
let H=HEROES[0],V=VILLAINS[4];
try{const s=JSON.parse(localStorage.getItem('kuris-baliza')||'{}');H=HEROES.find(x=>x.k===s.h)||H;V=VILLAINS.find(x=>x.k===s.v)||V;}catch(e){}
let audio=null;
function beep(f,len,type,vol){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(vol||0.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+len);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+len);}catch(e){}}
function whistle(){beep(2200,.12,'sine',.08);setTimeout(()=>beep(2400,.35,'sine',.08),140);}

/* ---------- campo ---------- */
const FW=600,FH=900,WALL=26,GOAL_L=FW*0.225,GOAL_R=FW*0.775,LINE_T=40,LINE_B=FH-40,KY_H=FH-118,KY_V=118,R=15,WIN=5;
const cv=$('cv'),ctx=cv.getContext('2d');let S=1,dpr=1;
function layout(){
  const w=$('wrap').clientWidth,h=$('wrap').clientHeight;
  S=Math.min(w/FW,h/FH);dpr=Math.min(window.devicePixelRatio||1,2);
  cv.style.width=Math.floor(FW*S)+'px';cv.style.height=Math.floor(FH*S)+'px';cv.width=Math.floor(FW*S*dpr);cv.height=Math.floor(FH*S*dpr);
}
addEventListener('resize',layout);
// relva pré-desenhada
const pitch=document.createElement('canvas');pitch.width=FW*2;pitch.height=FH*2;
(function(){
  const g=pitch.getContext('2d');g.scale(2,2);
  for(let i=0;i<12;i++){g.fillStyle=i%2?'#5aa845':'#64b34d';g.fillRect(0,i*FH/12,FW,FH/12+1);}
  // textura
  for(let i=0;i<2600;i++){g.fillStyle='rgba(30,80,20,'+(Math.random()*.12)+')';g.fillRect(Math.random()*FW,Math.random()*FH,1.5,3);}
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=4;
  g.strokeRect(WALL+6,LINE_T,FW-2*WALL-12,LINE_B-LINE_T);
  g.beginPath();g.moveTo(WALL+6,FH/2);g.lineTo(FW-WALL-6,FH/2);g.stroke();
  g.beginPath();g.arc(FW/2,FH/2,74,0,7);g.stroke();
  g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(FW/2,FH/2,6,0,7);g.fill();
  for(const [y,d] of [[LINE_T,1],[LINE_B,-1]]){
    g.strokeRect(FW*0.2,d>0?y:y-150,FW*0.6,150);
    g.strokeRect(FW*0.33,d>0?y:y-62,FW*0.34,62);
    g.beginPath();g.arc(FW/2,y+d*150,60,d>0?0.15*Math.PI:1.15*Math.PI,d>0?0.85*Math.PI:1.85*Math.PI);g.stroke();
  }
  // tabelas laterais (madeira com o nome)
  for(const x of [0,FW-WALL]){
    const gr=g.createLinearGradient(x,0,x+WALL,0);gr.addColorStop(0,'#a86a35');gr.addColorStop(1,'#7a4a24');
    g.fillStyle=gr;g.fillRect(x,0,WALL,FH);
    g.strokeStyle='rgba(60,30,10,.5)';g.lineWidth=2;for(let y=0;y<FH;y+=70){g.beginPath();g.moveTo(x,y);g.lineTo(x+WALL,y);g.stroke();}
    g.save();g.translate(x+WALL/2,FH/2);g.rotate(x?Math.PI/2:-Math.PI/2);g.fillStyle='#f2b632';g.font='18px "Lilita One","Arial Rounded MT Bold",sans-serif';g.textAlign='center';g.textBaseline='middle';
    for(const dy of [-260,0,260]){g.fillText('OS KURIS',dy,1);}g.restore();
    g.strokeStyle='#24202b';g.lineWidth=3;g.strokeRect(x+1.5,0,WALL-3,FH);
  }
  // fundo atrás das balizas
  g.fillStyle='#4b8f3a';g.fillRect(WALL,0,FW-2*WALL,LINE_T-2);g.fillRect(WALL,LINE_B+2,FW-2*WALL,FH-LINE_B);
})();
function goal(y,d){
  const g=ctx,dep=34,x0=FW*(1-DIFF[difficulty].goal)/2,x1=FW*(1+DIFF[difficulty].goal)/2;
  const yb=y-d*dep;
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x0,Math.min(y,yb),x1-x0,dep);
  g.save();g.beginPath();g.rect(x0,Math.min(y,yb),x1-x0,dep);g.clip();
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.2;
  for(let x=x0-dep;x<x1+dep;x+=10){g.beginPath();g.moveTo(x,Math.min(y,yb));g.lineTo(x+dep,Math.max(y,yb));g.stroke();g.beginPath();g.moveTo(x+dep,Math.min(y,yb));g.lineTo(x,Math.max(y,yb));g.stroke();}
  g.restore();
  g.lineCap='round';g.strokeStyle='#24202b';g.lineWidth=11;
  g.beginPath();g.moveTo(x0,y);g.lineTo(x0,yb);g.lineTo(x1,yb);g.lineTo(x1,y);g.stroke();
  g.strokeStyle='#ffffff';g.lineWidth=6;g.stroke();
}

/* ---------- estado ---------- */
let difficulty='normal';
const DIFF={facil:{goal:.60,react:.55,speed:.66,shot:1.24},normal:{goal:.55,react:.30,speed:.79,shot:1.18},dificil:{goal:.50,react:.12,speed:1,shot:1.1}};
let power=null,powerNext=9,freezeLeft=0,slowLeft=0,superReady=false,superFlight=false;
let state='menu',ball,kH,kV,sH=0,sV=0,pause=0,serveTo=1,shake=0,trail=[],hits=0,tm=0;
const input={x:null,left:false,right:false};
function kw(f){return 118*f;}
function resetBall(dir){
  superFlight=false;
  const a=(Math.random()-.5)*0.9;const sp=430;
  ball={x:FW/2,y:FH/2,vx:Math.sin(a)*sp,vy:Math.cos(a)*sp*dir,rot:0,last:null};trail=[];hits=0;
}
function newMatch(){
  power=null;powerNext=7+Math.random()*5;freezeLeft=0;slowLeft=0;superReady=false;superFlight=false;
  sH=sV=0;kH={x:FW/2,vx:0,w:kw(.75),hop:0};kV={x:FW/2,vx:0,w:kw(V.wf*.75),hop:0,target:FW/2,think:0};
  resetBall(Math.random()<.5?1:-1);pause=1.2;state='play';updBoard();
  banner('APITO!',900);whistle();
  setTimeout(()=>say(V,V.line,false),400);
}
function updBoard(){$('sH').textContent=sH;$('sV').textContent=sV;$('hImg').src=ART[H.k];$('hImg').style.setProperty('--acc',H.acc);$('vImg').src=ART[V.k];$('vImg').style.setProperty('--acc',V.acc);$('hName').textContent=H.name;$('vName').textContent=V.name;}
let banT=null;function banner(t,ms){const b=$('banner');b.textContent=t;b.hidden=false;clearTimeout(banT);banT=setTimeout(()=>{b.hidden=true;},ms||1000);}
let bubT=null;function say(who,text,bottom){const b=$('bubble'),r=cv.getBoundingClientRect();b.innerHTML='<b>'+who.name+'</b>'+text;b.hidden=false;
  b.style.left=(r.left+r.width/2)+'px';b.style.top=(bottom?r.top+(KY_H-190)*S:r.top+(KY_V+80)*S)+'px';clearTimeout(bubT);bubT=setTimeout(()=>{b.hidden=true;},2200);}

/* ---------- física ---------- */
function predictX(ty){
  // onde a bola chega à linha ty, com tabelas
  if((ty-ball.y)*ball.vy<=0)return FW/2;
  const t=(ty-ball.y)/ball.vy;let x=ball.x+ball.vx*t;const L=WALL+R,Rr=FW-WALL-R,w=Rr-L;
  x-=L;x=((x%(2*w))+2*w)%(2*w);if(x>w)x=2*w-x;return x+L;
}
function keeperHit(k,ky,dir,isHero){
  // dir: sentido para onde a bola deve sair (-1 sobe, +1 desce)
  const half=k.w/2,top=ky-20,bot=ky+20;
  if(ball.vy*dir>0)return false;
  if(ball.y+R<top||ball.y-R>bot)return false;
  if(Math.abs(ball.x-k.x)>half+R)return false;
  const off=Math.max(-1,Math.min(1,(ball.x-k.x)/half));
  if(isHero&&superReady){superReady=false;superFlight=true;ball.x=FW/2;ball.y=ky-45;ball.vx=0;ball.vy=-1850;banner('SUPER-REMATE!',1100);beep(820,.22,'sawtooth',.12);return true;}
  const sp=Math.min(1050,Math.hypot(ball.vx,ball.vy)*(isHero?DIFF[difficulty].shot:1.05)+18);
  const ang=off*1.0+(k.vx/900)*0.35;
  ball.vx=Math.sin(ang)*sp;ball.vy=Math.cos(ang)*sp*dir;
  ball.y=dir<0?top-R-1:bot+R+1;
  k.hop=1;hits++;shake=Math.min(.25,sp/4000);
  beep(isHero?240:200,.09,'square',.15);
  ball.last=isHero?'hero':'villain';
  if(isHero&&hits%6===0&&Math.random()<.5)say(H,['Defesa!','Toma lá!','Remate!'][hits/6%3|0],true);
  return true;
}
function step(dt){
  // guarda-redes do jogador
  const minX=FW*0.16,maxX=FW*0.84;
  let tx=kH.x;
  if(input.left||input.right)tx=kH.x+(input.right?1:-1)*900*dt;
  else if(input.x!=null)tx=input.x;
  tx=Math.max(minX,Math.min(maxX,tx));
  const d=tx-kH.x,mv=Math.sign(d)*Math.min(Math.abs(d),980*dt);kH.vx=mv/dt;kH.x+=mv;
  // adversário
  if(freezeLeft>0)freezeLeft=Math.max(0,freezeLeft-dt);
  if(slowLeft>0)slowLeft=Math.max(0,slowLeft-dt);
  if(freezeLeft<=0) {
  kV.think-=dt;
  if(kV.think<=0){kV.think=Math.max(V.react,DIFF[difficulty].react);kV.target=ball.vy<0?predictX(KY_V)+(Math.random()-.5)*2*V.err:FW/2+(ball.x-FW/2)*0.3;}
  const dv=Math.max(minX,Math.min(maxX,kV.target))-kV.x,mvv=Math.sign(dv)*Math.min(Math.abs(dv),V.sp*DIFF[difficulty].speed*(slowLeft>0?0.12:1)*dt);kV.vx=mvv/dt;kV.x+=mvv;
  }else{kV.vx=0;}
  // bola
  if(pause>0)return;
  powerNext-=dt;
  if(!power&&powerNext<=0){power={type:['blue','red','green'][Math.floor(Math.random()*3)],x:FW*(.24+Math.random()*.52),y:FH*(.38+Math.random()*.24),life:8};}
  if(power){power.life-=dt;if(power.life<=0){power=null;powerNext=6+Math.random()*6;}}
  // Só uma bola devolvida pelo jogador pode recolher potes; nunca a jogada do adversário.
  if(power&&ball.vy<0&&ball.last==='hero'&&Math.hypot(ball.x-power.x,ball.y-power.y)<R+29){
    if(power.type==='blue'){freezeLeft=5;banner('GELO! 5 SEGUNDOS',1200);beep(650,.18,'sine',.13);}
    else if(power.type==='green'){slowLeft=7;banner('MEL VERDE! ADVERSÁRIO SUPER LENTO!',1400);beep(510,.24,'triangle',.13);}
    else{superReady=true;banner('SUPER-REMATE PRONTO!',1300);beep(920,.2,'triangle',.14);}
    power=null;powerNext=8+Math.random()*6;
  }
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.rot+=Math.hypot(ball.vx,ball.vy)*dt*0.03*Math.sign(ball.vx||1);
  if(superFlight){ball.x=FW/2;ball.vx=0;}
  if(ball.x<WALL+R){ball.x=WALL+R;ball.vx=Math.abs(ball.vx);beep(500,.04,'triangle',.07);}
  if(ball.x>FW-WALL-R){ball.x=FW-WALL-R;ball.vx=-Math.abs(ball.vx);beep(500,.04,'triangle',.07);}
  keeperHit(kH,KY_H,-1,true);if(!superFlight)keeperHit(kV,KY_V,1,false);
  const inMouth=ball.x>FW*(1-DIFF[difficulty].goal)/2+R*0.4&&ball.x<FW*(1+DIFF[difficulty].goal)/2-R*0.4;
  if(ball.y>LINE_B-R&&!inMouth&&ball.vy>0){ball.y=LINE_B-R;ball.vy=-Math.abs(ball.vy);beep(420,.05,'triangle',.08);}
  if(ball.y<LINE_T+R&&!inMouth&&ball.vy<0){ball.y=LINE_T+R;ball.vy=Math.abs(ball.vy);beep(420,.05,'triangle',.08);}
  // golos
  if(ball.y>LINE_B+R*1.2){scored(false);return;}
  if(ball.y<LINE_T-R*1.2){scored(true);return;}
  // velocidade mínima vertical (a bola nunca fica a andar só de lado)
  const sp=Math.hypot(ball.vx,ball.vy);if(Math.abs(ball.vy)<sp*0.35){ball.vy=Math.sign(ball.vy||1)*sp*0.35;ball.vx=Math.sign(ball.vx)*Math.sqrt(sp*sp-ball.vy*ball.vy);}
}
function scored(heroScored){
  if(heroScored){sH++;banner('GOLO!',1200);say(H,['Golo!!!','Ha! Para dentro!','Yupiii!'][sH%3],true);}
  else{sV++;banner('GOLO…',1100);say(V,['Ha ha ha!','Demasiado fácil!','Os Gunis ganham sempre!'][sV%3],false);}
  whistle();shake=.4;updBoard();
  if(sH>=WIN||sV>=WIN){state='over';setTimeout(endMatch,1300);return;}
  resetBall(heroScored?-1:1);pause=1.3;
}
function endMatch(){window.KurisReport?.({type:'finish',won:sH>sV,goals:sH,against:sV,difficulty});
  const won=sH>sV;
  $('endCap').textContent=H.name+' contra '+V.name;
  $('endTitle').innerHTML=won?'Vitória dos <span>Kuris!</span>':'Ganhou o <span>'+V.name+'</span>';
  $('endScore').textContent=sH+' - '+sV;
  const who=won?H:V;$('endImg').src=ART[who.k];$('endImg').style.setProperty('--acc',who.acc);
  $('endSay').textContent=won?H.win:V.line;
  $('endDlg').hidden=false;beep(won?880:200,.3,won?'triangle':'sawtooth');
}

/* ---------- desenho ---------- */
function drawKeeper(k,ky,ch,top){
  const g=ctx,im=IMG[ch.k];const f=k.w/118;const ih=150*f,iw=ih*0.75;
  const hop=Math.sin(Math.min(1,k.hop)*Math.PI)*8;
  // sombra
  g.fillStyle='rgba(20,40,20,.35)';g.beginPath();g.ellipse(k.x,ky+ (top?-8:30)*f,k.w*0.45,12*f,0,0,7);g.fill();
  if(im.complete&&im.naturalWidth){g.save();g.translate(k.x,ky-hop);g.rotate(Math.max(-0.12,Math.min(0.12,k.vx/5000)));g.drawImage(im,-iw/2,-ih*0.58,iw,ih);g.restore();}
  // luvas/marcação da zona de defesa
  g.strokeStyle=top?'rgba(138,35,35,.55)':'rgba(242,182,50,.75)';g.lineWidth=4;g.setLineDash([8,6]);g.beginPath();g.moveTo(k.x-k.w/2,ky+(top?-22:22));g.lineTo(k.x+k.w/2,ky+(top?-22:22));g.stroke();g.setLineDash([]);
}
function drawBall(){
  const g=ctx;
  for(let i=0;i<trail.length;i++){const p=trail[i];g.fillStyle='rgba(255,255,255,'+(i/trail.length*0.35)+')';g.beginPath();g.arc(p.x,p.y,R*(0.4+i/trail.length*0.5),0,7);g.fill();}
  g.fillStyle='rgba(20,40,20,.35)';g.beginPath();g.ellipse(ball.x+5,ball.y+8,R,R*0.6,0,0,7);g.fill();
  g.save();g.translate(ball.x,ball.y);g.rotate(ball.rot);
  g.fillStyle='#ffffff';g.beginPath();g.arc(0,0,R,0,7);g.fill();
  g.save();g.beginPath();g.arc(0,0,R,0,7);g.clip();
  g.fillStyle='#24202b';
  const pent=(cx,cy,r)=>{g.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.closePath();g.fill();};
  pent(0,0,5.5);for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;pent(Math.cos(a)*14,Math.sin(a)*14,5);}
  g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(-5,-6,4,0,7);g.fill();
  g.restore();
  g.strokeStyle='#24202b';g.lineWidth=2.5;g.beginPath();g.arc(0,0,R,0,7);g.stroke();
  g.restore();
}
function draw(){
  ctx.setTransform(S*dpr,0,0,S*dpr,0,0);
  if(shake>0)ctx.translate((Math.random()-.5)*14*shake,(Math.random()-.5)*14*shake);
  ctx.drawImage(pitch,0,0,FW,FH);
  goal(LINE_T,1);goal(LINE_B,-1);
  if(power){const g=ctx;g.save();g.translate(power.x,power.y);g.shadowColor=power.type==='blue'?'#6deaff':power.type==='green'?'#7aff78':'#ff6440';g.shadowBlur=18;g.fillStyle=power.type==='blue'?'#238ee9':power.type==='green'?'#269d3b':'#e73528';g.strokeStyle='#f8d88a';g.lineWidth=5;g.beginPath();g.roundRect(-23,-19,46,44,10);g.fill();g.stroke();g.fillStyle='#e9b94b';g.fillRect(-17,-26,34,10);g.font='bold 25px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(power.type==='blue'?'❄':power.type==='green'?'🐌':'⚡',0,13);g.restore();}
  if(freezeLeft>0&&kV){ctx.fillStyle='rgba(75,213,255,.26)';ctx.beginPath();ctx.arc(kV.x,KY_V,56,0,7);ctx.fill();ctx.font='bold 23px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('❄ '+Math.ceil(freezeLeft)+'s',kV.x,KY_V-65);}
  if(slowLeft>0&&kV){ctx.font='bold 23px sans-serif';ctx.textAlign='center';ctx.fillStyle='#b4ff81';ctx.fillText('🐌 '+Math.ceil(slowLeft)+'s',kV.x,KY_V-94);}
  if(superReady){ctx.font='bold 25px sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffda63';ctx.fillText('⚡ SUPER-REMATE PRONTO',FW/2,FH*.66);}
  if(superFlight&&ball){ctx.strokeStyle='#ff6433';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(ball.x,ball.y+50);ctx.lineTo(ball.x,ball.y+12);ctx.stroke();}
  if(kV)drawKeeper(kV,KY_V,V,true);
  if(ball)drawBall();
  if(kH)drawKeeper(kH,KY_H,H,false);
  if(state==='pause'){ctx.fillStyle='rgba(36,32,43,.35)';ctx.fillRect(0,0,FW,FH);}
}
let last=performance.now();
function loop(now){
  const dt=Math.min(0.033,(now-last)/1000);last=now;tm+=dt;
  if(state==='play'){
    if(pause>0)pause-=dt;
    const n=3;for(let i=0;i<n;i++)step(dt/n);
    if(ball){trail.push({x:ball.x,y:ball.y});if(trail.length>8)trail.shift();}
    kH.hop=Math.max(0,kH.hop-dt*4);kV.hop=Math.max(0,kV.hop-dt*4);
  }
  if(shake>0)shake-=dt;
  draw();requestAnimationFrame(loop);
}

/* ---------- entradas ---------- */
function toField(e){const r=cv.getBoundingClientRect();return (e.clientX-r.left)/S;}
cv.addEventListener('pointerdown',e=>{input.x=toField(e);try{cv.setPointerCapture(e.pointerId);}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons||e.pressure>0)input.x=toField(e);});
document.addEventListener('pointermove',e=>{if(e.target.closest?.('#touchDock'))return;if(e.pointerType==='mouse'&&state==='play')input.x=toField(e);});

/* Dedicated touch pad: controls horizontal position without covering the character. */
const touchDock=$('touchDock'),touchTrack=$('touchTrack'),touchThumb=$('touchThumb');
function dockMove(e){
  const rect=touchTrack.getBoundingClientRect();
  const fraction=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
  input.x=WALL+R+fraction*(FW-2*(WALL+R));
  touchThumb.style.left=(fraction*100)+'%';
}
touchDock.addEventListener('pointerdown',e=>{e.preventDefault();try{touchDock.setPointerCapture(e.pointerId);}catch(_){}dockMove(e);});
touchDock.addEventListener('pointermove',e=>{if(e.buttons||e.pressure>0){e.preventDefault();dockMove(e);}});
touchDock.addEventListener('pointerup',e=>{dockMove(e);});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a'){input.left=true;input.x=null;e.preventDefault();}if(e.key==='ArrowRight'||e.key==='d'){input.right=true;input.x=null;e.preventDefault();}});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')input.left=false;if(e.key==='ArrowRight'||e.key==='d')input.right=false;});
function togglePause(){if(state==='play'){state='pause';$('pauseDlg').hidden=false;}else if(state==='pause'){state='play';$('pauseDlg').hidden=true;}}
$('pauseBtn').onclick=togglePause;$('resumeBtn').onclick=togglePause;
$('restartBtn').onclick=()=>{$('pauseDlg').hidden=true;go();};
$('menuBtn').onclick=()=>{state='menu';$('pauseDlg').hidden=true;$('endDlg').hidden=true;$('startDlg').hidden=false;renderPick();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play'){state='pause';$('pauseDlg').hidden=false;}});

/* ---------- escolha ---------- */
function card(ch,sel,on){const b=document.createElement('button');b.type='button';b.className='who';b.style.setProperty('--acc',ch.acc);b.setAttribute('aria-pressed',String(sel));b.innerHTML='<img src="'+ART[ch.k]+'" alt=""><span>'+ch.name+'</span>';b.onclick=on;return b;}
function renderPick(){
  $('pickH').innerHTML='';HEROES.forEach(h=>$('pickH').appendChild(card(h,h===H,()=>{H=h;renderPick();})));
  $('pickV').innerHTML='';VILLAINS.forEach(v=>$('pickV').appendChild(card(v,v===V,()=>{V=v;renderPick();})));
  $('vinfo').innerHTML='<b>'+V.name+'</b> · '+V.tag;
  try{localStorage.setItem('kuris-baliza',JSON.stringify({h:H.k,v:V.k}));}catch(e){}
  updBoard();
}
function go(){difficulty=document.querySelector('input[name=diff]:checked')?.value||'normal';$('startDlg').hidden=true;$('endDlg').hidden=true;$('pauseDlg').hidden=true;$('pauseBtn').textContent='⏸ Pausa';layout();newMatch();}
$('goBtn').onclick=go;$('againBtn').onclick=go;
$('changeBtn').onclick=()=>{$('endDlg').hidden=true;state='menu';renderPick();$('startDlg').hidden=false;};
renderPick();layout();
kH={x:FW/2,vx:0,w:kw(.75),hop:0};kV={x:FW/2,vx:0,w:kw(V.wf*.75),hop:0,target:FW/2,think:0};resetBall(1);
requestAnimationFrame(loop);
})();

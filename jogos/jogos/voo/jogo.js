(function(){
const $=id=>document.getElementById(id);

const FLIGHT_ART={"luki":"imagens/voo-luki.webp","fuzi":"imagens/voo-fuzi.webp","puki":"imagens/voo-puki.webp"};
const FLIGHT_IMG={};for(const k of Object.keys(FLIGHT_ART)){FLIGHT_IMG[k]=new Image();FLIGHT_IMG[k].src=FLIGHT_ART[k];}
const ART={"luki": "imagens/luki.webp", "puki": "../../imagens/personagens/puki.webp", "fuzi": "imagens/fuzi.webp"};
const BG_SRC="../../imagens/fundo-ilhas.webp";
const HEROES=[
 {k:'luki',name:'Luki',acc:'#f08a8a',line:'Só tenho ideias boas, ha ha!',crash:'Isto não estava no plano…'},
 {k:'puki',name:'Puki',acc:'#9fd0f2',line:'Yupiii! Mais uma aterragem perfeita!',crash:'Ups… aterragem molhada!'},
 {k:'fuzi',name:'Fuzi',acc:'#a6d98a',line:'Como é que me meti nisto?!',crash:'Eu sabia que isto ia acabar mal!'}
];
const IMG={};for(const k of ['luki','puki','fuzi'])IMG[k]=loadImg(ART[k]);
const bgImg=loadImg(BG_SRC);
function loadImg(src){const i=new Image();i.src=src;return i;}
let audio=null;let soundOn=true;try{soundOn=localStorage.getItem("kuris-voo-som")!=="off";}catch(e){}
function beep(f,len,type){if(!soundOn)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(0.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+len);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+len);}catch(e){}}
let hero=HEROES[0];
try{const h=localStorage.getItem('kuris-voo-heroi');if(h)hero=HEROES.find(x=>x.k===h)||hero;}catch(e){}
let best=0;try{best=+localStorage.getItem('kuris-voo')||0;}catch(e){}

/* ---------- sprites pré-desenhados ---------- */
function off(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
const INK='#24202b';
function logLine(g,x1,y1,x2,y2,w){
  g.lineCap='round';g.strokeStyle=INK;g.lineWidth=w+5;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.strokeStyle='#8a5a2e';g.lineWidth=w;g.stroke();
  g.strokeStyle='#b98450';g.lineWidth=w*0.32;g.beginPath();g.moveTo(x1,y1-w*0.22);g.lineTo(x2,y2-w*0.22);g.stroke();
  // nós da madeira
  const n=Math.floor(Math.hypot(x2-x1,y2-y1)/38);
  for(let i=1;i<=n;i++){const t=i/(n+1),x=x1+(x2-x1)*t,y=y1+(y2-y1)*t;g.fillStyle='#5e3a1c';g.beginPath();g.ellipse(x,y+w*0.1,w*0.22,w*0.14,Math.atan2(y2-y1,x2-x1),0,7);g.fill();}
}
function lash(g,x,y){g.save();g.translate(x,y);g.fillStyle='#e6cf98';g.strokeStyle=INK;g.lineWidth=2;for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(i*3.2,0,2.4,6.5,0.3,0,7);g.fill();g.stroke();}g.restore();}
/* asa-delta: folha gigante esticada numa armação de troncos (como no livro) */
const GW=320,GH=200,GS=2;
const [wingBack,wb]=off(GW*GS,GH*GS);const [wingFront,wf]=off(GW*GS,GH*GS);
(function(){
  wb.scale(GS,GS);wf.scale(GS,GS);wb.translate(GW/2,50);wf.translate(GW/2,50);
  const g=wb;
  // folha
  const leaf=new Path2D('M150 6 C 90 -30 -40 -40 -150 -8 C -112 22 -122 52 -134 80 C -40 70 70 46 150 6 Z');
  g.save();g.fillStyle='rgba(0,0,0,.18)';g.translate(5,7);g.fill(leaf);g.restore();
  const lg=g.createLinearGradient(0,-24,0,56);lg.addColorStop(0,'#8fd45e');lg.addColorStop(.55,'#5fae46');lg.addColorStop(1,'#3d7f2c');
  g.fillStyle=lg;g.fill(leaf);
  // sombra e brilho
  g.save();g.clip(leaf);
  g.fillStyle='rgba(30,70,20,.25)';g.beginPath();g.moveTo(150,6);g.quadraticCurveTo(0,52,-140,74);g.lineTo(-140,95);g.lineTo(150,95);g.fill();
  g.fillStyle='rgba(255,255,220,.22)';g.beginPath();g.ellipse(-10,-8,110,9,-0.04,0,7);g.fill();
  // nervuras
  g.strokeStyle='#2f6a22';g.lineWidth=3;g.beginPath();g.moveTo(148,6);g.quadraticCurveTo(10,10,-140,34);g.stroke();
  g.lineWidth=1.6;g.strokeStyle='rgba(47,106,34,.85)';
  for(let i=0;i<9;i++){const x=120-i*30,y=6+i*3.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-18,y-18,x-30,y-22-i*1.2);g.stroke();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-16,y+16,x-34,y+24+i*2.2);g.stroke();}
  g.restore();
  g.strokeStyle=INK;g.lineWidth=3.2;g.lineJoin='round';g.stroke(leaf);
  // troncos da armação (atrás)
  logLine(g,148,6,-150,-8,8);
  logLine(g,-150,-8,-134,80,7);
  lash(g,-148,-7);lash(g,-136,78);
  // armação da frente (desenhada por cima da personagem)
  const f=wf;
  logLine(f,150,6,-134,80,8);
  // pernas da armação ficam atrás da personagem
  logLine(g,22,14,-34,124,6);logLine(g,22,14,78,122,6);lash(g,22,15);
  g.strokeStyle='#e6cf98';g.lineWidth=2.4;g.beginPath();g.moveTo(10,20);g.quadraticCurveTo(4,40,6,58);g.stroke();
  // barra de controlo à frente do peito
  logLine(f,-38,124,82,121,7);
  lash(f,148,7);lash(f,-30,124);lash(f,74,122);
})();
/* pote de mel */
const [potC,pg]=off(120,130);
(function(){
  const g=pg;g.scale(2,2);g.translate(30,6);
  g.lineJoin='round';g.lineWidth=2.4;g.strokeStyle=INK;
  const body=new Path2D('M-16 20 C -24 32 -22 52 -10 58 L 10 58 C 22 52 24 32 16 20 Z');
  const bgr=g.createLinearGradient(-20,0,20,0);bgr.addColorStop(0,'#e3a75a');bgr.addColorStop(.6,'#c98a3a');bgr.addColorStop(1,'#9c6426');
  g.fillStyle=bgr;g.fill(body);g.stroke(body);
  g.fillStyle='#fff8e6';g.fillRect(-11,33,22,13);g.strokeRect(-11,33,22,13);
  g.fillStyle=INK;g.font='bold 10px "Lilita One","Arial Rounded MT Bold",sans-serif';g.textAlign='center';g.fillText('MEL',0,43.5);
  g.fillStyle='#a86a2a';g.beginPath();g.ellipse(0,19,18,5,0,0,7);g.fill();g.stroke();
  const honey=new Path2D('M-18 17 C -10 10 10 10 18 17 C 19 22 16 22 15 27 C 14 32 11 32 11 26 C 10 22 6 23 5 22 C 4 29 0 36 -2 29 C -3 23 -7 22 -9 23 C -10 30 -14 31 -14 25 C -15 21 -18 22 -18 17 Z');
  const hg=g.createLinearGradient(0,10,0,34);hg.addColorStop(0,'#ffd25a');hg.addColorStop(1,'#f29a10');
  g.fillStyle=hg;g.fill(honey);g.stroke(honey);
  g.strokeStyle='rgba(255,255,230,.9)';g.lineWidth=2.4;g.beginPath();g.moveTo(-8,14);g.quadraticCurveTo(0,12,6,13);g.stroke();
  g.strokeStyle='rgba(255,230,180,.6)';g.lineWidth=3;g.beginPath();g.moveTo(-15,32);g.quadraticCurveTo(-17,44,-10,53);g.stroke();
})();
$('potIcon').src=potC.toDataURL();

/* ---------- mundo ---------- */
const cv=$('cv'),ctx=cv.getContext('2d');
const H=640;let W=360,S=1,dpr=1;
function resize(){dpr=Math.min(window.devicePixelRatio||1,2);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;S=innerHeight/H;W=innerWidth/S;}
addEventListener('resize',resize);resize();
const SEA=H-58;
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
// cordilheira distante (picos cársicos de Ryu)
function makeRange(n,base,hmin,hmax){const pts=[];let x=0;while(x<n){const w=60+rnd()*90,h=hmin+rnd()*(hmax-hmin);pts.push({x,w,h});x+=w*0.7;}return {pts,len:x,base};}
seed=7;const far=makeRange(2400,SEA-10,90,240);seed=19;const mid=makeRange(2400,SEA+4,60,170);
const clouds=Array.from({length:7},(_,i)=>({x:i*260+Math.random()*120,y:40+Math.random()*170,s:0.6+Math.random()*0.8}));

let state='menu',t=0,scroll=0,speed=170,P,cols=[],pots=[],parts=[],floats=[],score=0,passed=0,nextCol=0,flash=0,introT=0;
function reset(){
  P={x:W*0.28,y:H*0.3,vy:0,rot:0};cols=[];pots=[];parts=[];floats=[];score=0;passed=0;scroll=0;speed=170;nextCol=W+80;introT=0;
  $('sScore').textContent='0';$('sBest').textContent=best;
}
function gapSize(){return Math.max(186,270-passed*2.7);}
function spawnColumn(x){
  const gap=gapSize(),minY=90,maxY=SEA-60-gap;
  const gy=minY+Math.random()*(maxY-minY);
  const w=74+Math.random()*26;
  seed=Math.floor(Math.random()*1e6)+1;
  const jag=(n)=>Array.from({length:n},()=>rnd());
  cols.push({x,w,top:gy,bot:gy+gap,jt:jag(12),jb:jag(12),passed:false,vine:rnd()});
  // potes: um no meio da abertura (às vezes desviado) e um entre colunas
  const off=(Math.random()-.5)*gap*0.45;
  pots.push({x:x+w/2,y:gy+gap/2+off,ph:Math.random()*6,got:false});
  if(Math.random()<.75)pots.push({x:x+w+150+Math.random()*30,y:120+Math.random()*(SEA-260),ph:Math.random()*6,got:false,drift:1});
}
function flap(){
  if(state==='ready'){state='play';$('tap').hidden=true;$('tip').hidden=true;}
  if(state!=='play')return;
  P.vy=-365;beep(520,.07,'triangle');
  for(let i=0;i<4;i++)parts.push({x:P.x-60,y:P.y+20,vx:-80-Math.random()*80,vy:40+Math.random()*60,life:.45,c:'rgba(255,255,255,.9)',r:3+Math.random()*3});
}

/* ---------- ciclo ---------- */
function update(dt){
  t+=dt;
  if(state==='ready'){P.y=H*0.3+Math.sin(t*3)*10;P.rot=Math.sin(t*3)*0.05;scroll+=speed*0.6*dt;return;}
  if(state==='dead'){P.vy+=1300*dt;P.y=Math.min(SEA-40,P.y+P.vy*dt);P.rot=Math.min(1.2,P.rot+dt*3);updParts(dt);return;}
  if(state!=='play')return;
  speed=Math.min(240,158+passed*2.5);
  scroll+=speed*dt;
  P.vy=Math.min(560,P.vy+1060*dt);P.y+=P.vy*dt;
  P.rot+=(Math.max(-0.38,Math.min(0.5,P.vy*0.0011))-P.rot)*Math.min(1,dt*10);
  if(P.y<26){P.y=26;P.vy=Math.max(0,P.vy);}
  for(const c of cols)c.x-=speed*dt;
  for(const p of pots)p.x-=speed*dt;
  nextCol-=speed*dt;
  if(nextCol<W+80){spawnColumn(nextCol+0);nextCol+=Math.max(250,330-passed*2.5);}
  cols=cols.filter(c=>c.x+c.w>-60);pots=pots.filter(p=>p.x>-60&&!(p.got&&p.pop>1));
  // colisões (corpo da personagem + ponta da asa)
  const hb={x:P.x+14,y:P.y+58,r:24};
  for(const c of cols){
    if(!c.passed&&c.x+c.w<P.x-10){c.passed=true;passed++;}
    const inX=hb.x+hb.r>c.x+6&&hb.x-hb.r<c.x+c.w-6;
    const wingTip={x:P.x+86,y:P.y+4};
    const wingIn=wingTip.x>c.x+8&&wingTip.x<c.x+c.w-8&&(wingTip.y<c.top-4||wingTip.y>c.bot+4);
    if((inX&&(hb.y-hb.r<c.top-4||hb.y+hb.r>c.bot+4))||wingIn){crash(false);return;}
  }
  if(P.y+104>SEA){crash(true);return;}
  for(const p of pots){
    if(p.got){p.pop+=dt*3;continue;}
    const py=p.y+Math.sin(t*2.4+p.ph)*8;
    if(Math.hypot(p.x-(P.x+14),py-(P.y+40))<48){p.got=true;p.pop=0;score++;$('sScore').textContent=score;beep(880,.08);setTimeout(()=>beep(1320,.12),70);
      floats.push({x:p.x,y:py-20,life:1});
      for(let i=0;i<10;i++){const a=Math.random()*6.28,s=80+Math.random()*160;parts.push({x:p.x,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.6,c:i%2?'#ffd25a':'#fff6c8',r:3+Math.random()*3});}
      if(score%10===0)say(hero.name,score+' potes! '+(hero.k==='puki'?'Yupiii!':hero.k==='fuzi'?'Nada mau!':'Ha! Fácil!'));
    }
  }
  updParts(dt);
}
function updParts(dt){for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=300*dt;q.life-=dt;}parts=parts.filter(q=>q.life>0);for(const f of floats){f.y-=40*dt;f.life-=dt;}floats=floats.filter(f=>f.life>0);if(flash>0)flash-=dt;}
function crash(water){window.KurisReport?.({type:'finish',score,distance:passed});
  state='dead';flash=0.25;beep(water?160:120,.45,'sawtooth');
  if(water)for(let i=0;i<18;i++)parts.push({x:P.x,y:SEA,vx:(Math.random()-.5)*300,vy:-200-Math.random()*250,life:.8,c:'#e8f7ff',r:3+Math.random()*4});
  P.vy=water?0:-200;
  const nb=score>best;if(nb){best=score;try{localStorage.setItem('kuris-voo',String(best));}catch(e){}}
  $('ePots').textContent=score;$('eDist').textContent=passed;$('eBest').textContent=best;
  $('endTitle').innerHTML=water?'Splash!':'Pumba!';
  $('endCap').textContent=hero.name+' · fim do voo';
  $('endLine').textContent=(nb&&score>0?'Novo recorde! ':'')+hero.name+': "'+hero.crash+'"';
  setTimeout(()=>{$('endDlg').hidden=false;},900);
}

/* ---------- desenho ---------- */
function drawBG(){
  const w=W,g=ctx;
  const sky=g.createLinearGradient(0,0,0,SEA);sky.addColorStop(0,'#4fa6e6');sky.addColorStop(.6,'#9fd6f3');sky.addColorStop(1,'#e8f4ee');
  g.fillStyle=sky;g.fillRect(0,0,w,H);
  // a ilha de Ryu ao longe (imagem do livro, espelhada para repetir sem costura)
  if(bgImg.complete&&bgImg.naturalWidth){
    const ih=SEA*0.9,iw=ih*bgImg.naturalWidth/bgImg.naturalHeight;const off=(scroll*0.06)%(iw*2);
    g.save();g.globalAlpha=.55;
    for(let x=-off;x<w;x+=iw*2){g.drawImage(bgImg,x,SEA-ih,iw,ih);g.save();g.translate(x+iw*2,0);g.scale(-1,1);g.drawImage(bgImg,0,SEA-ih,iw,ih);g.restore();}
    g.restore();
    const haze=g.createLinearGradient(0,0,0,SEA);haze.addColorStop(0,'rgba(120,190,240,.55)');haze.addColorStop(.5,'rgba(190,226,245,.25)');haze.addColorStop(1,'rgba(220,240,245,.45)');
    g.fillStyle=haze;g.fillRect(0,0,w,SEA);
  }
  // sol
  g.fillStyle='rgba(255,248,210,.85)';g.beginPath();g.arc(w*0.8,90,34,0,7);g.fill();
  // nuvens
  for(const c of clouds){const x=((c.x-scroll*0.15)%(W+400)+W+400)%(W+400)-200;cloud(x,c.y,c.s);}
  range(far,0.22,'#8fb7c4','#a9cdd6');
  range(mid,0.42,'#5d8f7a','#77a88c',true);
}
function cloud(x,y,s){const g=ctx;g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(255,255,255,.95)';
  for(const [dx,dy,r] of [[0,0,26],[26,-10,30],[56,0,24],[30,8,26]]){g.beginPath();g.arc(dx,dy,r,0,7);g.fill();}
  g.fillStyle='rgba(180,210,230,.6)';g.beginPath();g.ellipse(28,18,52,8,0,0,7);g.fill();g.restore();}
function range(R,par,c1,c2,green){
  const g=ctx,off=(scroll*par)%R.len;
  for(let k=0;k<2;k++)for(const p of R.pts){
    const x=p.x-off+k*R.len;if(x>W+200||x+p.w<-200)continue;
    const top=R.base-p.h;
    const gr=g.createLinearGradient(x,0,x+p.w,0);gr.addColorStop(0,c2);gr.addColorStop(1,c1);
    g.fillStyle=gr;g.beginPath();g.moveTo(x-p.w*0.2,R.base);
    g.bezierCurveTo(x,R.base-p.h*0.5,x+p.w*0.18,top+10,x+p.w*0.4,top);
    g.bezierCurveTo(x+p.w*0.6,top+4,x+p.w*0.8,R.base-p.h*0.55,x+p.w*1.15,R.base);g.fill();
    if(green){g.fillStyle='rgba(80,140,60,.55)';g.beginPath();g.ellipse(x+p.w*0.42,top+8,p.w*0.22,9,0,0,7);g.fill();}
  }
}
function drawColumn(c){
  const g=ctx;g.lineJoin='round';
  // de baixo: rochedo marinho com relva no topo
  rock(c.x,c.bot,c.w,SEA-c.bot+30,c.jb,false,c);
  // de cima: rochedo pendurado com trepadeiras
  rock(c.x,-30,c.w,c.top+30,c.jt,true,c);
}
function rock(x,y,w,h,j,hang,c){
  const g=ctx,n=j.length;
  g.beginPath();
  const edge=hang?y+h:y;
  // contorno irregular
  g.moveTo(x+j[0]*8,hang?y:y+h);
  for(let i=0;i<n/2;i++){const yy=hang?y+(h*(i/(n/2))):y+h-(h*(i/(n/2)));g.lineTo(x-4+j[i]*12,yy);}
  if(hang){g.quadraticCurveTo(x+w*0.3,edge+16,x+w*0.5,edge+6+j[3]*10);g.quadraticCurveTo(x+w*0.75,edge+14,x+w+4-j[5]*8,edge-4);}
  else{g.quadraticCurveTo(x+w*0.25,edge-14,x+w*0.5,edge-6-j[3]*8);g.quadraticCurveTo(x+w*0.8,edge-12,x+w+4-j[5]*8,edge+4);}
  for(let i=n/2;i<n;i++){const k=i-n/2,yy=hang?y+h-(h*(k/(n/2))):y+(h*(k/(n/2)));g.lineTo(x+w-4+j[i]*12,yy);}
  g.closePath();
  const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#d9ccb0');gr.addColorStop(.45,'#b9a888');gr.addColorStop(1,'#7f705a');
  g.fillStyle=gr;g.fill();
  g.save();g.clip();
  // estratos e fendas
  g.strokeStyle='rgba(90,75,55,.45)';g.lineWidth=2;
  for(let yy=(hang?y+20:y+24);hang?yy<y+h-10:yy<y+h;yy+=34){g.beginPath();g.moveTo(x,yy+j[(yy|0)%n]*6);g.quadraticCurveTo(x+w/2,yy+8,x+w,yy-4);g.stroke();}
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+w*0.12,y,w*0.12,h);
  g.fillStyle='rgba(40,30,20,.18)';g.fillRect(x+w*0.72,y,w*0.3,h);
  g.restore();
  g.strokeStyle=INK;g.lineWidth=3;g.stroke();
  if(!hang){
    // relva e arbustos no topo
    g.fillStyle='#5fae46';g.strokeStyle=INK;g.lineWidth=2.5;
    g.beginPath();g.moveTo(x-6,edge+4);
    for(let i=0;i<=6;i++){const xx=x-6+(w+12)*i/6;g.quadraticCurveTo(xx-(w+12)/12,edge-14-j[i]*8,xx,edge-2);}
    g.lineTo(x+w+6,edge+10);g.quadraticCurveTo(x+w/2,edge+16,x-6,edge+10);g.closePath();g.fill();g.stroke();
    if(c.vine>.55){palm(x+w*0.6,edge-6);}
  }else{
    g.strokeStyle='#3d7f2c';g.lineWidth=3;
    for(let i=0;i<3;i++){const vx=x+w*(0.2+i*0.3),len=20+j[i+2]*40;g.beginPath();g.moveTo(vx,edge);g.quadraticCurveTo(vx+6,edge+len/2,vx-2,edge+len);g.stroke();
      g.fillStyle='#5fae46';g.beginPath();g.ellipse(vx-2,edge+len,5,3.4,0.6,0,7);g.fill();g.beginPath();g.ellipse(vx+4,edge+len*0.55,5,3.4,-0.6,0,7);g.fill();}
  }
}
function palm(x,y){const g=ctx;g.save();g.translate(x,y);g.strokeStyle=INK;g.lineWidth=2.5;
  g.fillStyle='#9a6a3a';g.beginPath();g.moveTo(-3,0);g.quadraticCurveTo(-8,-26,2,-46);g.lineTo(8,-45);g.quadraticCurveTo(0,-26,4,0);g.closePath();g.fill();g.stroke();
  g.translate(5,-46);g.fillStyle='#4f9a3c';
  for(const a of [-2.7,-2.1,-1.2,-0.5,0.2]){g.save();g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(14,-8,30,2);g.quadraticCurveTo(14,2,0,0);g.fill();g.stroke();g.restore();}
  g.restore();}
function drawSea(){
  const g=ctx;const gr=g.createLinearGradient(0,SEA,0,H);gr.addColorStop(0,'#2f9ad0');gr.addColorStop(1,'#1c5f92');
  g.fillStyle=gr;g.fillRect(0,SEA,W,H-SEA);
  g.strokeStyle='rgba(232,247,255,.85)';g.lineWidth=3;
  for(let row=0;row<3;row++){const off=(scroll*(1.1+row*0.25))%60;g.beginPath();
    for(let x=-off-60;x<W+60;x+=60){const yy=SEA+6+row*16;g.moveTo(x,yy);g.quadraticCurveTo(x+15,yy-6,x+30,yy);}g.stroke();}
  g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(0,SEA);g.lineTo(W,SEA);g.stroke();
}
function drawPot(p){
  const g=ctx,py=p.y+Math.sin(t*2.4+p.ph)*8;let s=1,a=1;
  if(p.got){s=1+p.pop*0.8;a=Math.max(0,1-p.pop);}
  g.save();g.globalAlpha=a;g.translate(p.x,py);
  const glow=g.createRadialGradient(0,0,4,0,0,40);glow.addColorStop(0,'rgba(255,220,100,.55)');glow.addColorStop(1,'rgba(255,220,100,0)');
  g.fillStyle=glow;g.beginPath();g.arc(0,0,40+Math.sin(t*5+p.ph)*4,0,7);g.fill();
  g.scale(s,s);g.drawImage(potC,-30,-34,60,65);g.restore();
}
function drawHero(){
  const g=ctx,im=FLIGHT_IMG[hero.k];
  g.save();g.translate(P.x,P.y);g.rotate(P.rot);
  if(im && im.complete && im.naturalWidth){
    const ww=135,hh=ww*im.naturalHeight/im.naturalWidth;
    g.drawImage(im,-ww*0.46,-hh*0.47,ww,hh);
  }else{
    const sc=0.62;
    g.drawImage(wingBack,-GW/2*sc,-50*sc,GW*sc,GH*sc);
    const old=IMG[hero.k];if(old.complete&&old.naturalWidth)g.drawImage(old,-23,22,75,100);
    g.drawImage(wingFront,-GW/2*sc,-50*sc,GW*sc,GH*sc);
  }
  g.restore();
}
function draw(){
  ctx.setTransform(dpr*S,0,0,dpr*S,0,0);
  let sx=0,sy=0;if(state==='dead'&&flash>0){sx=(Math.random()-.5)*10;sy=(Math.random()-.5)*10;}
  ctx.translate(sx,sy);
  drawBG();
  for(const p of pots)drawPot(p);
  for(const c of cols)drawColumn(c);
  if(state!=='menu')drawHero();
  drawSea();
  for(const q of parts){ctx.globalAlpha=Math.max(0,q.life*2);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,7);ctx.fill();}
  ctx.globalAlpha=1;
  for(const f of floats){ctx.globalAlpha=Math.max(0,f.life);ctx.font='28px "Bangers","Impact",sans-serif';ctx.lineWidth=5;ctx.strokeStyle=INK;ctx.fillStyle='#ffd25a';ctx.textAlign='center';ctx.strokeText('+1',f.x,f.y);ctx.fillText('+1',f.x,f.y);}
  ctx.globalAlpha=1;
  if(flash>0){ctx.fillStyle='rgba(255,255,255,'+flash*2+')';ctx.fillRect(-20,-20,W+40,H+40);}
}
let last=performance.now();
function loop(now){const dt=Math.min(0.033,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(loop);}

/* ---------- interface ---------- */
function renderPick(){
  $('pick').innerHTML='';
  HEROES.forEach(h=>{const b=document.createElement('button');b.type='button';b.className='who';b.style.setProperty('--acc',h.acc);b.setAttribute('aria-pressed',String(h===hero));
    b.innerHTML='<img src="'+ART[h.k]+'" alt=""><span>'+h.name+'</span>';
    b.onclick=()=>{hero=h;try{localStorage.setItem('kuris-voo-heroi',h.k);}catch(e){}renderPick();};$('pick').appendChild(b);});
}
let bubT=null;function say(who,text){const b=$('bubble');b.innerHTML='<b>'+who+'</b>'+text;b.hidden=false;
  b.style.left=Math.min(innerWidth-120,Math.max(120,P.x*S+60))+'px';b.style.top=Math.max(90,(P.y-40)*S)+'px';clearTimeout(bubT);bubT=setTimeout(()=>{b.hidden=true;},2200);}
function go(){$('startDlg').hidden=true;$('endDlg').hidden=true;$('pauseDlg').hidden=true;reset();state='ready';$('pauseBtn').hidden=false;$('tap').hidden=false;$('tip').hidden=false;setTimeout(()=>{if(state==='ready')say(hero.name,hero.line)},200);}
$('goBtn').onclick=go;$('againBtn').onclick=go;
function menu(){state='menu';$('pauseDlg').hidden=true;$('endDlg').hidden=true;$('startDlg').hidden=false;$('pauseBtn').hidden=true;$('tap').hidden=true;$('tip').hidden=true;renderPick();}
$('swapBtn').onclick=menu;
$('pauseBtn').onclick=()=>{if(state==='play'||state==='ready'){window._vooPreviousState=state;state='paused';$('pauseDlg').hidden=false;$('tap').hidden=true;$('tip').hidden=true;}};
$('resumeBtn').onclick=()=>{$('pauseDlg').hidden=true;state=window._vooPreviousState||'play';$('tap').hidden=state!=='ready';$('tip').hidden=state!=='ready';};
// Ao sair da app (chamada, notificação, ecrã desligado), pausa como os outros jogos.
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('pauseBtn').onclick();});
$('restartBtn').onclick=go;$('menuBtn').onclick=menu;
function updateSoundButton(){$('soundBtn').textContent=soundOn?'🔊 Som ligado':'🔇 Som desligado';}
$('soundBtn').onclick=()=>{soundOn=!soundOn;try{localStorage.setItem('kuris-voo-som',soundOn?'on':'off')}catch(e){}updateSoundButton();};updateSoundButton();
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play'||state==='ready')flap();});
addEventListener('keydown',e=>{if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();if(!$('pauseDlg').hidden)return;if(!$('startDlg').hidden)return;if(!$('endDlg').hidden){go();return;}flap();}});
renderPick();reset();$('sBest').textContent=best;requestAnimationFrame(loop);
})();

(()=>{'use strict';
const c=document.getElementById('game'),g=c.getContext('2d'),W=390,H=570,$=id=>document.getElementById(id);
const scenery=new Image();scenery.src='imagens/cenario.webp';
const luki=new Image();luki.src='imagens/luki.webp';

const HORIZON=167,BOAT_Y=464,LANES=[-1,0,1];
// Pistas dentro da corrente pintada (entre as duas riscas de espuma): afastamento = 13 + 108·t.
const laneOffset=t=>13+108*t,BOAT_LANE_X=laneOffset((BOAT_Y-HORIZON)/384);
// O cenário (9:16) é cortado, não esticado: largura inteira, a começar um pouco abaixo do topo (ponte na linha do horizonte).
const SCENE_TOP=87/1672;
let lane=1,boatX=195,objects=[],splashes=[],score=0,lives=3,best=0,speed=165,elapsed=0,spawnIn=1.1,invincible=0,playing=false,paused=false,last=0,clock=0;
try{best=Number(localStorage.getItem('kuris-fuga-rio-recorde'))||0}catch(e){}
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function path(points,fill,stroke,lw=1){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function ellipse(x,y,rx,ry,color){g.beginPath();g.ellipse(x,y,Math.max(0.1,rx),Math.max(0.1,ry),0,0,Math.PI*2);g.fillStyle=color;g.fill()}
function line(x1,y1,x2,y2,color,width=2){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke()}
function projection(depth,l){let z=clamp(depth,0,1.2),t=Math.pow(z,1.65);return {x:195+l*laneOffset(t),y:HORIZON+384*t,scale:.12+1.08*t,t};}
function bankX(side,y){let t=clamp((y-HORIZON)/(H-HORIZON),0,1);return 195+side*(24+165*Math.pow(t,.84))}
function hud(){$('score').textContent=score;$('lives').textContent='❤️'.repeat(lives)+'🖤'.repeat(3-lives);$('best').textContent=best}
function reset(){lane=1;c.dataset.pista=1;boatX=195;objects=[];splashes=[];score=0;lives=3;speed=165;elapsed=0;spawnIn=1.05;invincible=0;playing=true;paused=false;last=0;$('overlay').hidden=true;$('pauseRestart').hidden=true;$('play').textContent='▶ JOGAR';$('pause').textContent='⏸ Pausa';$('message').textContent='Desvia-te dos troncos!';hud()}
function move(d){if(!playing||paused)return;lane=clamp(lane+d,0,2);c.dataset.pista=lane;for(let k=0;k<6;k++)splashes.push({x:boatX+rnd(-18,18),y:BOAT_Y+36,vx:rnd(-40,40),vy:rnd(-45,0),life:rnd(.2,.55)})}
function spawn(){const blocked=[Math.floor(Math.random()*3)];if(score>=9&&Math.random()<.27){const opts=[0,1,2].filter(i=>i!==blocked[0]);blocked.push(opts[Math.floor(Math.random()*opts.length)])}for(const l of blocked)objects.push({lane:l,depth:0,passed:false})}
function hit(){if(invincible>0)return;lives--;invincible=1.3;for(let i=0;i<23;i++)splashes.push({x:boatX+rnd(-28,28),y:BOAT_Y+25,vx:rnd(-110,110),vy:rnd(-130,20),life:rnd(.25,.75)});$('message').textContent='Splash! Cuidado!';hud();if(lives<=0){playing=false;$('dialogTitle').textContent='🌊 Fim da viagem!';$('dialogText').textContent='Conseguiste '+score+' pontos. Queres tentar outra vez?';$('play').textContent='↻ JOGAR NOVAMENTE';$('overlay').hidden=false;if(typeof window.KurisReport==='function')window.KurisReport({type:'finish',won:false,score:score,seconds:Math.floor(elapsed)});}}
function drawScene(){
 // Uma única ilustração estática: vila, cascatas, rochas, margens e o próprio rio.
 // Não desenhar um segundo rio nem esticar separadamente o céu e as margens.
 if(scenery.complete&&scenery.naturalWidth){const sw=scenery.naturalWidth,sh=Math.min(scenery.naturalHeight,sw*H/W),sy=Math.min(scenery.naturalHeight-sh,scenery.naturalHeight*SCENE_TOP);g.drawImage(scenery,0,sy,sw,sh,0,0,W,H)}
 else{const grd=g.createLinearGradient(0,0,0,H);grd.addColorStop(0,'#73d7eb');grd.addColorStop(.4,'#16b9c9');grd.addColorStop(1,'#078da9');g.fillStyle=grd;g.fillRect(0,0,W,H)}
 // Só a superfície da água recebe animação: reflexos e espuma subtis.
 // A zona começa DEPOIS da ponte; nada passa sobre o céu ou as construções.
 g.save();g.beginPath();g.moveTo(171,HORIZON);g.lineTo(219,HORIZON);g.lineTo(390,H);g.lineTo(0,H);g.closePath();g.clip();
 for(let i=0;i<72;i++){
  const z=(i*.167+elapsed*(.075+(i%4)*.012))%1.04;
  const p=projection(z,0);if(p.y>H)continue;
  const n=Math.sin(i*29.7)*.93;
  const x=195+n*(14+162*p.t),width=2+15*p.t;
  line(x-width/2,p.y,x+width/2,p.y-1.5*p.t,i%5===0?'#f4ffff8a':'#b6ffff55',.5+1.6*p.t);
 }
 for(let i=0;i<14;i++){
  const z=(i*.101+elapsed*.115)%1.05,p=projection(z,0);if(p.y>H)continue;
  const x=195+Math.sin(i*13.1)*140*p.t;
  ellipse(x,p.y,1+4*p.t,.5+1.2*p.t,'#e7ffff70');
 }
 g.restore();
}
function drawLog(o){const p=projection(o.depth,LANES[o.lane]);if(p.y<HORIZON||p.y>H+80)return;const s=p.scale;g.save();g.translate(p.x,p.y);g.scale(s,s);
 ellipse(0,12,53,16,'#c6faffb2');ellipse(0,8,47,12,'#086c83aa');
 path([[-48,-12],[-40,-22],[36,-22],[45,-12],[45,11],[-45,11]],'#86441e','#562b14',3);
 path([[-42,-17],[-31,-25],[35,-25],[40,-17]],'#c88b48');
 ellipse(43,-2,9,15,'#e4b174');ellipse(43,-2,4,9,'#a77744');
 for(const x of [-25,9])line(x,-18,x+4,9,'#633419',3);
 line(-35,-7,31,-7,'#e2a35a',2);g.restore()}
function drawBoat(){g.save();g.translate(boatX,BOAT_Y+Math.sin(clock*6)*1.8);g.rotate((195+LANES[lane]*BOAT_LANE_X-boatX)*.002);if(invincible>0&&Math.floor(clock*12)%2===0)g.globalAlpha=.48;
 ellipse(0,35,54,22,'#c9ffff9b');ellipse(0,32,43,14,'#0b7897');
 path([[-40,-20],[-46,21],[-30,47],[0,59],[30,47],[46,21],[40,-20]],'#65351b','#422512',4);
 path([[-34,-18],[-35,22],[-22,39],[0,47],[22,39],[35,22],[34,-18]],'#bd742f');
 for(let i=0;i<3;i++)line(-27,6+i*13,27,6+i*13,'#8c4b23',3);
 if(luki.complete&&luki.naturalWidth)g.drawImage(luki,-34,-75,68,76);
 else{ellipse(0,-40,21,23,'#252525');ellipse(-5,-54,17,9,'#fff3d6')}
 path([[-40,15],[40,15],[40,26],[-40,26]],'#8c4b22','#5a2f17',3);line(-38,15,38,15,'#e7aa57',5);
 for(const x of [-32,32])line(x,18,x,32,'#f1c16a',6);
 g.restore();for(let i=0;i<4;i++){const y=BOAT_Y+46+i*10;line(boatX-22-i*5,y,boatX-34-i*7,y+6,'#e7ffffb8',2.5);line(boatX+22+i*5,y,boatX+34+i*7,y+6,'#e7ffffb8',2.5)}}
function draw(){g.setTransform(c.width/W,0,0,c.height/H,0,0);drawScene();objects.sort((a,b)=>a.depth-b.depth).forEach(drawLog);for(const p of splashes){g.globalAlpha=clamp(p.life*2,0,1);ellipse(p.x,p.y,3,2,'#efffff')}g.globalAlpha=1;drawBoat();}
function update(dt){clock+=dt;elapsed+=dt;speed=Math.min(270,165+score*2.6);boatX+=(195+LANES[lane]*BOAT_LANE_X-boatX)*Math.min(1,dt*13);invincible=Math.max(0,invincible-dt);spawnIn-=dt;if(spawnIn<=0){spawn();spawnIn=rnd(1.08,1.45)*165/speed}
 // Movimento em profundidade: a aceleração visual é dada pela projeção.
 for(const o of objects){o.depth+=dt*(speed/165)*.49;if(!o.passed&&o.depth>=.91){o.passed=true;if(o.lane===lane)hit();else{score++;if(score>best){best=score;try{localStorage.setItem('kuris-fuga-rio-recorde',String(best))}catch(e){}}hud()}}}objects=objects.filter(o=>o.depth<1.25);
 for(const p of splashes){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt;p.life-=dt}splashes=splashes.filter(p=>p.life>0)}
function loop(now){let dt=Math.min(.04,(now-(last||now))/1000);last=now;if(playing&&!paused)update(dt);else if(!playing)clock+=dt*.15;draw();requestAnimationFrame(loop)}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}else if(e.key===' '){e.preventDefault();$('pause').click()}});
function pauseGame(){if(!playing)return;paused=true;$('pause').textContent='▶ Continuar';$('dialogTitle').textContent='⏸ Em pausa';$('dialogText').textContent='Queres continuar a viagem ou começar de novo?';$('play').textContent='▶ CONTINUAR';$('pauseRestart').hidden=false;$('overlay').hidden=false;$('message').textContent='Em pausa'}
function resumeGame(){if(!playing)return;paused=false;last=0;$('overlay').hidden=true;$('pause').textContent='⏸ Pausa';$('message').textContent='Desvia-te dos troncos!'}
$('pause').onclick=()=>{if(!playing)return;if(paused)resumeGame();else pauseGame()};
$('pauseRestart').onclick=()=>{reset();$('pauseRestart').hidden=true;$('play').textContent='▶ JOGAR'};
$('play').onclick=()=>{if(playing&&paused)resumeGame();else reset()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!paused){pauseGame()}});
// Tamanho: o rio ocupa o espaço livre sem sair do ecrã, sempre na proporção 390:570,
// e é desenhado à densidade real do ecrã (mais nítido em telemóveis 2x e 3x).
const stage=document.querySelector('.stage'),wrap=document.querySelector('.stage-wrap');
// Mede o espaço livre com o rio a ocupar o resto do ecrã; depois encolhe à medida do rio,
// para as setas ficarem logo por baixo (o espaço que sobra fica no fim da página).
function ajustar(){wrap.style.flex='1 1 auto';stage.style.width=stage.style.height='0px';const r=wrap.getBoundingClientRect(),borda=8;let cw=r.width-borda,ch=cw*H/W;if(ch>r.height-borda){ch=Math.max(120,r.height-borda);cw=ch*W/H}
 stage.style.width=(cw+borda)+'px';stage.style.height=(ch+borda)+'px';wrap.style.flex='0 0 auto';const dpr=Math.min(window.devicePixelRatio||1,3);c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr)}
window.addEventListener('resize',ajustar);ajustar();
// Gestos no rio: deslizar para o lado, ou tocar na metade esquerda/direita.
let toque=null;
c.addEventListener('pointerdown',e=>{toque={x:e.clientX,y:e.clientY}});
c.addEventListener('pointerup',e=>{if(!toque)return;const dx=e.clientX-toque.x,dy=e.clientY-toque.y;toque=null;
 if(Math.abs(dx)>28&&Math.abs(dx)>Math.abs(dy))move(dx<0?-1:1);
 else if(Math.abs(dx)<12&&Math.abs(dy)<12){const r=c.getBoundingClientRect();move(e.clientX<r.left+r.width/2?-1:1)}});
c.addEventListener('pointercancel',()=>{toque=null});
c.dataset.pista=lane;hud();requestAnimationFrame(loop);
})();

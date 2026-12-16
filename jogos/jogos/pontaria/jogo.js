const SPRITES={bupi:'imagens/bupi.webp',puki:'imagens/puki.webp'};
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');const $=id=>document.getElementById(id);let W=400,H=650,scale=1;const imgs={};for(const k of Object.keys(SPRITES)){imgs[k]=new Image();imgs[k].src=SPRITES[k]}
let state='menu',mode='normal',remaining=5,hits=0,record=Number(localStorage.getItem('pontariaPukiRecord')||0),time=0,last=0,bupiX=.5,bupiDir=1,apple=null,particles=[],toastUntil=0,shake=0,taunt=0,turn=0,bupiFall=0,bupiFallSide=1,aimPhase='direction',aimClock=0,lockedAngle=0,launchTime=0;
$('record').textContent=record;
function resize(){const r=canvas.getBoundingClientRect();scale=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);ctx.setTransform(scale,0,0,scale,0,0)}addEventListener('resize',resize);resize();
function setHUD(){$('shots').textContent=remaining;$('hits').textContent=hits;$('record').textContent=record}
function message(t,ms=1200){$('toast').textContent=t;$('toast').classList.add('show');toastUntil=performance.now()+ms}
function modal(title,desc,button){$('fire').disabled=true;$('fire').setAttribute('aria-disabled','true');$('modalTitle').textContent=title;$('modalText').textContent=desc;$('start').textContent=button;$('modal').classList.remove('hidden')}
function begin(){mode=$('difficulty').value;remaining=mode==='easy'?7:mode==='hard'?4:5;hits=0;time=0;turn=0;apple=null;particles=[];bupiX=.5;bupiDir=1;bupiFall=0;state='playing';$('modal').classList.add('hidden');resetAim();setHUD();message('O Bupi está a gozar contigo! 😜',1500)}
$('start').onclick=()=>{if(state==='paused'){state='playing';$('modal').classList.add('hidden');$('fire').disabled=!!apple;$('fire').setAttribute('aria-disabled',String(!!apple))}else begin()};$('pause').onclick=()=>{if(state!=='playing')return;state='paused';modal('⏸ Pausa','A Puki está à espera de ti.','CONTINUAR')};// Desafio de reflexos: duas barras oscilam continuamente; um toque fixa cada uma.
function resetAim(){aimPhase='direction';aimClock=0;lockedAngle=0;launchTime=0;$('angle').classList.remove('locked');$('power').classList.remove('locked');$('angle').value=0;$('power').value=65;$('angleText').textContent='0°';$('powerText').textContent='65%';$('phase').textContent='1/3 · FIXA A DIREÇÃO NO MOMENTO CERTO';$('fire').textContent='🎯 FIXAR DIREÇÃO!';$('fire').disabled=false;$('fire').setAttribute('aria-disabled','false')}
function fire(){if(state!=='playing'||apple||remaining<=0||bupiFall>0)return;
 if(aimPhase==='direction'){
   lockedAngle=Number($('angle').value);aimPhase='power';aimClock=0;
   $('angle').classList.add('locked');$('phase').textContent='2/3 · FIXA A FORÇA NO MOMENTO CERTO';$('fire').textContent='💪 FIXAR FORÇA!';return;
 }
 if(aimPhase==='power'){aimPhase='ready';launchTime=5;$('power').classList.add('locked');$('phase').textContent='3/3 · LANÇA NO MOMENTO CERTO · 5,0 s';$('fire').textContent='🍎 LANÇAR AGORA!';return;}
 if(aimPhase!=='ready')return;
 launchApple();
}
function launchApple(){if(state!=='playing'||apple||aimPhase!=='ready')return;aimPhase='flying';remaining--;turn++;setHUD();$('fire').disabled=true;$('fire').setAttribute('aria-disabled','true');apple={t:0,duration:1.05,angle:lockedAngle,power:Number($('power').value),targetX:bupiX,finished:false};}
$('fire').onclick=fire;
function endShot(success){if(!apple||apple.finished)return;apple.finished=true;window.KurisReport?.({type:'shot',hit:!!success,hits:hits+(success?1:0)});if(success){hits++;bupiFall=1.45;bupiFallSide=bupiDir>0?1:-1;shake=.3;message(['PUM! Apanhaste-o! 🍎','Boa pontaria! 🎯','Bupi ficou de boca aberta! 😲'][hits%3],1400);for(let i=0;i<18;i++)particles.push({x:bupiX*W,y:H*.34,vx:(Math.random()-.5)*200,vy:(Math.random()-.7)*220,t:1,color:i%2?'#fbd36b':'#e34d31'})}else message(['Falhaste! O Bupi ri-se! 😜','Quase! Tenta antecipar!','Ele escapou por pouco!'][turn%3],1300);setHUD();setTimeout(()=>{apple=null;if(hits>=3||remaining<=0){state='ended';if(hits>record){record=hits;localStorage.setItem('pontariaPukiRecord',record)}setHUD();modal(hits>=3?'🏆 Vitória da Puki!':'🍎 Acabaram as maçãs!',hits>=3?'Acertaste três vezes no Bupi! Ele já não se ri tanto.':'O Bupi conseguiu escapar desta vez. Queres tentar outra vez?','JOGAR OUTRA VEZ')}else resetAim()},success?1600:700)}
function update(dt){if(state!=='playing')return;time+=dt;
 if(!apple&&bupiFall<=0){
   if(aimPhase==='ready'){launchTime=Math.max(0,launchTime-dt);$('phase').textContent='3/3 · LANÇA NO MOMENTO CERTO · '+launchTime.toFixed(1).replace('.',',')+' s';if(launchTime<=0)launchApple();}

   const speedFactor=mode==='easy'?.72:mode==='hard'?1.6:1.05;
   aimClock+=dt*speedFactor;
   if(aimPhase==='direction'){
     const angle=Math.round(45*Math.sin(aimClock*2.5));
     $('angle').value=angle;$('angleText').textContent=angle+'°';
   }else if(aimPhase==='power'){
     const power=Math.round(60+40*Math.sin(aimClock*3.25));
     $('power').value=power;$('powerText').textContent=power+'%';
   }
 }
 const speed=mode==='easy'?.17:mode==='hard'?.39:.27;const min=.19,max=.81;if(bupiFall>0)bupiFall=Math.max(0,bupiFall-dt);else bupiX+=bupiDir*speed*dt;if(bupiX>max){bupiX=max;bupiDir=-1}else if(bupiX<min){bupiX=min;bupiDir=1}if(mode==='hard'&&Math.sin(time*3.4)> .995)bupiDir*=-1;if(apple&&!apple.finished){apple.t+=dt;let p=apple.t/apple.duration;if(p>=1){let landing=.5+Math.tan(apple.angle*Math.PI/180)*(.27+apple.power/400);let reach=apple.power/100;let xerr=Math.abs(landing-bupiX);let hit=reach>.43&&xerr<(mode==='easy'?.115:mode==='hard'?.055:.08);endShot(hit)}}for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;p.t-=dt}particles=particles.filter(p=>p.t>0);shake=Math.max(0,shake-dt)}
function poly(points,fill,stroke,width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function image(img,x,y,w,h){if(img.complete&&img.naturalWidth)ctx.drawImage(img,x-w/2,y-h/2,w,h)}
function draw(){ctx.clearRect(0,0,W,H);let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#62c4f5');sky.addColorStop(.65,'#d4f4fd');sky.addColorStop(1,'#8ad37b');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);ellipse(W*.78,H*.13,Math.min(W*.09,45),Math.min(W*.09,45),'#fff3b6');for(let i=0;i<6;i++){let x=((i*181+time*7)%(W+230))-115,y=H*(.13+(i%3)*.095);ellipse(x,y,40,15,'#ffffffaa');ellipse(x+24,y-5,27,18,'#ffffffaa')}
// distant hills
for(let j=0;j<3;j++){let pts=[[0,H*.53+j*H*.06]];for(let i=0;i<=12;i++)pts.push([W*i/12,H*(.44+j*.045)+Math.sin(i*1.7+j)*H*.045]);pts.push([W,H*.78],[0,H*.78]);poly(pts,['#76b4a1','#4c9c7a','#348b65'][j])}
ctx.fillStyle='#78b85d';ctx.fillRect(0,H*.65,W,H*.35);poly([[W*.39,H*.48],[W*.61,H*.48],[W*1.18,H],[W*-.18,H]],'#b38c55');poly([[W*.46,H*.49],[W*.54,H*.49],[W*.78,H],[W*.22,H]],'#d9ae6b');for(let i=0;i<11;i++){let x=(i*83+30)%W,y=H*(.61+(i%3)*.08);ellipse(x,y,20,27,'#27794a');ellipse(x+9,y-12,17,22,'#398f48')}
// Bupi shadow and target
let bx=bupiX*W,by=H*.405;ellipse(bx,by+H*.065,W*.075,H*.016,'#473b2870');const bh=Math.min(H*.235,W*.32,152);
// Quando a maçã acerta, o Bupi perde o equilíbrio e cai para trás.
if(bupiFall>0){
 const elapsed=1.45-bupiFall;
 const fall=Math.min(1,elapsed/.48);
 const eased=1-Math.pow(1-fall,3);
 const wobble=fall<1?Math.sin(fall*Math.PI*3)*.10*(1-fall):0;
 ctx.save();ctx.translate(bx,by+bh*.5);
 ctx.rotate(bupiFallSide*(1.32*eased+wobble));
 ctx.translate(0,-bh*.5+bh*.14*eased);
 image(imgs.bupi,0,0,bh*.75,bh);
 ctx.restore();
 if(elapsed>.4&&elapsed<1.05){ctx.font=`${Math.min(25,W*.06)}px sans-serif`;ctx.fillText('💫',bx+bh*.36,by-bh*.35)}
}else image(imgs.bupi,bx,by,bh*.75,bh);
if(!(imgs.bupi.complete&&imgs.bupi.naturalWidth)){ellipse(bx,by,24,30,'#efae49')}
// teasing bubbles
if(state==='playing'&&!apple&&Math.sin(time*2.5)>.82){ctx.font=`${Math.min(25,W*.065)}px sans-serif`;ctx.fillText('😜',bx+bh*.37,by-bh*.35)}
// Puki back view at bottom
const ph=Math.min(H*.34,W*.43,220);ellipse(W*.5,H*.93,W*.2,H*.032,'#4c643b88');image(imgs.puki,W*.5,H*.85,ph*.78,ph);if(!(imgs.puki.complete&&imgs.puki.naturalWidth)){ellipse(W*.5,H*.83,40,50,'#fff')}
// aim direction and landing marker: ground-based perspective
if(state==='playing'&&!apple){const angle=Number($('angle').value),power=Number($('power').value);let lx=(.5+Math.tan(angle*Math.PI/180)*(.27+power/400))*W;let ly=H*(.52+(1-power/100)*.19);ctx.save();ctx.setLineDash([7,9]);ctx.strokeStyle='#fff9cf';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W*.5,H*.73);ctx.quadraticCurveTo((W*.5+lx)/2,H*.23,lx,ly);ctx.stroke();ctx.restore();ellipse(lx,ly,9,5,'#f5e67c');ctx.strokeStyle='#7c4b1c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(lx,ly,11,0,Math.PI*2);ctx.stroke()}
if(apple){let p=Math.min(1,apple.t/apple.duration),landing=.5+Math.tan(apple.angle*Math.PI/180)*(.27+apple.power/400),x=W*.5+(landing*W-W*.5)*p,y=H*.73+(H*.405-H*.73)*p-Math.sin(Math.PI*p)*H*(.18+apple.power/650);let radius=14*(1-p)+5;ellipse(x+radius*.3,y+radius*.3,radius,radius*.9,'#7c2415');ellipse(x,y,radius,radius,'#e8462d');ellipse(x-radius*.23,y-radius*.3,radius*.2,radius*.15,'#fff5b0');ctx.strokeStyle='#4a6d2e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y-radius);ctx.lineTo(x+radius*.2,y-radius*1.45);ctx.stroke()}
for(const p of particles){ctx.globalAlpha=Math.min(1,p.t);ellipse(p.x,p.y,5,5,p.color)}ctx.globalAlpha=1;
}
function loop(now){const dt=Math.min((now-last)/1000||0,.04);last=now;update(dt);draw();if(now>toastUntil)$('toast').classList.remove('show');requestAnimationFrame(loop)}requestAnimationFrame(loop);

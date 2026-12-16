(function(){
const $=id=>document.getElementById(id);
const HEADS={"luki": "imagens/luki.webp", "puki": "imagens/puki.webp", "fuzi": "imagens/fuzi.webp", "mauzi": "imagens/mauzi.webp", "lola": "imagens/lola.webp", "bupi": "imagens/bupi.webp", "guni": "imagens/guni.webp"};
const MAUZI_FULL="../../imagens/personagens/mauzi.webp";
const TYPES=[
 {k:'luki',name:'Luki',acc:'#ef6b6b'},{k:'puki',name:'Puki',acc:'#7cc2f0'},{k:'fuzi',name:'Fuzi',acc:'#8fd16a'},
 {k:'mauzi',name:'Mauzi',acc:'#e98a45'},{k:'lola',name:'Lola',acc:'#b996e8'},{k:'bupi',name:'Bupi',acc:'#f5cc55'}
];
const GUNI={k:'guni',name:'Gunis',acc:'#1a1416'};
const ALL=[...TYPES,GUNI];
const IM={};ALL.forEach(t=>{const i=new Image();i.src=HEADS[t.k];IM[t.k]=i;});
$('pieces').innerHTML=ALL.map(t=>'<img src="'+HEADS[t.k]+'" alt="'+t.name+'" style="--acc:'+t.acc+'">').join('');
$('endImg').src=MAUZI_FULL;

const COLS=6,ROWS=11,GUNI_P=0.022;
const cv=$('cv'),ctx=cv.getContext('2d');
let cell=48,HEAD=30,dpr=1;
let grid,preview,rise,score,best=0,level,kabums,chain,stopT,grace,state='menu',sel=null,parts=[],shake=0,lastClear=0,clock=0;
try{best=+localStorage.getItem('kuris-linha')||0;}catch(e){}

function layout(){
  const st=$('stage'),W=st.clientWidth-12,H=st.clientHeight-8;
  cell=Math.floor(Math.max(26,Math.min(W/COLS,(H)/(ROWS+1.6),64)));HEAD=Math.round(cell*0.6);
  dpr=Math.min(window.devicePixelRatio||1,2);
  const w=COLS*cell,h=HEAD+(ROWS+1)*cell;
  cv.width=w*dpr;cv.height=h*dpr;cv.style.width=w+'px';cv.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener('resize',layout);

/* ---------- peças ---------- */
function newPiece(t,r){return {t,ry:r,sx:0,clr:-1,pop:0};}
function pickType(row,c,below1,below2){
  if(Math.random()<GUNI_P)return GUNI;
  for(let n=0;n<20;n++){
    const t=TYPES[Math.floor(Math.random()*TYPES.length)];
    if(c>=2&&row[c-1]&&row[c-2]&&row[c-1].t===t&&row[c-2].t===t)continue;
    if(below1&&below2&&below1[c]&&below2[c]&&below1[c].t===t&&below2[c].t===t)continue;
    return t;
  }
  return TYPES[0];
}
function makeRow(above1,above2){const row=[];for(let c=0;c<COLS;c++)row.push(newPiece(pickType(row,c,above1,above2),-1));return row;}
function reset(){
  grid=Array.from({length:ROWS},()=>Array(COLS).fill(null));
  for(let r=4;r>=0;r--){const row=makeRow(grid[r+1],grid[r+2]);row.forEach((p,c)=>{if(r===4&&Math.random()<.4)return;p.ry=r;grid[r][c]=p;});}
  for(let c=0;c<COLS;c++)for(let r=0;r<ROWS;r++)if(grid[r][c]&&grid[r][c].t===GUNI)grid[r][c].t=TYPES[(c+r)%TYPES.length];
  preview=makeRow(grid[0],grid[1]);
  rise=0;score=0;level=1;kabums=0;chain=1;stopT=1.5;grace=0;sel=null;parts=[];
  hud();
}
function push(){
  for(let c=0;c<COLS;c++)if(grid[ROWS-1][c])return false;
  for(let r=ROWS-1;r>0;r--)grid[r]=grid[r-1];
  grid[0]=preview;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=grid[r][c];if(p)p.ry+=1;}
  if(sel)sel.r++;
  preview=makeRow(grid[0],grid[1]);
  return true;
}
const busy=()=>{for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=grid[r][c];if(p&&(p.clr>=0||Math.abs(p.ry-r)>.01||p.sx!==0))return true;}return false;};
function topOccupied(){for(let c=0;c<COLS;c++)if(grid[ROWS-1][c])return true;return false;}

/* ---------- jogadas ---------- */
function canSwap(r,c,r2,c2){
  if(c2<0||c2>=COLS||r2<0||r2>=ROWS)return false;
  const a=grid[r][c],b=grid[r2][c2];
  if(!a&&!b)return false;
  if((a&&(a.clr>=0||Math.abs(a.ry-r)>.05))||(b&&(b.clr>=0||Math.abs(b.ry-r2)>.05)))return false;
  if(r!==r2&&(!a||!b))return false;
  return true;
}
function swap(r,c,r2,c2){
  if(!canSwap(r,c,r2,c2))return false;
  const a=grid[r][c],b=grid[r2][c2];
  grid[r][c]=b;grid[r2][c2]=a;
  if(r===r2){if(a)a.sx=c-c2;if(b)b.sx=c2-c;}
  else{if(a)a.ry=r;if(b)b.ry=r2;}
  beep(520,.05,'square');chain=1;
  return true;
}
function gravity(){
  for(let c=0;c<COLS;c++)for(let r=1;r<ROWS;r++){
    const p=grid[r][c];if(!p||p.clr>=0||p.sx!==0)continue;
    let rr=r;while(rr>0&&!grid[rr-1][c]){rr--;}
    if(rr!==r){grid[rr][c]=p;grid[r][c]=null;}
  }
}
function settled(p,r){return p&&p.clr<0&&Math.abs(p.ry-r)<.01&&p.sx===0;}
function findMatches(){
  const m=new Set();
  const ok=(r,c)=>{const p=grid[r][c];if(!settled(p,r))return false;return r===0||!!grid[r-1][c];};
  for(let r=0;r<ROWS;r++){let c=0;while(c<COLS){if(!ok(r,c)){c++;continue;}let e=c+1;while(e<COLS&&ok(r,e)&&grid[r][e].t===grid[r][c].t)e++;if(e-c>=3)for(let i=c;i<e;i++)m.add(r*COLS+i);c=e;}}
  for(let c=0;c<COLS;c++){let r=0;while(r<ROWS){if(!ok(r,c)){r++;continue;}let e=r+1;while(e<ROWS&&ok(e,c)&&grid[e][c].t===grid[r][c].t)e++;if(e-r>=3)for(let i=r;i<e;i++)m.add(i*COLS+c);r=e;}}
  return [...m];
}
function clearMatches(list){
  const recent=clock-lastClear<0.6;
  let anyClr=false;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(grid[r][c]&&grid[r][c].clr>=0)anyClr=true;
  chain=(recent||anyClr)?chain+1:1;
  const isGuni=list.some(i=>grid[Math.floor(i/COLS)][i%COLS].t===GUNI);
  if(isGuni){kabum();return;}
  list.forEach((i,n)=>{const p=grid[Math.floor(i/COLS)][i%COLS];p.clr=0.32+n*0.04;});
  const pts=list.length*10*chain+(list.length>3?(list.length-3)*20:0);if(chain>1){const el=$('combo');el.textContent='COMBO ×'+chain;el.hidden=false;clearTimeout(window.comboTimer);window.comboTimer=setTimeout(()=>el.hidden=true,950);}
  score+=pts;stopT=Math.max(stopT,0.9+chain*0.3);
  const t=grid[Math.floor(list[0]/COLS)][list[0]%COLS].t;
  if(chain>1)banner('COMBO x'+chain+'!',900);
  else if(list.length>=4)banner(list.length+' '+t.name.toUpperCase()+'!',800);
  beep(660+chain*120,.12);hud();
}
function kabum(){
  let n=0;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=grid[r][c];if(p&&p.clr<0){p.clr=0.25+Math.hypot(c-COLS/2,r)*0.05;n++;}}
  kabums++;score+=n*15*Math.max(1,chain);stopT=3;shake=0.6;
  banner('KABUM!',1400);say('Mauzi','Nãããão! O meu símbolo!');
  beep(140,.5,'sawtooth');setTimeout(()=>beep(90,.6,'sawtooth'),120);hud();
}
function hud(){
  const nl=1+Math.floor(score/1000);
  if(nl>level&&state==='play'){level=nl;banner('NÍVEL '+level,1000);}
  $('sScore').textContent=score;$('sLevel').textContent=level;$('sBest').textContent=Math.max(best,score);
}
let bubbleT=null;
function say(who,text){const b=$('bubble'),r=$('well').getBoundingClientRect();b.innerHTML='<b>'+who+'</b>'+text;b.hidden=false;b.style.left=(r.left+r.width/2)+'px';b.style.top=(r.top+HEAD+40)+'px';clearTimeout(bubbleT);bubbleT=setTimeout(()=>{b.hidden=true;},2000);}
let banT=null;function banner(t,ms){const b=$('banner');b.textContent=t;b.hidden=false;clearTimeout(banT);banT=setTimeout(()=>{b.hidden=true;},ms||1000);}
let audio=null;let soundOn=true;
function beep(f,len,type){if(!soundOn)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(0.14,audio.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+len);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+len);}catch(e){}}

/* ---------- entrada ---------- */
const yTop=r=>HEAD+(ROWS-1-r)*cell+cell-rise*cell;
function cellAt(x,y){const c=Math.floor(x/cell);const r=Math.floor((HEAD+(ROWS+1)*cell-rise*cell-y)/cell);if(c<0||c>=COLS||r<0||r>=ROWS)return null;return {r,c};}
let down=null;
cv.addEventListener('pointerdown',e=>{
  if(state!=='play')return;const b=cv.getBoundingClientRect();const pos=cellAt(e.clientX-b.left,e.clientY-b.top);
  down=pos?{...pos,x:e.clientX,y:e.clientY,moved:false}:null;try{cv.setPointerCapture(e.pointerId);}catch(_){}
});
cv.addEventListener('pointermove',e=>{
  if(!down||down.moved||state!=='play')return;
  const dx=e.clientX-down.x,dy=e.clientY-down.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<cell*0.35)return;
  let r2=down.r,c2=down.c;if(Math.abs(dx)>Math.abs(dy))c2+=dx>0?1:-1;else r2+=dy>0?-1:1;
  down.moved=true;sel=null;
  if(swap(down.r,down.c,r2,c2)){down.c=c2;down.r=r2;}
});
cv.addEventListener('pointerup',()=>{
  if(!down||state!=='play'){down=null;return;}
  if(!down.moved){
    const {r,c}=down;
    if(sel&&Math.abs(sel.r-r)+Math.abs(sel.c-c)===1){swap(sel.r,sel.c,r,c);sel=null;}
    else if(sel&&sel.r===r&&sel.c===c)sel=null;
    else sel=grid[r][c]?{r,c}:null;
  }
  down=null;
});
$('raise').onclick=()=>{if(state!=='play')return;if(!busy()&&push()){rise=Math.max(0,rise);score+=25;hud();beep(330,.06,'square');stopT=0;}};
addEventListener('keydown',e=>{if(e.key==='Enter'&&state!=='play'&&!$('startDlg').hidden)start();});

/* ---------- ciclo ---------- */
function update(dt){
  clock+=dt;
  // animações
  let falling=false,clearing=false;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=grid[r][c];if(!p)continue;
    if(p.sx!==0){const s=Math.sign(p.sx);p.sx-=s*dt*9;if(Math.sign(p.sx)!==s)p.sx=0;}
    if(p.ry!==r){const d=r-p.ry;const st=dt*(d<0?16:10);p.ry=Math.abs(d)<=st?r:p.ry+Math.sign(d)*st;if(d<0)falling=true;}
    if(p.clr>=0){clearing=true;p.clr-=dt;p.pop+=dt;if(p.clr<0){burst(c,r,p.t.acc);grid[r][c]=null;lastClear=clock;if(sel&&sel.r===r&&sel.c===c)sel=null;}}
  }
  gravity();
  const m=findMatches();if(m.length)clearMatches(m);
  // subir
  if(stopT>0)stopT-=dt;
  else if(!clearing&&!falling){
    const spr=Math.max(1.3,6.5*Math.pow(0.88,level-1));
    rise+=dt/spr;
    if(rise>=1){
      if(topOccupied()){rise=1;grace+=dt;if(grace>2.2){gameOver();return;}}
      else{rise-=1;push();grace=0;}
    }else grace=0;
  }
  // partículas
  for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=900*dt;q.life-=dt;}
  parts=parts.filter(q=>q.life>0);
  if(shake>0)shake-=dt;
}
function burst(c,r,col){const x=c*cell+cell/2,y=yTop(r)+cell/2;for(let i=0;i<7;i++){const a=Math.random()*Math.PI*2,s=120+Math.random()*220;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-160,life:.5+Math.random()*.3,col,sz:3+Math.random()*4});}}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function drawPiece(p,x,y,alpha,selected){
  const t=p.t,pad=cell*0.06,s=cell-pad*2;let sc=1;
  if(p.clr>=0){sc=1+Math.sin(Math.min(1,p.pop*5)*Math.PI)*0.15;if(Math.floor(p.pop*16)%2)alpha*=0.55;}
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x+cell/2,y+cell/2);ctx.scale(sc,sc);
  rr(-s/2+2,-s/2+2,s,s,s*0.22);ctx.fillStyle='#24202b';ctx.fill();
  rr(-s/2,-s/2,s,s,s*0.22);
  const g=ctx.createRadialGradient(0,-s*0.15,s*0.1,0,0,s*0.75);
  if(t===GUNI){g.addColorStop(0,'#3a2a2e');g.addColorStop(1,'#120d0f');}else{g.addColorStop(0,'#fffaf0');g.addColorStop(1,t.acc);}
  ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.clip();const im=IM[t.k];if(im.complete&&im.naturalWidth){const k=t===GUNI?s*1.02:s*1.08;ctx.drawImage(im,-k/2,t===GUNI?-k/2:-k/2+s*0.04,k,k);}ctx.restore();
  rr(-s/2,-s/2,s,s,s*0.22);ctx.lineWidth=2.5;ctx.strokeStyle=selected?'#e8b84a':'#24202b';if(selected)ctx.lineWidth=4;ctx.stroke();
  ctx.restore();
}
function draw(){
  const w=COLS*cell,h=HEAD+(ROWS+1)*cell;
  ctx.clearRect(0,0,w,h);
  ctx.save();
  if(shake>0)ctx.translate((Math.random()-.5)*12*shake,(Math.random()-.5)*12*shake);
  // grelha
  ctx.strokeStyle='rgba(36,32,43,.08)';ctx.lineWidth=1;
  for(let c=1;c<COLS;c++){ctx.beginPath();ctx.moveTo(c*cell,HEAD);ctx.lineTo(c*cell,h);ctx.stroke();}
  // pré-visualização
  preview.forEach((p,c)=>drawPiece(p,c*cell,yTop(-1),0.4,false));
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=grid[r][c];if(!p)continue;
    drawPiece(p,(c+p.sx)*cell,yTop(0)-(p.ry)*cell,1,sel&&sel.r===r&&sel.c===c);}
  for(const q of parts){ctx.globalAlpha=Math.max(0,q.life*2);ctx.fillStyle=q.col;ctx.beginPath();ctx.arc(q.x,q.y,q.sz,0,7);ctx.fill();ctx.strokeStyle='#24202b';ctx.lineWidth=1.2;ctx.stroke();}
  ctx.globalAlpha=1;ctx.restore();
  // linha-limite
  const danger=state==='play'&&topOccupied();
  const blink=danger&&Math.floor(clock*6)%2===0;
  ctx.fillStyle=danger?'rgba(226,59,59,'+(blink?.28:.14)+')':'rgba(226,59,59,.07)';ctx.fillRect(0,0,w,HEAD);
  ctx.setLineDash([10,6]);ctx.lineWidth=3;ctx.strokeStyle='#e23b3b';ctx.beginPath();ctx.moveTo(0,HEAD);ctx.lineTo(w,HEAD);ctx.stroke();ctx.setLineDash([]);
  ctx.font=Math.round(HEAD*0.42)+'px "Lilita One","Arial Rounded MT Bold",sans-serif';ctx.fillStyle='#e23b3b';ctx.textBaseline='middle';
  ctx.fillText(danger?'PERIGO!':'LIMITE',8,HEAD/2);
  // fundo da pré-visualização
  ctx.fillStyle='rgba(36,32,43,.18)';ctx.fillRect(0,h-cell*(rise),w,cell*rise);
}
function gameOver(){window.KurisReport?.({type:'finish',score,level});
  state='over';beep(200,.4,'sawtooth');
  const nb=score>best;if(nb){best=score;try{localStorage.setItem('kuris-linha',String(best));}catch(e){}}
  $('eScore').textContent=score;$('eLevel').textContent=level;$('eKabum').textContent=kabums;
  $('endBest').textContent=nb?'Novo recorde!':'Recorde: '+best+' pontos.';
  setTimeout(()=>{$('endDlg').hidden=false;},600);hud();
}
function start(){$('startDlg').hidden=true;$('endDlg').hidden=true;$('pauseDlg').hidden=true;$('pauseBtn').textContent='⏸ Pausa';reset();state='play';layout();say('Luki','Bora lá, só tenho ideias boas!');}
$('playBtn').onclick=start;$('againBtn').onclick=start;
function pauseGame(){if(state==='play'){state='pause';$('pauseDlg').hidden=false;$('pauseBtn').textContent='▶ Continuar';}else if(state==='pause'){state='play';$('pauseDlg').hidden=true;$('pauseBtn').textContent='⏸ Pausa';}}
$('pauseBtn').onclick=pauseGame;$('resumeBtn').onclick=pauseGame;$('restartBtn').onclick=start;
$('soundBtn').onclick=()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'🔊':'🔇';};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pauseGame();});
let last=performance.now();
function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;if(state==='play')update(dt);else clock+=dt;draw();requestAnimationFrame(loop);}
reset();layout();requestAnimationFrame(loop);
})();

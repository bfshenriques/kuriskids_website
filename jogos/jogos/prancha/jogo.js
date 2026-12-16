const SPRITES={"Luki":"imagens/luki.webp","Puki":"imagens/puki.webp","Fuzi":"imagens/fuzi.webp","Giri":"imagens/giri.webp","Leo":"imagens/leo.webp","Mauzi":"imagens/mauzi.webp"};
const words=[["TESOURO","Aventura"],["BARCO","Aventura"],["PIRATA","Aventura"],["MAPA","Aventura"],["NAVIO","Aventura"],["AVENTURA","Aventura"],["CORAGEM","Aventura"],["BUSSOLA","Aventura"],["VIAGEM","Aventura"],["EXPLORADOR","Aventura"],["DESCOBERTA","Aventura"],["MISSAO","Aventura"],["CAMINHO","Aventura"],["TRILHO","Aventura"],["JORNADA","Aventura"],["SEGREDO","Aventura"],["MISTERIO","Aventura"],["RESGATE","Aventura"],["PERIGO","Aventura"],["REFUGIO","Aventura"],["BANDEIRA","Aventura"],["CAPITAO","Aventura"],["MARINHEIRO","Aventura"],["TIMONEIRO","Aventura"],["VELA","Aventura"],["ANCORA","Aventura"],["CONVES","Aventura"],["LEME","Aventura"],["REMO","Aventura"],["PORTO","Aventura"],["FAROL","Aventura"],["NAUFRAGIO","Aventura"],["ABORDAGEM","Aventura"],["ILHOTA","Aventura"],["PANDA","Animais"],["GIRAFA","Animais"],["RAPOSA","Animais"],["CROCODILO","Animais"],["TEXUGO","Animais"],["GATO","Animais"],["CAO","Animais"],["COELHO","Animais"],["URSO","Animais"],["TIGRE","Animais"],["LEAO","Animais"],["ELEFANTE","Animais"],["MACACO","Animais"],["ZEBRA","Animais"],["HIPOPOTAMO","Animais"],["RINOCERONTE","Animais"],["LOBO","Animais"],["RAPTOR","Animais"],["AGUIA","Animais"],["CORUJA","Animais"],["PAPAGAIO","Animais"],["PINGUIM","Animais"],["GOLFINHO","Animais"],["TUBARAO","Animais"],["BALEIA","Animais"],["POLVO","Animais"],["CARANGUEJO","Animais"],["TARTARUGA","Animais"],["CAMELO","Animais"],["CAVALO","Animais"],["BURRO","Animais"],["OVELHA","Animais"],["CABRA","Animais"],["PORCO","Animais"],["FLORESTA","Natureza"],["MONTANHA","Natureza"],["CASCATA","Natureza"],["MAR","Natureza"],["ESTRELA","Natureza"],["LUA","Natureza"],["PEDRA","Natureza"],["ARVORE","Natureza"],["RIO","Natureza"],["LAGO","Natureza"],["OCEANO","Natureza"],["PRAIA","Natureza"],["AREIA","Natureza"],["ONDA","Natureza"],["VENTO","Natureza"],["CHUVA","Natureza"],["NUVEM","Natureza"],["SOL","Natureza"],["TROVAO","Natureza"],["RELAMPAGO","Natureza"],["NEVE","Natureza"],["GELO","Natureza"],["GRANIZO","Natureza"],["ARCOIRIS","Natureza"],["VALE","Natureza"],["COLINA","Natureza"],["PLANICIE","Natureza"],["DESERTO","Natureza"],["SELVA","Natureza"],["BOSQUE","Natureza"],["PRADO","Natureza"],["JARDIM","Natureza"],["FLOR","Natureza"],["FOLHA","Natureza"],["RAIZ","Natureza"],["CASTELO","Lugares"],["ILHA","Lugares"],["PONTE","Lugares"],["ALDEIA","Lugares"],["VILA","Lugares"],["CIDADE","Lugares"],["ESCOLA","Lugares"],["BIBLIOTECA","Lugares"],["MERCADO","Lugares"],["PRACA","Lugares"],["TORRE","Lugares"],["FORTE","Lugares"],["MURALHA","Lugares"],["PALACIO","Lugares"],["TEMPLO","Lugares"],["CABANA","Lugares"],["CASA","Lugares"],["QUINTA","Lugares"],["MOINHO","Lugares"],["OFICINA","Lugares"],["TAVERNA","Lugares"],["HOSPITAL","Lugares"],["ESTACAO","Lugares"],["AEROPORTO","Lugares"],["FARMACIA","Lugares"],["PADARIA","Lugares"],["LIVRARIA","Lugares"],["MUSEU","Lugares"],["TEATRO","Lugares"],["CIRCO","Lugares"],["MOCHILA","Objetos"],["ESPADA","Objetos"],["BARRIL","Objetos"],["CHAVE","Objetos"],["CADEADO","Objetos"],["CORDA","Objetos"],["LANTERNA","Objetos"],["TOCHA","Objetos"],["CAPACETE","Objetos"],["ESCUDO","Objetos"],["ARCO","Objetos"],["FLECHA","Objetos"],["BASTAO","Objetos"],["CINTO","Objetos"],["LENCO","Objetos"],["BOLSA","Objetos"],["BOTAS","Objetos"],["LUVAS","Objetos"],["CHAPEU","Objetos"],["COROA","Objetos"],["ANEL","Objetos"],["COLAR","Objetos"],["PULSEIRA","Objetos"],["RELOGIO","Objetos"],["ESPELHO","Objetos"],["PENTE","Objetos"],["ESCOVA","Objetos"],["TESOURA","Objetos"],["AGULHA","Objetos"],["LINHA","Objetos"],["LIVRO","Objetos"],["CADERNO","Objetos"],["LAPIS","Objetos"],["CANETA","Objetos"],["PINCEL","Objetos"],["BANANA","Comida"],["MEL","Comida"],["MACA","Comida"],["PERA","Comida"],["UVA","Comida"],["LARANJA","Comida"],["LIMAO","Comida"],["MORANGO","Comida"],["CEREJA","Comida"],["PESSEGO","Comida"],["MELANCIA","Comida"],["MELAO","Comida"],["ABACAXI","Comida"],["MANGA","Comida"],["COCO","Comida"],["KIWI","Comida"],["FIGO","Comida"],["AMEIXA","Comida"],["FRAMBOESA","Comida"],["AMORA","Comida"],["CENOURA","Comida"],["BATATA","Comida"],["TOMATE","Comida"],["ALFACE","Comida"],["CEBOLA","Comida"],["ALHO","Comida"],["ABOBORA","Comida"],["ERVILHA","Comida"],["FEIJAO","Comida"],["MILHO","Comida"],["BAU","Tesouros"],["PEROLA","Tesouros"],["OURO","Tesouros"],["PRATA","Tesouros"],["DIAMANTE","Tesouros"],["RUBI","Tesouros"],["ESMERALDA","Tesouros"],["SAFIRA","Tesouros"],["JOIA","Tesouros"],["MOEDA","Tesouros"],["MEDALHA","Tesouros"],["CRISTAL","Tesouros"],["RELIQUIA","Tesouros"],["AMULETO","Tesouros"],["TALISMA","Tesouros"],["ESTATUETA","Tesouros"],["PINGENTE","Tesouros"],["PEDRARIA","Tesouros"],["COFRE","Tesouros"],["FORTUNA","Tesouros"],["AMIGO","Amizade"],["AMIZADE","Amizade"],["EQUIPA","Amizade"],["UNIAO","Amizade"],["AJUDA","Amizade"],["PARTILHA","Amizade"],["CARINHO","Amizade"],["ABRACO","Amizade"],["SORRISO","Amizade"],["ALEGRIA","Amizade"],["CONFIANCA","Amizade"],["LEALDADE","Amizade"],["RESPEITO","Amizade"],["BONDADE","Amizade"],["PAZ","Amizade"],["FESTA","Amizade"],["DRAGAO","Fantasia"],["MAGIA","Fantasia"],["FEITICO","Fantasia"],["FADA","Fantasia"],["DUENDE","Fantasia"],["GIGANTE","Fantasia"],["BRUXA","Fantasia"],["MAGO","Fantasia"],["VARINHA","Fantasia"],["POCAO","Fantasia"],["UNICORNIO","Fantasia"],["FENIX","Fantasia"],["SEREIA","Fantasia"],["GNOMO","Fantasia"],["ENCANTO","Fantasia"],["PORTAL","Fantasia"]];
let wordDeck=[];const crewNames=['Luki','Puki','Fuzi','Giri','Leo'];let secret='',category='',guessed=new Set(),errors=0,winCount=0,finished=false,sound=true,ctx=null,round=0,animating=false,secondsLeft=60,deadline=0,timerHandle=null,timedOut=false;
const $=id=>document.getElementById(id);
function beep(f=440,d=.09){if(!sound)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.value=.06;o.connect(g);g.connect(ctx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+d);o.stop(ctx.currentTime+d)}catch(e){}}
// Envia o resultado da partida ao menu (perfil e recordes).
function relatar(won){window.KurisReport?.({type:'finish',won})}
function stopTimer(){if(timerHandle!==null){clearInterval(timerHandle);timerHandle=null}}
function updateTimer(){
 if(finished)return;
 secondsLeft=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 $('timer').textContent='⏱️ '+secondsLeft+'s';
 $('timer').classList.toggle('urgent',secondsLeft<=10);
 if(secondsLeft===0)timeIsUp();
}
function startTimer(){stopTimer();secondsLeft=60;deadline=Date.now()+60000;$('timer').textContent='⏱️ 60s';$('timer').classList.remove('urgent');timerHandle=setInterval(updateTimer,200)}
function timeIsUp(){
 if(finished)return;
 finished=true;timedOut=true;stopTimer();relatar(false);
 $('speech').textContent='Arrr! Acabou o tempo!';
 $('message').textContent='⌛ Tempo esgotado! Perdeste! A palavra era: '+secret+'.';
 $('scene').classList.add('plank-broken');
 const remaining=[...document.querySelectorAll('.crew')];
 remaining.forEach((im,i)=>{
   im.getAnimations().forEach(a=>a.cancel());
   const start=parseFloat(im.style.left)||40;
   const anim=im.animate([
     {left:start+'%',top:'44%',transform:'rotate(0deg)',opacity:1},
     {left:(start+(i-2)*3)+'%',top:'53%',transform:'rotate('+(i%2?18:-20)+'deg)',opacity:1,offset:.3},
     {left:(start+(i-2)*5)+'%',top:'82%',transform:'rotate('+(i%2?110:-95)+'deg)',opacity:0}
   ],{duration:950+i*110,easing:'ease-in',fill:'forwards'});
   anim.finished.then(()=>{im.remove();splashAtEnd()}).catch(()=>{});
 });
 beep(125,.4);update();
}
function renderCrew(){
 const area=$('crew');area.innerHTML='';
 crewNames.forEach((name,i)=>{
   const im=document.createElement('img');im.className='person crew';
   im.src=SPRITES[name];im.alt=name;im.dataset.name=name;
   im.style.left=(35+i*8.8)+'%';area.appendChild(im);
 });
}
function splashAtEnd(){
 $('splash').innerHTML='<div class="splashes">💦</div>';
 setTimeout(()=>$('splash').innerHTML='',950);
}
async function walkThePlank(){
 animating=true;
 const index=5-errors, name=crewNames[index];
 const el=[...document.querySelectorAll('.crew')].find(x=>x.dataset.name===name);
 if(el){
   // Move across the illustrated plank, leave its tip at x≈80%, then drop into clear water at right.
   const start=parseFloat(el.style.left);
   const end=81;
   const animation=el.animate([
     {left:start+'%',top:'44%',transform:'rotate(0deg)',opacity:1,offset:0},
     {left:(start+(end-start)*.38)+'%',top:'42.5%',transform:'rotate(-6deg)',opacity:1,offset:.23},
     {left:(start+(end-start)*.78)+'%',top:'44%',transform:'rotate(8deg)',opacity:1,offset:.47},
     {left:end+'%',top:'46%',transform:'rotate(24deg)',opacity:1,offset:.63},
     {left:'86%',top:'58%',transform:'rotate(75deg)',opacity:1,offset:.80},
     {left:'88%',top:'76%',transform:'rotate(115deg)',opacity:0,offset:1}
   ],{duration:1250,easing:'ease-in-out',fill:'forwards'});
   await animation.finished.catch(()=>{});
   el.remove();
 }
 if(timedOut){animating=false;return;}
 splashAtEnd();beep(155,.18);
 const remaining=[...document.querySelectorAll('.crew')];
 await Promise.all(remaining.map((im,i)=>{
   const target=(35+i*8.8)+'%';
   const start=parseFloat(im.style.left);
   const an=im.animate([{left:start+'%'},{left:target}],{duration:350,easing:'ease-out'});
   return an.finished.then(()=>{im.style.left=target}).catch(()=>{});
 }));
 animating=false;
}
function renderWord(){ $('word').innerHTML='';const revelar=finished&&(errors>=5||timedOut);for(const c of secret){const el=document.createElement('span');el.className='letter';if(guessed.has(c))el.textContent=c;else if(revelar){el.textContent=c;el.classList.add('revealed')}else el.textContent='';$('word').appendChild(el)} }
function renderKeys(){const area=$('keyboard');area.innerHTML='';for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){const b=document.createElement('button');b.className='key'+(guessed.has(c)&&secret.includes(c)?' good':'');b.textContent=c;b.disabled=guessed.has(c)||finished;b.onclick=()=>guess(c);area.appendChild(b)}}
function update(){ $('attempts').textContent='❤️ '+(5-errors)+' tentativas';$('wins').textContent='🏆 '+winCount+' palavras';$('hint').textContent='Tema: '+category;renderWord();renderKeys() }
function next(){stopTimer();animating=false;timedOut=false;$('scene').classList.remove('plank-broken');round++;
if(!wordDeck.length){
 wordDeck=words.map((_,i)=>i);
 for(let i=wordDeck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[wordDeck[i],wordDeck[j]]=[wordDeck[j],wordDeck[i]];}
}
const w=words[wordDeck.pop()];secret=w[0];category=w[1];guessed=new Set();errors=0;finished=false;$('message').textContent='Escolhe uma letra para salvar os amigos!';$('speech').textContent='Adivinhem a palavra, marujos!';$('splash').innerHTML='';renderCrew();update();startTimer()}
function guess(c){if(finished||animating||guessed.has(c))return;guessed.add(c);if(!secret.includes(c)){errors++;beep(185,.16);void walkThePlank();$('speech').textContent=['Avança, marujo!','Mais um passo!','Cuidado com a água!','Quase no fim da prancha!','Splash!'][errors-1];$('message').textContent=crewNames[5-errors]+' está a caminhar para a água! 💦'}else{beep(620,.07);$('message').textContent='Boa! Acertaste! ⭐'}
if([...secret].every(ch=>guessed.has(ch))){finished=true;stopTimer();winCount++;relatar(true);$('speech').textContent='Ganharam, marujos!';$('message').textContent='🎉 Salvaste os amigos! Toca em Nova palavra.';beep(830,.22)}else if(errors===5){finished=true;stopTimer();relatar(false);$('message').textContent='💦 Perdeste! A palavra era: '+secret+'. Tenta outra palavra.';$('speech').textContent='Arrr! Até à próxima!'}update()}
$('captain').src=SPRITES.Mauzi;$('new').onclick=next;$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'🔊 Som ligado':'🔇 Som desligado'};next();

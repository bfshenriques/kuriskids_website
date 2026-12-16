// Perfil do jogador, recordes e conquistas (guardados em os-kuris-profile-v1).

// Camada de persistência isolada: no Capacitor pode substituir-se apenas o adaptador.
const KurisStorage={async get(key){try{return localStorage.getItem(key)}catch(e){return null}},async set(key,value){try{localStorage.setItem(key,value);return true}catch(e){return false}}};
const PROFILE_KEY='os-kuris-profile-v1';
let profile={schema:1,name:'',visits:{},sessions:0,achievements:[],records:{}};
const ACHIEVEMENTS=[
 ['primeiro','🌱','Primeira aventura','Experimenta um minijogo.',p=>p.sessions>=1],
 ['explorador','🧭','Explorador dos Kuris','Experimenta três jogos diferentes.',p=>Object.keys(p.visits).length>=3],
 ['colecionador','🎮','Os dez desafios','Experimenta os dez minijogos.',p=>GAMES_META.filter(g=>p.visits[g.id]).length>=GAMES_META.length],
 ['dedicado','⭐','Aventureiro dedicado','Inicia dez partidas.',p=>p.sessions>=10],
 ['voador','🪂','Primeiro voo','Experimenta o Voo dos Kuris.',p=>!!p.visits.voo],
 ['pontaria','🍎','Hora da maçã','Experimenta a Pontaria da Puki.',p=>!!p.visits.pontaria],
 ['gunis','🎯','Apanha os Gunis!','Experimenta o Apanha os Gunis!',p=>!!p.visits.gunis],
 ['prancha','🏴‍☠️','Salvador dos amigos','Experimenta A Prancha do Mauzi.',p=>!!p.visits.prancha]
];
const RECORD_DEFS=[
 ['memoria','🃏 Memória','kuris-mem2','object'],
 ['copos','🥤 Copos do Mauzi','kuris-copos','object'],
 ['linha','🧩 Kuris em Linha','kuris-linha','number'],
 ['baliza','⚽ Baliza','kuris-baliza','results'],
 ['voo','🪂 Voo dos Kuris','kuris-voo','number'],
 ['pontaria','🍎 Pontaria da Puki','pontariaPukiRecord','number'],
 ['gunis','🎯 Apanha os Gunis!','kuris_gunis_best','number'],
 ['prancha','🏴‍☠️ A Prancha do Mauzi','kuris_prancha_best','number'],
 ['sudokuri','🧩 Sudokuri','kuris_sudokuri_best','number'],
 ['fuga-rio','🌊 Fuga no Rio','kuris-fuga-rio-recorde','number']
];
function bestNumericValues(o,depth=0){if(depth>3)return[];if(typeof o==='number'&&Number.isFinite(o))return[o];if(o&&typeof o==='object')return Object.entries(o).flatMap(([k,v])=>/time|tempo|date|data|sound|mode|level|dificuldade|last/i.test(k)?[]:bestNumericValues(v,depth+1));return[]}
function readRecord(def){try{const raw=localStorage.getItem(def[2]);if(!raw)return null;if(def[3]==='settings')return null;if(def[3]==='number'){const n=Number(raw);return Number.isFinite(n)&&n>0?n:null}const data=JSON.parse(raw);const nums=bestNumericValues(data);return nums.length?Math.max(...nums):null}catch(e){return null}}
function syncRecords(){/* Não importar recordes antigos ou valores de configuração dos jogos. */ updateAchievements()}
function updateAchievements(){for(const [id,,, ,test] of ACHIEVEMENTS){if(test(profile)&&!profile.achievements.includes(id))profile.achievements.push(id)}}
async function saveProfile(){await KurisStorage.set(PROFILE_KEY,JSON.stringify(profile))}
async function loadProfile(){try{const raw=await KurisStorage.get(PROFILE_KEY);if(raw){const v=JSON.parse(raw);if(v&&v.schema===1){profile={...profile,...v,visits:v.visits||{},records:v.records||{},achievements:Array.isArray(v.achievements)?v.achievements:[]}}}}catch(e){}if(profile.recordsVersion!==2){profile.records={};profile.recordsVersion=2;await saveProfile()}syncRecords();renderProfile()}
function formatRecord(id){const r=profile.records[id];if(!r)return '—';if(id==='baliza')return (r.wins||0)+' vitórias · '+(r.bestStreak||0)+' seguidas · '+(r.maxGoals||0)+' golos máx.';if(id==='memoria')return (r.wins||0)+' vitórias · '+(r.bestMoves??'—')+' jogadas mín.';if(id==='copos')return (r.bestStreak||0)+' acertos seguidos';if(id==='linha')return (r.bestScore||0)+' pontos';if(id==='voo')return (r.bestScore||0)+' potes';if(id==='pontaria')return (r.bestHits||0)+' acertos';if(id==='gunis')return (r.bestScore||0)+' pontos';if(id==='fuga-rio')return (r.bestScore||0)+' pontos · '+(r.games||0)+' viagens';if(id==='sudokuri')return (r.wins||0)+' resolvidos · '+(r.bestSeconds??'—')+' s melhor tempo';if(id==='prancha')return (r.words||0)+' palavras · '+(r.bestStreak||0)+' seguidas';return '—'}
function acceptGameResult(id,r){if(!GAMES_META.some(g=>g.id===id)||!r||typeof r!=='object')return;const v=profile.records[id]||{};const num=(x)=>Number.isFinite(x)&&x>=0?Math.floor(x):0;const max=(k,x)=>{v[k]=Math.max(num(v[k]),num(x))};if(id==='baliza'&&r.type==='finish'){v.matches=num(v.matches)+1;if(r.won){v.wins=num(v.wins)+1;v.streak=num(v.streak)+1;max('bestStreak',v.streak);const d=['facil','normal','dificil'].includes(r.difficulty)?r.difficulty:'normal';v.byDifficulty=v.byDifficulty||{};v.byDifficulty[d]=num(v.byDifficulty[d])+1}else v.streak=0;max('maxGoals',r.goals)}else if(id==='memoria'&&r.type==='finish'){v.matches=num(v.matches)+1;if(r.won){v.wins=num(v.wins)+1;v.bestMoves=v.bestMoves===undefined?num(r.moves):Math.min(v.bestMoves,num(r.moves))}}else if(id==='copos'&&r.type==='round'){v.rounds=num(v.rounds)+1;if(r.won)max('bestStreak',r.streak)}else if(id==='linha'&&r.type==='finish'){max('bestScore',r.score)}else if(id==='voo'&&r.type==='finish'){max('bestScore',r.score);max('bestDistance',r.distance)}else if(id==='pontaria'&&r.type==='shot'){max('bestHits',r.hits)}else if(id==='gunis'&&r.type==='finish'){max('bestScore',r.score)}else if(id==='fuga-rio'&&r.type==='finish'){v.games=num(v.games)+1;max('bestScore',r.score)}else if(id==='sudokuri'&&r.type==='finish'&&r.won){v.wins=num(v.wins)+1;v.bestSeconds=v.bestSeconds===undefined?num(r.seconds):Math.min(v.bestSeconds,num(r.seconds))}else if(id==='prancha'&&r.type==='finish'){if(r.won){v.words=num(v.words)+1;v.streak=num(v.streak)+1;max('bestStreak',v.streak)}else v.streak=0;}else return;profile.records[id]=v;saveProfile();renderProfile()}
function renderProfile(){document.getElementById('profileName').value=profile.name||'';document.getElementById('statGames').textContent=GAMES_META.filter(g=>profile.visits[g.id]).length+'/'+GAMES_META.length;document.getElementById('statAchievements').textContent=profile.achievements.filter(id=>ACHIEVEMENTS.some(a=>a[0]===id)).length+'/'+ACHIEVEMENTS.length;document.getElementById('statSessions').textContent=profile.sessions;document.getElementById('profileRecords').innerHTML=RECORD_DEFS.map(d=>'<div class="profile-record"><span class="record-label"><img class="record-logo" src="'+GAME_ART[d[0]]+'" alt=""><span class="record-title">'+GAMES_META.find(g=>g.id===d[0]).title+'</span></span><b>'+formatRecord(d[0])+'</b></div>').join('');document.getElementById('profileAchievements').innerHTML=ACHIEVEMENTS.map(([id,icon,title,desc])=>'<div class="achievement '+(profile.achievements.includes(id)?'':'locked')+'"><strong>'+icon+' '+title+'</strong><small>'+desc+'</small></div>').join('')}
document.getElementById('profileOpen').onclick=()=>{syncRecords();renderProfile();document.getElementById('profilePanel').classList.add('active');saveProfile()};
document.getElementById('profileClose').onclick=()=>{document.getElementById('profilePanel').classList.remove('active')};
document.getElementById('profileName').addEventListener('change',e=>{profile.name=e.target.value.trim().slice(0,22);saveProfile()});
loadProfile();


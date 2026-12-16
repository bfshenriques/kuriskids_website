// Galeria de personagens. Retratos em imagens/galeria/, gerados com 'npm run imagens' a partir dos originais CANON (guardados fora do repositório).
const KURIS_PERSONAGENS=[
 {nome:'Luki',grupo:'Os Kuris',imagem:'luki.webp',descricao:'Um texugo-do-mel corajoso e determinado, sempre pronto para uma nova aventura.'},
 {nome:'Fuzi',grupo:'Os Kuris',imagem:'fuzi.webp',descricao:'Um jacaré cheio de energia, com um espírito aventureiro e um grande sorriso.'},
 {nome:'Puki',grupo:'Os Kuris',imagem:'puki.webp',descricao:'Uma panda curiosa e entusiasta, que adora descobrir coisas novas.'},
 {nome:'Giri',grupo:'Os Kuris',imagem:'giri.webp',descricao:'Uma girafa muito simpática, dona da taverna onde os nossos heróis se encontram para se divertir.'},
 {nome:'Leo',grupo:'Os Kuris',imagem:'leo.webp',descricao:'O xerife da ilha: um leão corajoso e justo com todos.'},
 {nome:'Mauzi',grupo:'Gang Guni',imagem:'mauzi.webp',descricao:'Um panda-vermelho ninja, com capuz escuro, lenço vermelho e bastão de madeira.'},
 {nome:'Bulo',grupo:'Gang Guni',imagem:'bulo.webp',descricao:'Um dos capangas da Gang Guni, sempre envolvido nas suas trapalhadas.'},
 {nome:'Bufu',grupo:'Gang Guni',imagem:'bufu.webp',descricao:'O grandalhão da Gang Guni: imponente no tamanho e cómico nas confusões.'},
 {nome:'Bupi',grupo:'Gang Guni',imagem:'bupi.webp',descricao:'Um gato ninja laranja e roliço, que raramente passa despercebido.'},
 {nome:'Lola',grupo:'Gang Guni',imagem:'lola.webp',descricao:'Uma gata ninja cinzenta, ágil e sempre pronta para entrar em ação.'}
];
const galleryPanel=document.getElementById('galleryPanel');
const galleryList=document.getElementById('galleryList');
let lastGalleryFocus=null;
for(const grupo of ['Os Kuris','Gang Guni']){
 const title=document.createElement('h3');title.className='gallery-group';title.textContent=grupo;galleryList.appendChild(title);
 for(const p of KURIS_PERSONAGENS.filter(x=>x.grupo===grupo)){
  const card=document.createElement('article');card.className='gallery-person';
  const image=document.createElement('img');image.className='gallery-portrait';image.src='imagens/galeria/'+p.imagem;image.alt='Retrato oficial de '+p.nome;image.loading='lazy';
  image.addEventListener('error',()=>{image.hidden=true;card.classList.add('gallery-missing-image')});
  const info=document.createElement('div');const name=document.createElement('h4');name.textContent=p.nome;const desc=document.createElement('p');desc.textContent=p.descricao;info.append(name,desc);card.append(image,info);galleryList.appendChild(card);
 }
}
function closeGallery(){galleryPanel.classList.remove('active');galleryPanel.setAttribute('aria-hidden','true');document.body.style.overflow='';lastGalleryFocus?.focus()}
document.getElementById('galleryOpen').addEventListener('click',()=>{lastGalleryFocus=document.activeElement;galleryPanel.classList.add('active');galleryPanel.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';document.getElementById('galleryClose').focus()});
document.getElementById('galleryClose').addEventListener('click',closeGallery);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&galleryPanel.classList.contains('active')){e.preventDefault();closeGallery()}});

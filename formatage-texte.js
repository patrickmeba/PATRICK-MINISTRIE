/* Mise en forme du texte : gras, couleur, alignement (barre qui apparaît quand on touche ou sélectionne un texte) */
(()=>{
if(window.__pmFmt)return;window.__pmFmt=1;
const M=document.getElementById('m');if(!M)return;
const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const w=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const css=E('style');css.textContent=`
#fmt{position:fixed;left:50%;bottom:calc(78px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:61;display:none;flex-wrap:wrap;justify-content:center;gap:5px;background:var(--card);color:var(--tx);border:1px solid var(--ln);border-radius:16px;padding:6px;box-shadow:0 10px 30px rgba(0,0,0,.35);max-width:calc(100% - 16px)}
#fmt.on{display:flex}
#fmt button{all:unset;cursor:pointer;box-sizing:border-box;min-width:42px;height:42px;padding:0 10px;border-radius:11px;background:var(--hb);color:var(--tx);font:700 16px system-ui,sans-serif;text-align:center;line-height:42px;-webkit-user-select:none;user-select:none}
#fmt .sep{width:1px;background:var(--ln);margin:4px 2px}
#fmt .pal{flex-basis:100%;display:none;flex-wrap:wrap;justify-content:center;gap:8px;padding:4px 2px 2px}
#fmt .pal.on{display:flex}
#fmt .pal button{min-width:0;width:36px;height:36px;padding:0;border-radius:50%;border:2px solid var(--ln);line-height:1}
#fmt .pal label{display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;border:2px dashed var(--mu);font-size:16px;cursor:pointer;overflow:hidden;position:relative}
#fmt .pal input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
.b p .al{display:block}`;
document.head.append(css);
const bar=E('div');bar.id='fmt';document.body.append(bar);
let lastRange=null,lastP=null,pal=null;
const COLS=['#c0392b','#1d4ed8','#1f7a3d','#b45309','#7e22ce','#0f766e','#1a1a1a','#ffffff'];
const inP=n=>{n=n&&(n.nodeType===1?n:n.parentElement);const p=n&&n.closest&&n.closest('.pw p');return p&&M.contains(p)?p:null};
function show(on){bar.classList.toggle('on',!!on);if(!on&&pal)pal.classList.remove('on')}
function toast(t){let d=document.getElementById('pm-toast');
 if(!d){d=E('div');d.id='pm-toast';d.style.cssText='position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:3000;background:var(--ac);color:var(--bg);padding:10px 16px;border-radius:999px;font:700 13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3);max-width:90%;text-align:center';document.body.append(d)}
 d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(()=>d.style.display='none',2500)}
/* suivi de la sélection */
document.addEventListener('selectionchange',()=>{
 const s=getSelection();
 if(s.rangeCount&&!s.isCollapsed){
  const r=s.getRangeAt(0),p=inP(r.commonAncestorContainer);
  if(p){lastRange=r.cloneRange();lastP=p;show(true)}}
});
/* un simple toucher sur un paragraphe affiche aussi la barre (pour l'alignement) */
document.addEventListener('click',e=>{
 if(bar.contains(e.target))return;
 const p=inP(e.target);
 if(p&&!e.target.closest('button')){lastP=p;if(getSelection().isCollapsed)lastRange=null;show(true)}
 else if(!p)show(false);
},true);
/* enregistrement du paragraphe modifié */
function persist(p){
 const wr=p.closest('.pw'),card=p.closest('.s');if(!wr||!card)return;
 const k=card.dataset.k,j=wr.querySelector('.ed').dataset.j;
 const c=p.cloneNode(true);c.querySelectorAll('mark').forEach(m=>m.replaceWith(...m.childNodes));c.normalize();
 const x=sub(k).items[+j];if(!x)return;
 if(x.pk)U.p[x.pk]=c.innerHTML;else arr(k)[x.u].h=c.innerHTML;
 getSelection().removeAllRanges();lastRange=null;show(false);chg()}
const unwrap=el=>el.replaceWith(...el.childNodes);
function range(){
 if(!lastRange||!lastP||!lastP.contains(lastRange.startContainer)||!lastP.contains(lastRange.endContainer)){toast('Sélectionnez d’abord le texte');return null}
 const s=getSelection();s.removeAllRanges();s.addRange(lastRange);return lastRange}
function bold(){
 const r=range();if(!r)return;
 const anc=r.commonAncestorContainer,el=anc.nodeType===1?anc:anc.parentElement,b=el&&el.closest('b');
 if(b&&lastP.contains(b)&&b!==lastP){unwrap(b);return persist(lastP)}
 const f=r.extractContents();f.querySelectorAll&&f.querySelectorAll('b').forEach(unwrap);
 const n=E('b');n.append(f);r.insertNode(n);persist(lastP)}
function color(c){
 const r=range();if(!r)return;
 const f=r.extractContents();f.querySelectorAll&&f.querySelectorAll('span.col').forEach(unwrap);
 const n=E('span','col');n.style.color=c;n.append(f);r.insertNode(n);persist(lastP)}
function clear(){
 const r=range();if(!r)return;let n=0;
 lastP.querySelectorAll('b,span.col,span.hl').forEach(e=>{if(r.intersectsNode(e)){unwrap(e);n++}});
 if(n)persist(lastP);else toast('Rien à retirer')}
function align(v){
 const p=lastP;if(!p||!M.contains(p)){toast('Touchez d’abord un paragraphe');return}
 let wr=p.firstElementChild;
 const whole=wr&&wr.classList.contains('al')&&p.childNodes.length===1;
 if(v==='justify'){if(whole)unwrap(wr);return persist(p)}
 if(!whole){wr=E('span','al');wr.style.display='block';while(p.firstChild)wr.append(p.firstChild);p.append(wr)}
 wr.style.textAlign=v;persist(p)}
/* boutons */
function btn(t,title,f){
 const b=E('button',null,t);b.title=title;b.setAttribute('aria-label',title);
 ['mousedown','pointerdown','touchstart'].forEach(ev=>b.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
 b.addEventListener('click',e=>{e.preventDefault();f()});bar.append(b);return b}
btn('G','Gras',bold).style.fontWeight='900';
btn('🎨','Couleur du texte',()=>{pal.classList.toggle('on')});
bar.append(E('span','sep'));
btn('⇤','Aligner à gauche',()=>align('left'));
btn('≡','Centrer',()=>align('center'));
btn('⇥','Aligner à droite',()=>align('right'));
btn('☰','Justifier (par défaut)',()=>align('justify'));
bar.append(E('span','sep'));
btn('✕','Retirer gras et couleur',clear);
pal=E('div','pal');
const fav=g('pm_fav_color');
const mk=c=>{const b=E('button');b.style.background=c;b.title=c;b.setAttribute('aria-label','Couleur '+c);
 ['mousedown','pointerdown','touchstart'].forEach(ev=>b.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
 b.addEventListener('click',()=>{pal.classList.remove('on');color(c)});return b};
let favBtn=null;
function drawFav(){if(favBtn)favBtn.remove();const f=g('pm_fav_color');if(!f){favBtn=null;return}favBtn=mk(f);favBtn.textContent='★';favBtn.style.color='#fff';favBtn.style.textShadow='0 0 3px #000';pal.prepend(favBtn)}
COLS.forEach(c=>pal.append(mk(c)));
const lab=E('label',null,'＋');lab.title='Ma couleur préférée';
const inp=E('input');inp.type='color';inp.value=fav||'#c0392b';
inp.addEventListener('change',()=>{w('pm_fav_color',inp.value);drawFav();pal.classList.remove('on');color(inp.value)});
lab.append(inp);pal.append(lab);drawFav();
bar.append(pal);
})();

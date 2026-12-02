/* Retrouver le sujet, la recherche et la position de lecture où vous étiez */
(()=>{
if(window.__pmPos)return;window.__pmPos=1;
const M=document.getElementById('m'),q=document.getElementById('q');
if(!M||!q)return;
const K='pm_pos';
const load=()=>{try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}};
let restoring=true,tm=null;
function snap(){
 if(restoring)return;
 const sel=M.querySelector(':scope>.s.sel')||M.querySelector(':scope>.s.o');
 const pane=sel&&sel.querySelector(':scope>.b');
 const o={k:sel?sel.dataset.k:null,q:q.value,lt:M.scrollTop,pt:pane?pane.scrollTop:0,w:window.scrollY};
 try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
const later=()=>{clearTimeout(tm);tm=setTimeout(snap,300)};
document.addEventListener('scroll',later,true);
M.addEventListener('click',()=>setTimeout(snap,400),true);
q.addEventListener('input',later);
document.addEventListener('visibilitychange',()=>{if(document.hidden)snap()});
window.addEventListener('pagehide',snap);
function restore(n){
 const o=load();
 if(!o||!o.k){restoring=false;return}
 if(!M.querySelector(':scope>.s[data-k]')){if(n<40){setTimeout(()=>restore(n+1),250)}else restoring=false;return}
 const go=()=>{
  const c=M.querySelector(':scope>.s[data-k="'+o.k+'"]');
  if(!c){restoring=false;return}
  if(!c.classList.contains('sel')){const h=c.querySelector(':scope>.h');if(h)h.click()}
  setTimeout(()=>{
   const pane=c.querySelector(':scope>.b');
   if(pane)pane.scrollTop=o.pt||0;
   M.scrollTop=o.lt||0;window.scrollTo(0,o.w||0);
   restoring=false},300)};
 if(o.q&&q.value!==o.q){q.value=o.q;q.dispatchEvent(new Event('input',{bubbles:true}));setTimeout(go,450)}else go()}
restore(0);
})();

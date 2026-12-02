/* Sauvegarder / Restaurer toutes les notes (fichier) + taille + rappel */
(()=>{
if(window.__pmBk)return;window.__pmBk=1;
const st=document.getElementById('st');if(!st)return;
const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const w=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const EMPTY=()=>({th:[],tn:{},c:[],e:{},p:{},a:{},mv:{},tm:{},n:1});
const size=()=>new Blob([JSON.stringify(U)]).size;
const ko=n=>Math.round(n/1024);
function ago(){
 const t=+g('pm_last_backup')||0;if(!t)return 'Dernière sauvegarde : jamais';
 const d=Math.floor((Date.now()-t)/864e5);
 return 'Dernière sauvegarde : '+(d<1?'aujourd’hui':d===1?'hier':'il y a '+d+' jours')}
function toast(t){let d=document.getElementById('pm-toast');
 if(!d){d=E('div');d.id='pm-toast';d.style.cssText='position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:3000;background:var(--ac);color:var(--bg);padding:10px 16px;border-radius:999px;font:700 13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3);max-width:90%;text-align:center';document.body.append(d)}
 d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(()=>d.style.display='none',4000)}
function sauver(){
 const now=new Date(),p=n=>String(n).padStart(2,'0');
 const name='bloc-notes-'+now.getFullYear()+'-'+p(now.getMonth()+1)+'-'+p(now.getDate())+'.json';
 const data={app:'patrick-ministrie',version:1,date:now.toISOString(),data:U};
 const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
 const a=E('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
 w('pm_last_backup',String(Date.now()));refresh();
 toast('Sauvegarde téléchargée ✓ Gardez ce fichier en lieu sûr')}
const fi=E('input');fi.type='file';fi.accept='.json,application/json';fi.hidden=true;document.body.append(fi);
fi.onchange=async()=>{
 const f=fi.files[0];fi.value='';if(!f)return;
 try{
  const j=JSON.parse(await f.text());
  const d=j&&j.app==='patrick-ministrie'?j.data:null;
  if(!d||!Array.isArray(d.c)||typeof d.e!=='object'){alert('Ce fichier n’est pas une sauvegarde de PATRICK MINISTRIE.');return}
  const n=d.c.length;
  if(!confirm('Restaurer cette sauvegarde'+(j.date?' du '+new Date(j.date).toLocaleDateString('fr-FR'):'')+' ?\n\nLes notes actuelles de cet appareil seront remplacées (une copie de sécurité est gardée).'))return;
  w('notes_backup',JSON.stringify(U));
  U=Object.assign(EMPTY(),d);BN={};
  save();render();refresh();
  toast('Sauvegarde restaurée ✓ ('+n+' sujets ajoutés par vous)')
 }catch(e){alert('Fichier illisible : '+e.message)}};
let box=null,info=null,sz=null;
function refresh(){
 if(!box)return;
 info.textContent=ago();
 const b=size();sz.textContent='Taille des notes : '+ko(b)+' Ko sur 1000 Ko pour la synchronisation Gmail'+(b>800*1024?' ⚠ proche de la limite':'');
 sz.style.color=b>800*1024?'#c0392b':''}
function add(){
 if(st.querySelector('.pm-bk'))return;
 box=E('div','pm-bk');box.style.cssText='margin:12px 0;padding:12px;border:1px solid var(--ln);border-radius:12px';
 box.append(E('div',null,'Sauvegarde de sécurité'));box.firstChild.style.cssText='font:700 13px system-ui,sans-serif;color:var(--mu);text-transform:uppercase;margin-bottom:8px';
 info=E('p','hn');sz=E('p','hn');
 const r=E('div','ac'),b1=E('button',null,'💾 Sauvegarder mes notes'),b2=E('button',null,'♻ Restaurer une sauvegarde');
 b1.type=b2.type='button';b1.onclick=sauver;b2.onclick=()=>fi.click();
 r.append(b1,b2);box.append(info,sz,r);
 const h=st.querySelector('h3');if(h)h.after(box);else st.prepend(box);refresh()}
new MutationObserver(add).observe(st,{childList:true});
/* rappel discret (une fois par jour au maximum) */
setTimeout(()=>{
 const lk=document.getElementById('lock');if(lk&&!lk.classList.contains('off'))return;
 const day=new Date().toDateString();if(g('pm_bk_remind')===day)return;
 const t=+g('pm_last_backup')||0;
 if(JSON.stringify(U).length>3000&&(!t||Date.now()-t>30*864e5)){w('pm_bk_remind',day);toast('💾 Pensez à sauvegarder vos notes : ⚙ Paramètres → Sauvegarder')}
},8000);
})();

/* Bible Louis Segond 1910 — recherche par référence, insertion dans un sujet, usage hors ligne */
(()=>{
if(window.__pmBible)return;window.__pmBible=1;
const API='https://api.getbible.net/v2/ls1910/';
const N=['Genèse|gen|ge','Exode|ex|exo','Lévitique|lev|lv','Nombres|nb|nom','Deutéronome|deut|dt','Josué|jos','Juges|jg|jug','Ruth|ru','1 Samuel|1s|1sam','2 Samuel|2s|2sam','1 Rois|1r|1ro','2 Rois|2r|2ro','1 Chroniques|1ch|1chr','2 Chroniques|2ch|2chr','Esdras|esd','Néhémie|neh','Esther|est','Job','Psaumes|ps|psaume','Proverbes|pr|prov','Ecclésiaste|ec|eccl','Cantique des cantiques|ct|cant|cantique','Ésaïe|es|esaie|isaie|is','Jérémie|jer|jr','Lamentations|lam','Ézéchiel|ez|ezech','Daniel|dan|da','Osée|os|osee','Joël|joel|jl','Amos|am','Abdias|abd','Jonas|jon','Michée|mic','Nahum|na|nah','Habacuc|hab','Sophonie|sop','Aggée|ag|agg','Zacharie|za|zac','Malachie|mal','Matthieu|mt|mat|matt','Marc|mc|mar','Luc|lc|luc','Jean|jn|jea','Actes|ac|act','Romains|rm|rom|ro','1 Corinthiens|1co|1cor','2 Corinthiens|2co|2cor','Galates|ga|gal','Éphésiens|ep|eph','Philippiens|ph|phil','Colossiens|col','1 Thessaloniciens|1th|1thes','2 Thessaloniciens|2th|2thes','1 Timothée|1ti|1tim','2 Timothée|2ti|2tim','Tite|tit','Philémon|phm|philem','Hébreux|he|heb','Jacques|jc|jac','1 Pierre|1p|1pi','2 Pierre|2p|2pi','1 Jean|1jn|1j','2 Jean|2jn|2j','3 Jean|3jn|3j','Jude|jud','Apocalypse|ap|apoc'].map(s=>s.split('|'));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s.]/g,'');
const NAMES=N.map(a=>a[0]),ALIAS={};
N.forEach((a,i)=>a.forEach(x=>{ALIAS[norm(x)]=i+1}));
function book(t){const k=norm(t);if(ALIAS[k])return ALIAS[k];
 const m=[];N.forEach((a,i)=>{if(norm(a[0]).startsWith(k))m.push(i+1)});return m.length===1?m[0]:0}
function parse(s){
 const m=s.trim().match(/^(.+?)\s*(\d+)\s*(?:[:,.v]\s*(\d+)\s*(?:[-–]\s*(\d+))?)?$/i);
 if(!m)return null;const b=book(m[1]);if(!b)return null;
 const c=+m[2],v1=m[3]?+m[3]:0,v2=m[4]?+m[4]:v1;return{b,c,v1,v2}}
/* --- stockage hors ligne (IndexedDB) --- */
let _db;const idb=()=>_db||(_db=new Promise((ok,ko)=>{const r=indexedDB.open('pm_bible',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}));
const get=async k=>{const d=await idb();return new Promise(ok=>{const r=d.transaction('k').objectStore('k').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(undefined)})};
const put=async(k,v)=>{const d=await idb();return new Promise(ok=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=()=>ok(true);t.onerror=()=>ok(false)})};
const vlist=v=>(Array.isArray(v)?v:Object.values(v||{})).map(x=>[+x.verse,String(x.text||'').trim()]).sort((a,b)=>a[0]-b[0]);
async function chapter(b,c){
 const bk=await get('b'+b);if(bk&&bk[c])return bk[c];
 const ck=await get(b+':'+c);if(ck)return ck;
 const r=await fetch(API+b+'/'+c+'.json');if(!r.ok)throw new Error('introuvable');
 const j=await r.json(),L=vlist(j.verses);if(!L.length)throw new Error('chapitre vide');
 put(b+':'+c,L);return L}
async function count(){let n=0;for(let b=1;b<=66;b++)if(await get('b'+b))n++;return n}
async function downloadAll(cb){
 for(let b=1;b<=66;b++){
  if(await get('b'+b)){cb(b);continue}
  let ok=false;
  for(let t=0;t<3&&!ok;t++){try{
   const r=await fetch(API+b+'.json');if(!r.ok)throw 0;const j=await r.json();
   const ch=Array.isArray(j.chapters)?j.chapters:Object.values(j.chapters||{}),o={};
   ch.forEach(x=>{const L=vlist(x.verses);if(L.length)o[x.chapter]=L});
   if(!Object.keys(o).length)throw 0;await put('b'+b,o);ok=true}catch(e){await new Promise(r=>setTimeout(r,800))}}
  if(!ok)throw new Error('Échec au livre '+b+' ('+NAMES[b-1]+'). Vérifiez la connexion puis recommencez : ce qui est déjà enregistré est conservé.');
  cb(b)}
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
/* --- interface --- */
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const css=E('style');css.textContent=`
#bb{position:fixed;inset:0;z-index:950;background:var(--bg);color:var(--tx);overflow-y:auto;font-family:var(--ff,Georgia,serif);-webkit-overflow-scrolling:touch}
#bb .w{max-width:720px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top,0px)) 14px 40px}
#bb h2{margin:0 0 10px;font:700 18px system-ui,sans-serif;color:var(--ac);text-transform:uppercase}
#bb .r{display:flex;gap:8px}
#bb input{flex:1;min-width:0;font:inherit;font-size:17px;padding:12px;border:1px solid var(--ln);border-radius:12px;background:var(--card);color:var(--tx)}
#bb button{border:1px solid var(--ln);background:var(--card);color:var(--tx);border-radius:12px;padding:12px 14px;font:700 14px system-ui,sans-serif;cursor:pointer;min-height:46px}
#bb button.p{background:var(--ac);color:var(--bg);border-color:var(--ac)}
#bb .ac{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
#bb .tx{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:12px 14px;margin:12px 0;font-size:var(--fs,17px);line-height:1.65;text-align:justify}
#bb .tx b{color:var(--ac);font:700 .7em system-ui,sans-serif;vertical-align:super;margin-right:3px}
#bb .tt{font:700 15px system-ui,sans-serif;color:var(--ac);margin-bottom:6px}
#bb .st{font:13px/1.5 system-ui,sans-serif;color:var(--mu);margin:8px 0}
#bb .no{color:#c0392b}
#bb progress{width:100%;height:14px}`;
document.head.append(css);
let ov,cur=null;
function open(){
 if(ov)ov.remove();
 ov=E('div');ov.id='bb';const w=E('div','w');
 w.append(E('h2',null,'📖 Bible · Louis Segond 1910'));
 const r=E('div','r'),inp=E('input');inp.placeholder='Ex. Jean 3:16-18  ou  Psaumes 23';inp.setAttribute('autocapitalize','off');
 const go=E('button','p','Chercher');go.type='button';r.append(inp,go);w.append(r);
 const msg=E('div','st'),res=E('div'),ac=E('div','ac');
 const ins=E('button','p','＋ Insérer dans le sujet affiché'),cp=E('button',null,'Copier'),cl=E('button',null,'Fermer');
 [ins,cp,cl].forEach(b=>b.type='button');ac.append(ins,cp,cl);ac.style.display='none';
 w.append(msg,ac,res);
 const dl=E('div','tx'),dst=E('div','st'),bar=E('progress');bar.max=66;bar.value=0;bar.style.display='none';
 const db=E('button',null,'⬇ Télécharger toute la Bible (usage hors ligne)');db.type='button';
 dl.append(E('div','tt','Utiliser sans internet'),dst,bar,db);w.append(dl);
 ov.append(w);document.body.append(ov);
 const refresh=async()=>{const n=await count();dst.textContent=n===66?'✓ Bible complète enregistrée sur cet appareil : fonctionne sans internet.':(n?n+' livres sur 66 enregistrés. ':'Pas encore enregistrée. ')+'Une connexion internet est nécessaire une seule fois.';db.style.display=n===66?'none':''};
 refresh();
 async function search(){
  const p=parse(inp.value);res.innerHTML='';ac.style.display='none';cur=null;
  if(!p){msg.className='st no';msg.textContent='Référence non reconnue. Exemple : Jean 3:16-18';return}
  msg.className='st';msg.textContent='Recherche…';
  try{
   const L=await chapter(p.b,p.c);
   const S=p.v1?L.filter(x=>x[0]>=p.v1&&x[0]<=p.v2):L;
   if(!S.length)throw new Error('Verset introuvable dans ce chapitre');
   const ref=NAMES[p.b-1]+' '+p.c+(p.v1?':'+p.v1+(p.v2>p.v1?'-'+p.v2:''):'');
   const box=E('div','tx');box.append(E('div','tt',ref+' (LSG)'));
   S.forEach(([n,t])=>{const s=E('span');s.append(E('b',null,n),document.createTextNode(t+' '));box.append(s)});
   res.append(box);msg.textContent='';ac.style.display='flex';
   cur={ref:ref+' (LSG)',S};
  }catch(e){msg.className='st no';msg.textContent='Impossible : '+e.message+'. Si vous êtes sans internet, téléchargez d’abord la Bible complète.'}}
 go.onclick=search;inp.onkeydown=e=>{if(e.key==='Enter')search()};
 cl.onclick=()=>{ov.remove();ov=null};
 cp.onclick=()=>{if(!cur)return;const t=cur.ref+'\n'+cur.S.map(x=>x[0]+' '+x[1]).join('\n');navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>{cp.textContent='Copié ✓'})};
 ins.onclick=()=>{
  if(!cur)return;
  const sel=document.querySelector('#m .s.sel')||document.querySelector('#m .s.o');
  if(!sel){alert('Ouvrez d’abord un sujet dans la liste, puis revenez ici.');return}
  const k=sel.dataset.k;
  arr(k).push({k:'bib',h:h2(cur.ref)});
  arr(k).push({k:'v',h:h2(cur.S.map(x=>x[0]+' '+x[1]).join('\n'))});
  OP.add(k);ov.remove();ov=null;chg();
 };
 db.onclick=async()=>{
  db.disabled=true;bar.style.display='';msg.textContent='';
  try{await downloadAll(b=>{bar.value=b;dst.textContent='Téléchargement… '+b+' / 66 ('+NAMES[b-1]+')'});}
  catch(e){msg.className='st no';msg.textContent=e.message}
  db.disabled=false;bar.style.display='none';refresh()};
 setTimeout(()=>inp.focus(),80);
}
/* bouton dans ⚙ Paramètres */
const st=document.getElementById('st');
if(st){
 const add=()=>{
  if(st.querySelector('.pm-bi'))return;
  const box=E('div','pm-bi ac'),b=E('button',null,'📖 Bible (Louis Segond 1910)');b.type='button';
  b.onclick=()=>{st.close();setTimeout(open,60)};box.append(b);
  const h=st.querySelector('h3');if(h)h.after(box);else st.prepend(box)};
 new MutationObserver(add).observe(st,{childList:true});
}
/* --- Remplissage automatique du verset dans l'éditeur --- */
let tmr;
async function autoFill(ta){
 const blk=ta.closest('.blk');
 if(!blk||!blk.classList.contains('t-bib')||!blk.querySelector('select'))return;
 const nx=blk.nextElementSibling;if(!nx||!nx.classList.contains('t-v'))return;
 const vt=nx.querySelector('textarea');if(!vt)return;
 const p=parse(ta.value);if(!p||!p.v1)return;
 const cur=vt.value.trim();if(cur&&!/^\d+\s/.test(cur))return;
 const was=ta.value;
 try{
  const L=await chapter(p.b,p.c);
  const S=L.filter(x=>x[0]>=p.v1&&x[0]<=p.v2);
  if(!S.length)throw 0;
  if(!document.contains(vt)||ta.value!==was)return;
  vt.value=S.map(x=>x[0]+' '+x[1]).join('\n');
  vt.dispatchEvent(new Event('input',{bubbles:true}));
 }catch(e){if(document.contains(vt)&&!vt.value.trim())vt.placeholder='Verset introuvable : vérifiez la référence (ex. Jean 3:16) ou la connexion internet'}
}
document.addEventListener('input',e=>{
 const ta=e.target;
 if(!ta||ta.tagName!=='TEXTAREA'||!ta.closest||!ta.closest('#ed .t-bib'))return;
 clearTimeout(tmr);tmr=setTimeout(()=>autoFill(ta),700);
});
window.pmBibleOpen=open;
})();

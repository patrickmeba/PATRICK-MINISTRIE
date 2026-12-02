/* Synchronisation automatique en temps réel via Gmail (Firebase) */
(()=>{
if(window.__pmLive)return;window.__pmLive=1;
if(!window.firebase||!firebase.apps||!firebase.apps.length)return;
const auth=firebase.auth(),fs=firebase.firestore();
const ref=u=>fs.collection('users').doc(u.uid).collection('notes').doc('main');
const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const w=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const EMPTY=()=>({th:[],tn:{},c:[],e:{},p:{},a:{},mv:{},tm:{},n:1});
let unsub=null,pending=null,timer=null,stEl=null,btn=null,last=null,ready=false;
function toast(t){let d=document.getElementById('pm-toast');
 if(!d){d=E('div');d.id='pm-toast';d.style.cssText='position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:3000;background:var(--ac);color:var(--bg);padding:10px 16px;border-radius:999px;font:700 13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3);max-width:90%;text-align:center';document.body.append(d)}
 d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(()=>d.style.display='none',3500)}
/* bandeau « Se connecter » tant que le compte Gmail n'est pas lié */
let bn=null;
function banner(show){
 if(!show){if(bn){bn.remove();bn=null}return}
 if(bn||sessionStorage.getItem('pm_bn_x'))return;
 bn=E('div');bn.style.cssText='position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:60;display:flex;gap:8px;align-items:center;background:var(--card);color:var(--tx);border:1px solid var(--ac);border-radius:14px;padding:8px 8px 8px 14px;font:13px system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.3);max-width:calc(100% - 20px)';
 const b=E('button',null,'Se connecter avec Gmail'),x=E('button',null,'✕');
 b.style.cssText='border:0;border-radius:10px;padding:10px 12px;background:var(--ac);color:var(--bg);font:700 13px system-ui,sans-serif;white-space:nowrap';
 x.style.cssText='border:0;background:transparent;color:var(--mu);font:700 16px system-ui,sans-serif;padding:6px 8px';
 b.onclick=()=>reprendre();x.onclick=()=>{sessionStorage.setItem('pm_bn_x','1');banner(false)};
 bn.append(E('span',null,'☁ Synchronisez vos appareils'),b,x);document.body.append(bn)}
function status(){
 const u=auth.currentUser;
 if(stEl)stEl.textContent=u?'● Synchronisation automatique active · '+u.email:'Non connecté : vos notes ne passent pas d’un appareil à l’autre.';
 if(btn)btn.textContent=u?'☁ Vérifier maintenant (Gmail)':'☁ Se connecter avec Gmail et reprendre mes notes';
 if(ready)banner(!u)}
function apply(d){
 U=Object.assign(EMPTY(),JSON.parse(d.v));
 w('notes',JSON.stringify(U));w('notes_t',String(d.t||Date.now()));
 BN={};render()}
const busy=()=>document.getElementById('ed')||document.querySelector('.pmed,dialog[open],#bb')||(document.activeElement&&/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName)&&document.activeElement.id!=='q');
function tryApply(){
 clearTimeout(timer);if(!pending)return;
 if(busy()){timer=setTimeout(tryApply,2500);return}
 const d=pending;pending=null;
 try{apply(d);toast('Notes mises à jour depuis votre autre appareil ✓')}catch(e){}}
/* un document reçu du serveur : le prendre s'il vient d'un autre appareil */
function incoming(d){
 if(!d||!d.v)return;
 const lt=+g('notes_t')||0;
 if(last===null){last=d.t;if(d.t>lt){pending=d;tryApply()}return}
 if(d.t===last)return;
 last=d.t;
 if(d.t!==lt){pending=d;tryApply()}}
function listen(u){
 if(unsub){unsub();unsub=null}last=null;
 unsub=ref(u).onSnapshot(s=>{
  if(!s.exists||s.metadata.hasPendingWrites||s.metadata.fromCache)return;
  incoming(s.data())},()=>{})}
async function verifier(){
 const u=auth.currentUser;if(!u||!navigator.onLine)return;
 try{const s=await ref(u).get({source:'server'});if(s.exists)incoming(s.data())}catch(e){}}
auth.onAuthStateChanged(u=>{
 ready=true;
 if(unsub){unsub();unsub=null}
 if(u){const ow=g('owner_uid');if(!ow||ow===u.uid){if(!ow)w('owner_uid',u.uid);listen(u)}}
 status()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)verifier()});
window.addEventListener('online',verifier);
window.addEventListener('focus',verifier);
/* connexion + reprise des notes */
async function reprendre(){
 try{
  let u=auth.currentUser;
  if(!u){
   const p=new firebase.auth.GoogleAuthProvider();
   try{u=(await auth.signInWithPopup(p)).user}
   catch(e){if(e.code==='auth/popup-blocked'){auth.signInWithRedirect(p);return}
    if(e.code==='auth/popup-closed-by-user'||e.code==='auth/cancelled-popup-request')return;throw e}}
  if(!g('owner_uid'))w('owner_uid',u.uid);
  if(g('owner_uid')!==u.uid){alert('Ce bloc-note est lié à un autre compte Google. Choisissez le premier compte.');return}
  toast('Recherche de vos notes…');
  const s=await ref(u).get({source:'server'});
  if(!s.exists||!s.data().v){alert('Aucune note trouvée sur ce compte Gmail.\nSur l’autre appareil : ouvrez le bloc-notes, connectez-vous avec Gmail, attendez quelques secondes, puis réessayez ici.');listen(u);return}
  const d=s.data();
  if(d.v!==JSON.stringify(U)&&JSON.stringify(U).length>120&&(+g('notes_t')||0)>=(d.t||0)){
   if(!confirm('Les notes de cet appareil sont plus récentes que celles de Gmail.\nOK = garder cet appareil et l’envoyer sur Gmail.\nAnnuler = remplacer par les notes de Gmail.')){
    w('notes_backup',JSON.stringify(U));apply(d);listen(u);status();toast('Notes de Gmail récupérées ✓');return}
   if(typeof save==='function')save();listen(u);status();toast('Notes envoyées sur Gmail ✓');return}
  if(JSON.stringify(U).length>120&&d.v!==JSON.stringify(U))w('notes_backup',JSON.stringify(U));
  apply(d);listen(u);status();
  toast('Vos notes sont récupérées ✓ Synchronisation automatique active');
 }catch(e){
  alert(e.code==='auth/network-request-failed'||e.code==='unavailable'?'Connexion internet nécessaire.':'Impossible : '+(e.code||e.message))}}
const st=document.getElementById('st');
if(st){
 const add=()=>{
  if(st.querySelector('.pm-live'))return;
  const box=E('div','pm-live ac');btn=E('button');btn.type='button';btn.onclick=()=>{auth.currentUser?(verifier(),toast('Vérification…')):reprendre()};
  stEl=E('p','hn');box.append(btn,stEl);
  const h=st.querySelector('h3');if(h)h.after(box);else st.prepend(box);status()};
 new MutationObserver(add).observe(st,{childList:true});
}
})();

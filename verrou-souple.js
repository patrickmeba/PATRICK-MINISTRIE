/* Le mot de passe n'est plus redemandé quand vous revenez sur l'application */
(()=>{
if(window.__pmLk)return;window.__pmLk=1;
const lk=document.getElementById('lock');if(!lk)return;
const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const w=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const delay=()=>{const v=g('pm_lock_delay');return v===null?0:(+v||0)};   /* minutes ; 0 = jamais */
const at=+g('pm_unlock_at')||0;
const valid=()=>!!g('pw_hash')&&at>0&&(delay()===0||Date.now()-at<delay()*60000);
const isOff=()=>lk.classList.contains('off');
/* mémorise le moment du déverrouillage ; efface si verrouillage manuel */
new MutationObserver(()=>w('pm_unlock_at',isOff()?String(Date.now()):'0')).observe(lk,{attributes:true,attributeFilter:['class']});
if(valid()&&!isOff()){lk.classList.add('off');document.body.style.overflow='';try{sessionStorage.setItem('pm_open','1')}catch(e){}}
/* retour sur l'appli après un moment */
let hid=0;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hid=Date.now();return}
 if(!isOff())return;
 const d=delay();
 if(d&&hid&&Date.now()-hid>d*60000){const b=document.getElementById('lockbtn');if(b)b.click()}
 else w('pm_unlock_at',String(Date.now()));
});
/* réglage dans ⚙ Paramètres */
const st=document.getElementById('st');
if(st){
 const add=()=>{
  if(st.querySelector('.pm-lk'))return;
  const box=document.createElement('div');box.className='pm-lk';box.style.cssText='margin:10px 0';
  const l=document.createElement('label');l.textContent='Demander le mot de passe';l.style.cssText='display:block;font:600 13px system-ui,sans-serif;color:var(--mu);margin:0 0 6px';
  const s=document.createElement('select');s.style.cssText='width:100%;font:16px system-ui,sans-serif;padding:11px;border:1px solid var(--ln);border-radius:10px;background:var(--bg);color:var(--tx)';
  [['0','Jamais (jusqu’à ce que j’appuie sur 🔒)'],['5','Après 5 minutes d’absence'],['60','Après 1 heure d’absence'],['1440','Après 24 heures d’absence']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o)});
  s.value=String(delay());if(s.value!==String(delay()))s.value='0';
  s.onchange=()=>w('pm_lock_delay',s.value);
  box.append(l,s);
  const h=st.querySelector('h3');if(h)h.after(box);else st.prepend(box)};
 new MutationObserver(add).observe(st,{childList:true});
}
})();

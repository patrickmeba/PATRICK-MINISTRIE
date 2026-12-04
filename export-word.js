/* Export Word (.docx) : chaque sujet avec son développement, mise en forme conservée */
(()=>{
if(window.__pmWord)return;window.__pmWord=1;
/*PURE-START*/
const MIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const enc=new TextEncoder();
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zip(files){
 const parts=[],cen=[];let off=0;
 const d=new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
 files.forEach(f=>{
  const nb=enc.encode(f.name),db=enc.encode(f.data),crc=crc32(db);
  const lh=new DataView(new ArrayBuffer(30));
  lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,tm,true);lh.setUint16(12,dt,true);lh.setUint32(14,crc,true);lh.setUint32(18,db.length,true);lh.setUint32(22,db.length,true);lh.setUint16(26,nb.length,true);lh.setUint16(28,0,true);
  parts.push(new Uint8Array(lh.buffer),nb,db);
  const ch=new DataView(new ArrayBuffer(46));
  ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,tm,true);ch.setUint16(14,dt,true);ch.setUint32(16,crc,true);ch.setUint32(20,db.length,true);ch.setUint32(24,db.length,true);ch.setUint16(28,nb.length,true);ch.setUint32(42,off,true);
  cen.push(new Uint8Array(ch.buffer),nb);
  off+=30+nb.length+db.length});
 const cs=cen.reduce((a,b)=>a+b.length,0);
 const e=new DataView(new ArrayBuffer(22));
 e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:MIME})}
const esc=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
function run(t,f){f=f||{};
 let p='';
 if(f.b)p+='<w:b/>';if(f.i)p+='<w:i/>';
 if(f.color)p+='<w:color w:val="'+f.color+'"/>';
 if(f.sz)p+='<w:sz w:val="'+f.sz+'"/><w:szCs w:val="'+f.sz+'"/>';
 if(f.u)p+='<w:u w:val="single"/>';
 if(f.fill)p+='<w:shd w:val="clear" w:color="auto" w:fill="'+f.fill+'"/>';
 if(f.sup)p+='<w:vertAlign w:val="superscript"/>';else if(f.sub)p+='<w:vertAlign w:val="subscript"/>';
 return '<w:r>'+(p?'<w:rPr>'+p+'</w:rPr>':'')+'<w:t xml:space="preserve">'+esc(t)+'</w:t></w:r>'}
function para(runs,o){o=o||{};
 let p='';
 if(o.style)p+='<w:pStyle w:val="'+o.style+'"/>';
 if(o.keepNext)p+='<w:keepNext/>';
 if(o.pb)p+='<w:pageBreakBefore/>';
 if(o.bar)p+='<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="'+o.bar+'"/></w:pBdr>';
 if(o.before!=null||o.after!=null)p+='<w:spacing'+(o.before!=null?' w:before="'+o.before+'"':'')+(o.after!=null?' w:after="'+o.after+'"':'')+'/>';
 if(o.ind)p+='<w:ind w:left="'+o.ind+'"/>';
 if(o.jc)p+='<w:jc w:val="'+o.jc+'"/>';
 return '<w:p>'+(p?'<w:pPr>'+p+'</w:pPr>':'')+runs+'</w:p>'}
const STYLES='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles '+NS+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia" w:eastAsia="Georgia"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'+
'<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="8A2B1D"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>'+
'<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="140"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1D4ED8"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style></w:styles>';
function pack(bodyXml){
 const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document '+NS+'><w:body>'+bodyXml+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
 return zip([
  {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'},
  {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
  {name:'word/_rels/document.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
  {name:'word/styles.xml',data:STYLES},
  {name:'word/document.xml',data:doc}])}
/*PURE-END*/
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const M=document.getElementById('m'),st=document.getElementById('st');
function toast(t){let d=document.getElementById('pm-toast');
 if(!d){d=E('div');d.id='pm-toast';d.style.cssText='position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:3000;background:var(--ac);color:var(--bg);padding:10px 16px;border-radius:999px;font:700 13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3);max-width:90%;text-align:center';document.body.append(d)}
 d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(()=>d.style.display='none',4000)}
const hex=c=>{if(!c)return '';let m=c.match(/^#([0-9a-f]{6})$/i);if(m)return m[1].toUpperCase();
 m=c.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/);if(!m)return '';
 return [m[1],m[2],m[3]].map(n=>(+n).toString(16).padStart(2,'0')).join('').toUpperCase()};
function walk(n,f,out){
 if(n.nodeType===3){const t=n.nodeValue.replace(/[\s\u00a0]+/g,' ');if(t)out.push(run(t,f));return}
 if(n.nodeType!==1)return;
 const tg=n.tagName;
 if(tg==='BR'){out.push('<w:r><w:br/></w:r>');return}
 const g=Object.assign({},f);
 if(tg==='B'||tg==='STRONG')g.b=1;
 if(tg==='I'||tg==='EM')g.i=1;
 if(tg==='U')g.u=1;
 if(tg==='SUP')g.sup=1;
 if(tg==='SUB')g.sub=1;
 const m=(n.className||'').toString().match(/\bhl([1-4])\b/);
 if(m)g.fill=['FFE27A','A8E6A1','A9D4FF','FFB3D1'][m[1]-1];
 if(n.style&&n.style.color){const c=hex(n.style.color);if(c)g.color=c}
 n.childNodes.forEach(c=>walk(c,g,out))}
const KIND={
 bib:{f:{b:1,color:'1D4ED8'},o:{jc:'left',keepNext:1,before:200,after:60}},
 ref:{f:{b:1,color:'8A2B1D',sz:22},o:{jc:'left',keepNext:1,before:240,after:60}},
 v:{f:{},o:{jc:'both',ind:360,bar:'9DB7F0'}},
 rev:{f:{i:1,color:'7A6F61',sz:20},o:{jc:'right',after:160}},
 p:{f:{},o:{jc:'both',after:120}}};
function item(k,h){
 const d=document.createElement('div');d.innerHTML=h;
 const K=KIND[k]||KIND.p,o=Object.assign({},K.o);
 let root=d;
 const kids=[...d.childNodes].filter(n=>!(n.nodeType===3&&!n.nodeValue.trim()));
 if(kids.length===1&&kids[0].nodeType===1&&kids[0].classList.contains('al')){
  const a=kids[0].style.textAlign;if(['left','center','right'].includes(a))o.jc=a;else if(a==='justify')o.jc='both';root=kids[0]}
 const out=[];walk(root,K.f,out);
 if(!out.length||!d.textContent.trim())return '';
 return para(out.join(''),o)}
const plain=s=>String(s).replace(/<[^>]+>/g,'');
function body(keys,pb){
 const tm=U.tm||{},themed=keys.some(k=>tm[k]);
 const order=keys.slice();
 if(themed&&keys.length>1)order.sort((a,b)=>{const ta=tm[a]||'\uffff',tb=tm[b]||'\uffff';return ta===tb?0:(ta==='\uffff'?1:tb==='\uffff'?-1:col.compare(ta,tb))});
 let x='',lastTh=null,first=true;
 if(keys.length>1)x+=para(run('PATRICK MINISTRIE',{b:1,sz:44,color:'8A2B1D'}),{jc:'center',before:600,after:120})+para(run('Sujets et développements',{i:1,color:'7A6F61'}),{jc:'center',after:480});
 order.forEach(k=>{
  const s=sub(k),th=tm[k]||'Sans thème';let brk=pb&&!first;
  if(themed&&keys.length>1&&th!==lastTh){x+=para(run(th),{style:'Heading1',pb:brk&&1});lastTh=th;brk=false}
  x+=para(run(plain(s.t)),{style:themed&&keys.length>1?'Heading2':'Heading1',pb:brk&&1});first=false;
  s.items.forEach(i=>{x+=item(i.k,i.h)})});
 return x}
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'sujet';
function save(blob,name){const a=E('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
function exportKeys(keys,pb,name){
 try{save(pack(body(keys,pb)),name);toast('Fichier Word téléchargé ✓ ('+keys.length+' sujet'+(keys.length>1?'s':'')+')')}
 catch(e){alert('Export impossible : '+e.message)}}
const curKey=()=>{const c=M.querySelector(':scope>.s.sel');return c?c.dataset.k:null};
const day=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
async function menu(){
 const cur=curKey();
 const r=await dlg('Exporter en Word',[
  {n:'w',l:'Quoi exporter ?',type:'sel',o:[['one','Le sujet affiché'],['all','Tous les sujets (ordre alphabétique, par thème si vous en avez)']],v:cur?'one':'all'},
  {n:'pb',l:'Chaque sujet sur une nouvelle page ?',type:'sel',o:[['1','Oui'],['0','Non']],v:'1'}],
  [['ok','Exporter','pri'],['x','Annuler']]);
 if(r[0]!=='ok')return;
 if(r[1].w==='one'){if(!cur){alert('Ouvrez d’abord un sujet dans la liste.');return}exportKeys([cur],false,slug(sub(cur).t)+'.docx')}
 else exportKeys(allKeys(),r[1].pb==='1','PATRICK-MINISTRIE-'+day()+'.docx')}
/* bouton dans ⚙ Paramètres */
if(st){
 const add=()=>{
  if(st.querySelector('.pm-wd'))return;
  const box=E('div','pm-wd ac'),b=E('button',null,'📄 Exporter en Word (.docx)');b.type='button';
  b.onclick=()=>{st.close();setTimeout(menu,60)};box.append(b);
  const h=st.querySelector('h3');if(h)h.after(box);else st.prepend(box)};
 new MutationObserver(add).observe(st,{childList:true});
}
/* bouton « Word » à côté du titre du sujet affiché */
if(M)new MutationObserver(()=>{
 M.querySelectorAll('.dh').forEach(d=>{
  if(d.querySelector('.pm-wbtn'))return;
  const k=d.closest('.s').dataset.k,b=E('button','bigbtn pm-wbtn','📄 Word');b.type='button';
  b.onclick=()=>exportKeys([k],false,slug(sub(k).t)+'.docx');d.append(b)})
}).observe(M,{childList:true,subtree:true});
})();

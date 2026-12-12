/* ============ PT Para Todos: enlace del módulo con la portada, el alumno y la nube ============ */
const PT=(()=>{
  const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
  const db0=LS('lecto_db')||{users:[],prog:{}};
  const uid=localStorage.getItem('pt_cur');
  const user=(db0.users||[]).find(u=>u.id===uid)||null;
  if(!user){location.replace('../');}
  const NUBE=LS('lecto_nube')||{};
  const on=()=>!!(NUBE.url&&NUBE.clase&&NUBE.pin);
  function mergeUnit(a,b){const o=Object.assign({},a);
    for(const k in b){const v=b[k];
      if(typeof v==='number'){if(a[k]==null||v>a[k])o[k]=v}
      else if(k==='rev'&&v){const r=a.rev||{m:0},nw=(v.t||0)>(r.t||0);o.rev={m:Math.max(r.m||0,v.m||0),t:Math.max(r.t||0,v.t||0),d:nw?v.d:r.d,last:nw?v.last:r.last}}
      else if(v&&typeof v==='object')o[k]=mergeUnit(a[k]||{},v)}
    return o}
  let T=null,busy=false,again=false,MOD=null,onMerge=null;
  const write=db=>{try{localStorage.setItem('lecto_db',JSON.stringify(db))}catch(e){}};
  async function sync(){
    if(!on()||!user)return;if(busy){again=true;return}busy=true;
    try{const db=LS('lecto_db')||{users:[],prog:{}};
      const r=await fetch(NUBE.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},
        body:JSON.stringify({accion:'sync',clase:NUBE.clase,pin:NUBE.pin,users:(db.users||[]).filter(u=>!u.guest&&u.id!=='invitado').map(u=>({id:u.id,name:u.name,pj:u.pj||'',m:u.m||0})),prog:Object.fromEntries(Object.entries(db.prog||{}).filter(([k])=>k!=='invitado')),borrar:[]})});
      const j=await r.json();
      if(j&&j.ok){badge('ok');const cur=LS('lecto_db')||db;cur.prog=cur.prog||{};
        for(const id in (j.prog||{})){if((cur.users||[]).some(u=>u.id===id))cur.prog[id]=mergeUnit(cur.prog[id]||{},j.prog[id])}
        write(cur);
        if(MOD&&onMerge){const p=(cur.prog[uid]||{})['@'+MOD];if(p)onMerge(p)}}
    }catch(e){badge('err');clearTimeout(T);T=setTimeout(sync,60000)}
    finally{busy=false;if(again){again=false;clearTimeout(T);T=setTimeout(sync,2000)}}}
  /* distintivo: quién juega y dónde se guarda su progreso */
  let BD=null;
  function badge(st){try{if(!user)return;if(user.guest||user.id==='invitado'){if(!BD){BD=document.createElement('div');BD.id='ptBadge';BD.style.cssText='position:fixed;left:10px;bottom:10px;z-index:50;background:rgba(255,255,255,.92);border:2px solid #dfe6ee;border-radius:999px;padding:4px 12px;font:700 13px/1.3 Nunito,system-ui,sans-serif;color:#1f3550';document.body.appendChild(BD)}BD.textContent='👀 Invitado · no se guarda';return}if(!BD){BD=document.createElement('div');BD.id='ptBadge';
      BD.style.cssText='position:fixed;left:10px;bottom:10px;z-index:50;background:rgba(255,255,255,.92);border:2px solid #dfe6ee;border-radius:999px;padding:4px 12px;font:700 13px/1.3 Nunito,system-ui,sans-serif;color:#1f3550;box-shadow:0 2px 6px rgba(0,0,0,.08);max-width:70vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      document.body.appendChild(BD)}
    const nm=String(user.name||'').replace(/[<>&]/g,'');
    const sm=innerWidth<600;if(sm){BD.style.fontSize='11px';BD.style.padding='2px 8px';BD.style.left='6px';BD.style.bottom='6px'}
    BD.textContent=sm?(!on()?'💾 '+nm:st==='err'?'⚠️ '+nm:'☁️ '+nm):!on()?`👤 ${nm} · 💾 solo en este navegador`:st==='err'?`👤 ${nm} · ⚠️ sin conexión, se guardará luego`:`👤 ${nm} · ☁️ guardado en la nube`;
    BD.title=!on()?'Este navegador no está conectado a la clase: abre una vez el enlace de la clase en este navegador para guardar en la nube.':'El progreso se guarda en la hoja de la clase.'}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>badge());else setTimeout(()=>badge(),0);
  window.addEventListener('online',()=>sync());
  return {uid,user,merge:mergeUnit,
    load(mod){MOD=mod;const db=LS('lecto_db')||db0;return JSON.parse(JSON.stringify(((db.prog||{})[uid]||{})['@'+mod]||{}))},
    save(mod,prog){if(!user)return;const db=LS('lecto_db')||db0;db.prog=db.prog||{};const pu=db.prog[uid]||(db.prog[uid]={});
      pu['@'+mod]=mergeUnit(pu['@'+mod]||{},prog);write(db);clearTimeout(T);T=setTimeout(sync,2000)},
    lv(mod,d){return localStorage.getItem('pt_lv_'+mod+'_'+uid)||d},
    setLv(mod,v){try{localStorage.setItem('pt_lv_'+mod+'_'+uid,String(v))}catch(e){}},
    onMerge(f){onMerge=f},sync};
})();

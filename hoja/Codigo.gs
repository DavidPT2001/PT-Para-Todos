/* PT Para Todos · programa de la hoja de progreso (privada)
   1) Pega TODO este código en Extensiones → Apps Script (sustituyendo lo que haya) y guarda.
   2) Ejecuta una vez la función «preparar».
   3) Implementar → Nueva implementación → Aplicación web (Ejecutar como: yo · Acceso: cualquier usuario).
   4) Cada docente entra en la app con «Iniciar sesión» (usuario y contraseña).
      El administrador (columna «Administrador» = sí) da de alta a los docentes desde el botón «Administrador».
      Las contraseñas se guardan cifradas.
   Los alumnos se guardan con un seudónimo (nunca su nombre real). */
/* ===== Núcleo de la sincronización (lo usa la hoja de Google) ===== */
function mergeUnit_(a,b){const o=Object.assign({},a);let ch=false;
  for(const k in b){const v=b[k];
    if(typeof v==='number'){if(a[k]==null||v>a[k]){o[k]=v;ch=true}}
    else if(k==='rev'&&v){const r=a.rev||{m:0},newer=(v.t||0)>(r.t||0);const n={m:Math.max(r.m||0,v.m||0),t:Math.max(r.t||0,v.t||0),d:newer?v.d:r.d,last:newer?v.last:r.last};if(n.m!==(r.m||0)||n.t!==(r.t||0))ch=true;o.rev=n}
    else if(v&&typeof v==='object'){const sub=mergeUnit_(a[k]||{},v);o[k]=sub.o;if(sub.ch)ch=true}
    else if((typeof v==='string'||typeof v==='boolean')&&a[k]==null){o[k]=v;ch=true}}
  return {o:o,ch:ch}}
const ALFA_='ACDEFHJKMNPRTUVWXY3479';
const esCodigo_=s=>new RegExp('^['+ALFA_+']{4}$').test(String(s||''));
/* alumnos: [{id,name,pj,m,prog,_row}] de la clase; borr: Set de ids borrados.
   Devuelve {alumnos, nuevos:[...], cambiados:[...], borrarAhora:[ids]} */
function syncCore_(alumnos,borr,req){
  const nuevos=[],cambiados=new Set(),borrarAhora=[];
  for(const id of (req.borrar||[])){if(!borr.has(id)){borr.add(id);borrarAhora.push(id)}}
  alumnos=alumnos.filter(a=>!borr.has(a.id));
  for(const u of (req.users||[])){
    if(!u||!u.id||borr.has(u.id))continue;
    if(!String(u.name||'').trim())continue;
    let a=alumnos.find(x=>x.id===u.id);
    if(!a){a={id:u.id,name:String(u.name||'').slice(0,40),pj:u.pj||'',m:u.m||0,prog:{}};alumnos.push(a);nuevos.push(a)}
    else if((u.m||0)>(a.m||0)){a.name=String(u.name||'').slice(0,40);a.pj=u.pj||a.pj;a.m=u.m;cambiados.add(a)}
    const src=(req.prog||{})[u.id]||{};
    for(const k in src){const r=mergeUnit_(a.prog[k]||{},src[k]);if(r.ch){a.prog[k]=r.o;if(nuevos.indexOf(a)<0)cambiados.add(a)}}
  }
  return {alumnos:alumnos,nuevos:nuevos,cambiados:Array.from(cambiados),borrarAhora:borrarAhora}}
function respuesta_(alumnos,borr){const prog={};alumnos.forEach(a=>prog[a.id]=a.prog);
  return {ok:true,users:alumnos.map(a=>({id:a.id,name:a.name,pj:a.pj,m:a.m})),prog:prog,borrados:Array.from(borr)}}

/* ===== Conexión con la hoja ===== */
const H_CLASES='Clases',H_ALUMNOS='Alumnos',H_BORRADOS='Borrados';
const APP_URL='https://davidpt2001.github.io/PT-Para-Todos/';
const MAX_FALLOS=5,BLOQUEO_SEG=900;
/* columnas de «Clases»: A Clase · B PIN · C Docente · D Enlace · E Usuario · F Clave (cifrada) · G Sal · H Administrador */
const C_USU=4,C_CLAVE=5,C_SAL=6,C_ADM=7;
function cabeceras_(h){const want=['Clase','PIN','Docente','Enlace de la clase','Usuario','Clave (cifrada)','Sal','Administrador'];
  const cur=h.getRange(1,1,1,8).getDisplayValues()[0];want.forEach((w,i)=>{if(!cur[i])h.getRange(1,i+1).setValue(w).setFontWeight('bold')})}
function cifra_(clave,sal){let d=sal+'|'+clave;for(let i=0;i<300;i++){d=Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,d+'|'+sal,Utilities.Charset.UTF_8))}return d}
const normUsu_=u=>String(u||'').trim().toLowerCase();
const usuOk_=u=>/^[a-z0-9._-]{3,30}$/.test(u);
function onOpen(){SpreadsheetApp.getUi().createMenu('Lectoescritura').addItem('Crear clase nueva','crearClase').addToUi()}
function preparar(){
  const ss=SpreadsheetApp.getActive();
  const mk=(n,cab)=>{let h=ss.getSheetByName(n);if(!h){h=ss.insertSheet(n);h.appendRow(cab);h.setFrozenRows(1);h.getRange(1,1,1,cab.length).setFontWeight('bold')}return h};
  const hc=mk(H_CLASES,['Clase','PIN','Docente']);hc.getRange('A:B').setNumberFormat('@');hc.getRange('E:H').setNumberFormat('@');cabeceras_(hc);
  mk(H_ALUMNOS,['Clase','Id','Seudónimo','Personaje','Progreso','Modificado','Actualizado']);
  mk(H_BORRADOS,['Clase','Id','Fecha']);
  const h1=ss.getSheets()[0];if(/^(Hoja|Sheet) ?1$/.test(h1.getName())&&h1.getLastRow()===0)ss.deleteSheet(h1);
}
function azar_(alfa,n){let s='';while(s.length<n){const b=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,Utilities.getUuid());
  for(const x of b){const v=(x+256)%256;if(v<Math.floor(256/alfa.length)*alfa.length&&s.length<n)s+=alfa[v%alfa.length]}}return s}
function nuevaClase_(h,docente,usu,clave){
  const usados=new Set(h.getDataRange().getDisplayValues().map(x=>x[0]));
  let cod;do{cod=azar_(ALFA_,4)+'-'+azar_(ALFA_,4)}while(usados.has(cod));
  const pin=azar_('0123456789',6).replace(/^0/,'7'),enlace=APP_URL+'#clase='+cod+'&pin='+pin;
  let sal='',hash='';if(usu){sal=azar_('abcdefghijkmnpqrstuvwxyz23456789',16);hash=cifra_(clave,sal)}
  h.appendRow([cod,pin,docente||'',enlace,usu||'',hash,sal,'']);return {cod,pin,enlace}}
function crearClase(){
  const ui=SpreadsheetApp.getUi(),r=ui.prompt('Crear clase nueva','Nombre del docente (solo para que tú lo reconozcas):',ui.ButtonSet.OK_CANCEL);
  if(r.getSelectedButton()!==ui.Button.OK)return;
  preparar();const h=SpreadsheetApp.getActive().getSheetByName(H_CLASES);
  const {cod,pin,enlace}=nuevaClase_(h,r.getResponseText(),'','');
  ui.alert('Clase creada','Código de clase: '+cod+'\nPIN: '+pin+'\n\nEnlace para el docente (lo abre una vez en cada dispositivo):\n'+enlace+'\n\nEstá también en la pestaña «Clases». Pásalo solo a ese docente, por un medio privado.',ui.ButtonSet.OK);
}
function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return out_({ok:true})}
function doPost(e){
  let req;try{req=JSON.parse(e.postData.contents)}catch(x){return out_({ok:false,error:'peticion'})}
  const ss=SpreadsheetApp.getActive(),hc=ss.getSheetByName(H_CLASES);
  if(!hc)return out_({ok:false,error:'sin_preparar'});
  const cache=CacheService.getScriptCache();
  /* --- entrar con usuario y contraseña: devuelve la clase y su PIN para este dispositivo --- */
  if(req.accion==='login'){
    const usu=normUsu_(req.usuario),kl='fallosu_'+usu.slice(0,40),fl=Number(cache.get(kl)||0);
    if(fl>=MAX_FALLOS)return out_({ok:false,error:'bloqueo'});
    const fila=hc.getDataRange().getDisplayValues().slice(1).find(r=>usu&&normUsu_(r[C_USU])===usu);
    if(!fila||!fila[C_SAL]||cifra_(String(req.clave||''),fila[C_SAL])!==fila[C_CLAVE]){cache.put(kl,String(fl+1),BLOQUEO_SEG);Utilities.sleep(1500);return out_({ok:false,error:'login'})}
    cache.remove(kl);return out_({ok:true,clase:String(fila[0]).trim().toUpperCase(),pin:String(fila[1]).trim(),usuario:usu,docente:fila[2]})}
  /* --- administrador: da de alta docentes, cambia contraseñas y ve las cuentas --- */
  if(String(req.accion||'').startsWith('admin')){
    const usu=normUsu_(req.usuario),kl='fallosa_'+usu.slice(0,40),fl=Number(cache.get(kl)||0);
    if(fl>=MAX_FALLOS)return out_({ok:false,error:'bloqueo'});
    const filas=hc.getDataRange().getDisplayValues(),me=filas.find((r,i)=>i>0&&usu&&normUsu_(r[C_USU])===usu);
    const okAdm=me&&/^(s[ií]|x|1|true|admin)$/i.test(String(me[C_ADM]||'').trim())&&me[C_SAL]&&cifra_(String(req.clave||''),me[C_SAL])===me[C_CLAVE];
    if(!okAdm){cache.put(kl,String(fl+1),BLOQUEO_SEG);Utilities.sleep(1500);return out_({ok:false,error:'admin'})}
    cache.remove(kl);
    const lista=()=>{const ha=ss.getSheetByName(H_ALUMNOS),cnt={};if(ha)ha.getDataRange().getDisplayValues().slice(1).forEach(r=>{const c=String(r[0]).toUpperCase();cnt[c]=(cnt[c]||0)+1});
      return hc.getDataRange().getDisplayValues().slice(1).filter(r=>r[0]).map(r=>({docente:r[2]||'',usuario:r[C_USU]||'',alumnos:cnt[String(r[0]).toUpperCase()]||0,admin:/^(s[ií]|x|1|true|admin)$/i.test(String(r[C_ADM]||'').trim())}))};
    if(req.accion==='adminEntrar'||req.accion==='adminLista')return out_({ok:true,cuentas:lista()});
    const nu=normUsu_(req.nuevoUsuario),clave=String(req.nuevaClave||'');
    if(!usuOk_(nu))return out_({ok:false,error:'usuario_mal'});
    if(clave.length<8)return out_({ok:false,error:'clave_corta'});
    const lock=LockService.getScriptLock();lock.waitLock(20000);
    try{cabeceras_(hc);const todas=hc.getDataRange().getDisplayValues(),ix=todas.findIndex((r,i)=>i>0&&normUsu_(r[C_USU])===nu);
      if(req.accion==='adminCrear'){if(ix>0)return out_({ok:false,error:'usuario_usado'});nuevaClase_(hc,String(req.docente||'').slice(0,60),nu,clave);return out_({ok:true,cuentas:lista()})}
      if(req.accion==='adminClave'){if(ix<0)return out_({ok:false,error:'no_existe'});const sal=azar_('abcdefghijkmnpqrstuvwxyz23456789',16);hc.getRange(ix+1,C_CLAVE+1,1,2).setValues([[cifra_(clave,sal),sal]]);return out_({ok:true,cuentas:lista()})}
      return out_({ok:false,error:'accion'})}
    finally{lock.releaseLock()}}
  const clase=String(req.clase||'').trim().toUpperCase(),pin=String(req.pin||'').trim();
  const kf='fallos_'+clase.slice(0,40);
  const fallos=Number(cache.get(kf)||0);
  if(fallos>=MAX_FALLOS)return out_({ok:false,error:'bloqueo'});
  const filas=hc.getDataRange().getDisplayValues(),ix=filas.findIndex((r,i)=>i>0&&String(r[0]).trim().toUpperCase()===clase),fila=ix>0?filas[ix]:null;
  if(!clase||!fila||String(fila[1]).trim()!==pin){cache.put(kf,String(fallos+1),BLOQUEO_SEG);Utilities.sleep(1500);return out_({ok:false,error:'clase'})}
  if(String(fila[1]).trim().length<6)return out_({ok:false,error:'pin_corto'});
  if(req.accion==='probar')return out_({ok:true,usuario:fila[C_USU]||'',docente:fila[2]||''});
  /* --- poner o cambiar el usuario y la contraseña de esta clase --- */
  if(req.accion==='credenciales'){
    const usu=normUsu_(req.usuario),clave=String(req.clave||'');
    if(!usuOk_(usu))return out_({ok:false,error:'usuario_mal'});
    if(clave.length<8)return out_({ok:false,error:'clave_corta'});
    const lock=LockService.getScriptLock();lock.waitLock(20000);
    try{cabeceras_(hc);const todas=hc.getDataRange().getDisplayValues();
      const otro=todas.findIndex((r,i)=>i>0&&normUsu_(r[C_USU])===usu);
      if(otro>0&&otro!==ix)return out_({ok:false,error:'usuario_usado'});
      const sal=azar_('abcdefghijkmnpqrstuvwxyz23456789',16);
      hc.getRange(ix+1,C_USU+1,1,3).setValues([[usu,cifra_(clave,sal),sal]]);return out_({ok:true,usuario:usu})}
    finally{lock.releaseLock()}}
  if(req.accion!=='sync')return out_({ok:false,error:'accion'});
  const lock=LockService.getScriptLock();lock.waitLock(25000);
  try{
    const ha=ss.getSheetByName(H_ALUMNOS),hb=ss.getSheetByName(H_BORRADOS);
    const va=ha.getDataRange().getValues(),vb=hb.getDataRange().getValues();
    const borr=new Set(vb.slice(1).filter(r=>String(r[0]).toUpperCase()===clase).map(r=>String(r[1])));
    let alumnos=[];
    va.forEach((r,i)=>{if(i&&String(r[0]).toUpperCase()===clase){let p={};try{p=JSON.parse(r[4]||'{}')}catch(x){}
      alumnos.push({id:String(r[1]),name:String(r[2]),pj:String(r[3]),prog:p,m:Number(r[5])||0,_row:i+1})}});
    const antes=alumnos.slice();
    const res=syncCore_(alumnos,borr,req),ahora=new Date();
    res.borrarAhora.forEach(id=>hb.appendRow([clase,id,ahora]));
    const fuera=antes.filter(a=>borr.has(a.id)).map(a=>a._row).sort((x,y)=>y-x);
    res.cambiados.filter(a=>!borr.has(a.id)).forEach(a=>ha.getRange(a._row,1,1,7).setValues([[clase,a.id,a.name,a.pj,JSON.stringify(a.prog),a.m||0,ahora]]));
    fuera.forEach(r=>ha.deleteRow(r));
    res.nuevos.forEach(a=>ha.appendRow([clase,a.id,a.name,a.pj,JSON.stringify(a.prog),a.m||0,ahora]));
    return out_(respuesta_(res.alumnos,borr));
  }finally{lock.releaseLock()}
}

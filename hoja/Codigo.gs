/* Lectoescritura · programa de la hoja de progreso (privada)
   1) Pega TODO este código en Extensiones → Apps Script (sustituyendo lo que haya) y guarda.
   2) Ejecuta una vez la función «preparar».
   3) Implementar → Nueva implementación → Aplicación web (Ejecutar como: yo · Acceso: cualquier usuario).
   4) Recarga la hoja y usa el menú «Lectoescritura → Crear clase nueva» para cada docente.
   En la hoja NO hay nombres: cada alumno es un código aleatorio de 4 caracteres. */
/* ===== Núcleo de la sincronización (lo usa la hoja de Google) ===== */
function mergeUnit_(a,b){const o=Object.assign({},a);let ch=false;
  for(const k in b){const v=b[k];
    if(typeof v==='number'){if(a[k]==null||v>a[k]){o[k]=v;ch=true}}
    else if(k==='rev'&&v){const r=a.rev||{m:0},newer=(v.t||0)>(r.t||0);const n={m:Math.max(r.m||0,v.m||0),t:Math.max(r.t||0,v.t||0),d:newer?v.d:r.d,last:newer?v.last:r.last};if(n.m!==(r.m||0)||n.t!==(r.t||0))ch=true;o.rev=n}
    else if(v&&typeof v==='object'){const sub=mergeUnit_(a[k]||{},v);o[k]=sub.o;if(sub.ch)ch=true}}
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
    if(!esCodigo_(u.name))continue;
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
const APP_URL='https://davidpt2001.github.io/lectoescritura/';
const MAX_FALLOS=5,BLOQUEO_SEG=900;
function onOpen(){SpreadsheetApp.getUi().createMenu('Lectoescritura').addItem('Crear clase nueva','crearClase').addToUi()}
function preparar(){
  const ss=SpreadsheetApp.getActive();
  const mk=(n,cab)=>{let h=ss.getSheetByName(n);if(!h){h=ss.insertSheet(n);h.appendRow(cab);h.setFrozenRows(1);h.getRange(1,1,1,cab.length).setFontWeight('bold')}return h};
  mk(H_CLASES,['Clase','PIN','Docente']).getRange('A:B').setNumberFormat('@');
  mk(H_ALUMNOS,['Clase','Id','Código','Personaje','Progreso','Modificado','Actualizado']);
  mk(H_BORRADOS,['Clase','Id','Fecha']);
  const h1=ss.getSheets()[0];if(/^(Hoja|Sheet) ?1$/.test(h1.getName())&&h1.getLastRow()===0)ss.deleteSheet(h1);
}
function azar_(alfa,n){let s='';while(s.length<n){const b=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,Utilities.getUuid());
  for(const x of b){const v=(x+256)%256;if(v<Math.floor(256/alfa.length)*alfa.length&&s.length<n)s+=alfa[v%alfa.length]}}return s}
function crearClase(){
  const ui=SpreadsheetApp.getUi(),r=ui.prompt('Crear clase nueva','Nombre del docente (solo para que tú lo reconozcas):',ui.ButtonSet.OK_CANCEL);
  if(r.getSelectedButton()!==ui.Button.OK)return;
  preparar();const h=SpreadsheetApp.getActive().getSheetByName(H_CLASES);
  const usados=new Set(h.getDataRange().getDisplayValues().map(x=>x[0]));
  let cod;do{cod=azar_('ACDEFHJKMNPRTUVWXY3479',4)+'-'+azar_('ACDEFHJKMNPRTUVWXY3479',4)}while(usados.has(cod));
  const pin=azar_('0123456789',6).replace(/^0/,'7');
  if(!h.getRange('D1').getValue())h.getRange('D1').setValue('Enlace de la clase').setFontWeight('bold');
  const enlace=APP_URL+'#clase='+cod+'&pin='+pin;
  h.appendRow([cod,pin,r.getResponseText(),enlace]);
  ui.alert('Clase creada','Código de clase: '+cod+'\nPIN: '+pin+'\n\nEnlace para el docente (lo abre una vez en cada dispositivo):\n'+enlace+'\n\nEstá también en la pestaña «Clases». Pásalo solo a ese docente, por un medio privado.',ui.ButtonSet.OK);
}
function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return out_({ok:true})}
function doPost(e){
  let req;try{req=JSON.parse(e.postData.contents)}catch(x){return out_({ok:false,error:'peticion'})}
  const clase=String(req.clase||'').trim().toUpperCase(),pin=String(req.pin||'').trim();
  const ss=SpreadsheetApp.getActive(),hc=ss.getSheetByName(H_CLASES);
  if(!hc)return out_({ok:false,error:'sin_preparar'});
  const cache=CacheService.getScriptCache(),kf='fallos_'+clase.slice(0,40);
  const fallos=Number(cache.get(kf)||0);
  if(fallos>=MAX_FALLOS)return out_({ok:false,error:'bloqueo'});
  const fila=hc.getDataRange().getDisplayValues().slice(1).find(r=>String(r[0]).trim().toUpperCase()===clase);
  if(!clase||!fila||String(fila[1]).trim()!==pin){cache.put(kf,String(fallos+1),BLOQUEO_SEG);Utilities.sleep(1500);return out_({ok:false,error:'clase'})}
  if(String(fila[1]).trim().length<6)return out_({ok:false,error:'pin_corto'});
  if(req.accion==='probar')return out_({ok:true});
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

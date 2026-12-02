/* Lectoescritura · programa de la hoja de progreso
   1) Pega TODO este código en Extensiones → Apps Script (sustituyendo lo que haya).
   2) Ejecuta una vez la función «preparar».
   3) Implementar → Nueva implementación → Aplicación web (Ejecutar como: yo · Acceso: cualquier usuario).
   Las clases y sus PIN se escriben en la pestaña «Clases». */
/* ===== Núcleo de la sincronización (lo usa la hoja de Google) ===== */
function mergeUnit_(a,b){const o=Object.assign({},a);let ch=false;
  for(const k in b){const v=b[k];
    if(typeof v==='number'){if(a[k]==null||v>a[k]){o[k]=v;ch=true}}
    else if(k==='rev'&&v){const r=a.rev||{m:0},newer=(v.t||0)>(r.t||0);const n={m:Math.max(r.m||0,v.m||0),t:Math.max(r.t||0,v.t||0),d:newer?v.d:r.d,last:newer?v.last:r.last};if(n.m!==(r.m||0)||n.t!==(r.t||0))ch=true;o.rev=n}
    else if(v&&typeof v==='object'){const sub=mergeUnit_(a[k]||{},v);o[k]=sub.o;if(sub.ch)ch=true}}
  return {o:o,ch:ch}}
const norm_=s=>String(s||'').trim().toLowerCase();
/* alumnos: [{id,name,pj,m,prog,_row}] de la clase; borr: Set de ids borrados.
   Devuelve {alumnos, nuevos:[...], cambiados:[...], borrarAhora:[ids]} */
function syncCore_(alumnos,borr,req){
  const nuevos=[],cambiados=new Set(),borrarAhora=[];
  for(const id of (req.borrar||[])){if(!borr.has(id)){borr.add(id);borrarAhora.push(id)}}
  alumnos=alumnos.filter(a=>!borr.has(a.id));
  for(const u of (req.users||[])){
    if(!u||!u.id||borr.has(u.id))continue;
    let a=alumnos.find(x=>x.id===u.id)||alumnos.find(x=>norm_(x.name)===norm_(u.name));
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
function preparar(){
  const ss=SpreadsheetApp.getActive();
  const mk=(n,cab)=>{let h=ss.getSheetByName(n);if(!h){h=ss.insertSheet(n);h.appendRow(cab);h.setFrozenRows(1);h.getRange(1,1,1,cab.length).setFontWeight('bold')}return h};
  const c=mk(H_CLASES,['Clase','PIN','Docente']);
  mk(H_ALUMNOS,['Clase','Id','Nombre','Personaje','Progreso','Modificado','Actualizado']);
  mk(H_BORRADOS,['Clase','Id','Fecha']);
  if(c.getLastRow()<2)c.appendRow(['PRUEBA',"'1234",'Ejemplo (puedes borrar esta fila)']);
  const h1=ss.getSheets()[0];if(h1.getName()==='Hoja 1'&&h1.getLastRow()===0)ss.deleteSheet(h1);
}
function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(){return out_({ok:true,app:'lectoescritura'})}
function doPost(e){
  let req;try{req=JSON.parse(e.postData.contents)}catch(x){return out_({ok:false,error:'peticion'})}
  const clase=String(req.clase||'').trim().toUpperCase(),pin=String(req.pin||'').trim();
  const ss=SpreadsheetApp.getActive(),hc=ss.getSheetByName(H_CLASES);
  if(!hc)return out_({ok:false,error:'sin_preparar'});
  const fila=hc.getDataRange().getDisplayValues().slice(1).find(r=>String(r[0]).trim().toUpperCase()===clase);
  if(!clase||!fila||String(fila[1]).trim()!==pin)return out_({ok:false,error:'clase'});
  if(req.accion==='probar')return out_({ok:true,docente:fila[2]||''});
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

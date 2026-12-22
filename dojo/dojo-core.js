/* =====================================================================
   DOJO · núcleo (PT Para Todos)
   Código puro: sin pantalla ni almacenamiento. Lo usan los juegos (a través
   de ptmod.js) y la portada. Todo el estado del alumno vive en un objeto
   «est» que se guarda en prog[alumno]['@dojo'] y se fusiona con la regla de
   siempre (gana el número mayor): por eso todos los contadores solo suben.
   ===================================================================== */
const DojoCore=(()=>{
  /* ---------- cinturones de kárate ----------
     xp: XP necesaria para llegar a cada cinturón. Calibrado para unas
     3 sesiones de PT por semana con ~80-100 XP por sesión:
     amarillo ≈ 1 semana · naranja ≈ 3 · verde ≈ 6 · azul ≈ 10 · marrón ≈ 13 · negro ≈ 18 semanas (un curso de enero a mayo). */
  const CINT=[
    {id:'blanco',  nm:'Blanco',  c:'#f4f1ea',t:'#3a3a3a',xp:0},
    {id:'amarillo',nm:'Amarillo',c:'#ffd43b',t:'#4a3b00',xp:240},
    {id:'naranja', nm:'Naranja', c:'#ff922b',t:'#4a2400',xp:720},
    {id:'verde',   nm:'Verde',   c:'#37b24d',t:'#fff',   xp:1500},
    {id:'azul',    nm:'Azul',    c:'#1c7ed6',t:'#fff',   xp:2300},
    {id:'marron',  nm:'Marrón',  c:'#8d5a3b',t:'#fff',   xp:3200},
    {id:'negro',   nm:'Negro',   c:'#1f1f1f',t:'#fff',   xp:4200}];
  const RAYAS=3;        // cada cinturón tiene 3 rayas (niveles) antes del siguiente
  const DAN=1500;       // con el negro, un grado (dan) cada 1500 XP

  /* nivel a partir de la XP total */
  function nivel(xp){xp=Math.max(0,xp|0);let i=0;while(i<CINT.length-1&&xp>=CINT[i+1].xp)i++;
    const c=CINT[i];
    if(i<CINT.length-1){const span=CINT[i+1].xp-c.xp,paso=span/RAYAS,raya=Math.min(RAYAS-1,Math.floor((xp-c.xp)/paso));
      const desde=Math.round(c.xp+paso*raya),hasta=Math.round(c.xp+paso*(raya+1));
      return {cint:c,ci:i,raya,dan:0,nivel:i*RAYAS+raya+1,desde,hasta,falta:hasta-xp,pct:(xp-desde)/(hasta-desde)}}
    const dan=Math.floor((xp-c.xp)/DAN)+1,desde=c.xp+(dan-1)*DAN,hasta=desde+DAN;
    return {cint:c,ci:i,raya:0,dan,nivel:i*RAYAS+dan,desde,hasta,falta:hasta-xp,pct:(xp-desde)/DAN}}

  /* ---------- límites ----------
     La XP de un mismo juego baja con cada repetición en el día. */
  const REPE=[1,.75,.5,.25,.1];           // 1.ª vez 100 %, 2.ª 75 %, … 5.ª 10 %, después 0
  let TOPE_DIA=200;                       // XP máxima por alumno y día
  const NOTA_MIN=.3,SEG_MIN=30;            // por debajo no hay premio (no se completó)

  /* ---------- utilidades del estado ---------- */
  const suma=o=>Object.values(o||{}).reduce((a,v)=>a+(+v||0),0);
  const hoy=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const nuevo=()=>({v:1,xp:{},fe:{},fc:{},dia:{},uni:{},log:{},mis:{},mp:{},mv:{}});
  const xpTotal=e=>suma(e.xp);
  const fichas=e=>suma(e.fe)-suma(e.fc);            // entregadas − canjeadas (fichas físicas)
  const vecesHoy=(e,act,t)=>suma(((e.dia||{})[hoy(t)]||{})[act]);
  const xpSemana=(e,t=Date.now())=>Object.values(e.log||{}).filter(r=>r.t>t-7*864e5&&r.t<=t).reduce((a,r)=>a+(r.xp||0),0);
  const xpHoy=(e,t)=>Object.values(e.log||{}).filter(r=>hoy(r.t)===hoy(t)&&!String(r.a).startsWith('mision:')).reduce((a,r)=>a+(r.xp||0),0);

  /* ---------- premio de una actividad ----------
     tabla: {actividad:{xp, nm}} (recompensas.js)
     arg:   {id único de la partida, nota 0..1, seg, item (para «primera vez»)}
     Devuelve el resultado y el estado nuevo (no modifica el original). */
  function premio(est,tabla,act,arg={},disp='d0',t=Date.now()){
    const e=JSON.parse(JSON.stringify(est||nuevo())),def=tabla[act];
    if(!def)return {ok:false,motivo:'actividad_desconocida',est:e};
    if(arg.id&&e.log[arg.id])return {ok:false,motivo:'repetida',est:e};
    const nota=arg.nota==null?1:Math.max(0,Math.min(1,arg.nota));
    if(nota<NOTA_MIN||(arg.seg!=null&&arg.seg<SEG_MIN))return {ok:false,motivo:'incompleta',est:e};
    const k=vecesHoy(e,act,t),f=REPE[k]||0;
    let xp=Math.round(def.xp*(.5+.5*nota)*f);
    // primera vez que completa este elemento: +50 % (una sola vez)
    const uk=arg.item?act+':'+arg.item:null,primera=uk&&!e.uni[uk];
    if(primera)xp=Math.round(xp+def.xp*.5);
    const libre=Math.max(0,TOPE_DIA-xpHoy(e,t));xp=Math.min(xp,libre);
    const antes=nivel(xpTotal(e));
    // registrar (contadores que solo suben)
    const d=hoy(t);e.dia[d]=e.dia[d]||{};e.dia[d][act]=e.dia[d][act]||{};e.dia[d][act][disp]=(e.dia[d][act][disp]||0)+1;
    e.xp[disp]=(e.xp[disp]||0)+xp;if(primera)e.uni[uk]=1;
    const id=arg.id||('ev_'+t.toString(36)+Math.random().toString(36).slice(2,6));
    e.log[id]={t,a:act,xp,n:Math.round(nota*100)};
    recortar(e,t);
    const desp=nivel(xpTotal(e));
    return {ok:true,xp,repeticion:k+1,factor:f,primera:!!primera,tope:xp===libre&&libre<TOPE_DIA,
      subeRaya:desp.nivel>antes.nivel,cinturonNuevo:desp.ci>antes.ci?desp.cint:null,nivel:desp,est:e}}

  /* el historial solo guarda los últimos 40 premios y los últimos 14 días de contadores */
  function recortar(e,t=Date.now(),max=40,dias=14){const ks=Object.keys(e.log).sort((a,b)=>e.log[a].t-e.log[b].t);
    ks.slice(0,Math.max(0,ks.length-max)).forEach(k=>delete e.log[k]);
    Object.keys(e.dia).sort().slice(0,-dias).forEach(k=>delete e.dia[k]);
    // misiones recurrentes: se olvidan los periodos de hace más de 3 semanas (las veces ya están contadas en «mv»)
    const lim=t-21*864e5;for(const k in (e.mp||{}))if(k.includes('@')){const r=e.mp[k];if(Math.max(r.val||0,r.hecha||0,r.ini||0)<lim)delete e.mp[k]}}

  /* ---------- fichas físicas ----------
     Calculadora: cuántas fichas dar hoy (0 a 3), a partir de lo hecho en el día. */
  function fichasSugeridas(est,t=Date.now()){const e=est||nuevo(),d=hoy(t);
    const hoyLog=Object.values(e.log||{}).filter(r=>hoy(r.t)===d);
    const xp=hoyLog.reduce((a,r)=>a+r.xp,0),acts=hoyLog.length,nota=acts?hoyLog.reduce((a,r)=>a+(r.n||0),0)/acts/100:0;
    const totAntes=xpTotal(e)-xp,subio=nivel(xpTotal(e)).nivel>nivel(totAntes).nivel;
    const motivos=[];
    if(acts>=2&&xp>=40)motivos.push('Ha trabajado la sesión ('+acts+' actividades, '+xp+' XP)');
    if(acts&&nota>=.7)motivos.push('Buenos resultados (acierto medio '+Math.round(nota*100)+' %)');
    if(subio)motivos.push('Ha subido de raya o de cinturón');
    return {fichas:Math.min(3,motivos.length),motivos,xp,acts,nota}}
  /* el docente apunta las fichas que da o las que se canjean (contadores que solo suben) */
  const entregar=(est,n,disp='d0')=>{const e=JSON.parse(JSON.stringify(est||nuevo()));e.fe[disp]=(e.fe[disp]||0)+Math.max(0,n|0);return e};
  const canjear=(est,n,disp='d0')=>{const e=JSON.parse(JSON.stringify(est||nuevo()));e.fc[disp]=(e.fc[disp]||0)+Math.max(0,Math.min(n|0,fichas(e)));return e};

  /* ---------- misiones del docente ----------
     El docente las crea (desde el banco o a mano) y las asigna. El alumno las ve, puede empezarlas
     y marcarlas como terminadas; la recompensa solo llega cuando el docente las VALIDA.
     mis: {id:{nm, d, ic, xp, f, tipo:'puntual'|'recurrente'|'progreso', rep:'una'|'dia'|'semana', max, meta, c, baja}}
     mp:  {clave:{ini, p, hecha, val}}  · clave = id, id@2026-S03 (semanal) o id@2026-01-12 (diaria).
     Todo son fechas o contadores que solo suben: la fusión de siempre funciona.
     La XP de misiones no cuenta para el tope diario de los juegos. Borrar = poner «baja». */
  const semana=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()+3-(d.getDay()+6)%7);const y=new Date(d.getFullYear(),0,4);
    return d.getFullYear()+'-S'+String(1+Math.round(((d-y)/864e5-3+(y.getDay()+6)%7)/7)).padStart(2,'0')};
  const claveMis=(m,id,t)=>m.tipo==='recurrente'?(m.rep==='semana'?id+'@'+semana(t):id+'@'+hoy(t)):id;
  const copia=e=>{const x=JSON.parse(JSON.stringify(e||nuevo()));x.mis=x.mis||{};x.mp=x.mp||{};x.mv=x.mv||{};return x};
  const validadas=(e,id)=>suma((e.mv||{})[id]);   // veces validada (contador por dispositivo, solo sube)
  const limpia=m=>{const tipo=['puntual','recurrente','progreso'].includes(m.tipo)?m.tipo:'puntual';
    return {nm:String(m.nm||'Misión').slice(0,80),d:String(m.d||'').slice(0,200),ic:m.ic||'🎯',
      xp:Math.max(0,Math.min(300,m.xp|0)),f:Math.max(0,Math.min(3,m.f|0)),tipo,
      rep:tipo==='recurrente'?(m.rep==='semana'?'semana':'dia'):'una',max:tipo==='recurrente'?Math.max(0,m.max|0):1,
      meta:tipo==='progreso'?Math.max(2,Math.min(100,m.meta|0||5)):0,ir:/^[a-z0-9\-\/#:]{0,60}$/.test(m.ir||'')?(m.ir||''):''}};
  const nuevoIdMision=(t=Date.now())=>'m'+t.toString(36)+Math.random().toString(36).slice(2,5);
  function asignar(est,m,t=Date.now(),id=m.id||nuevoIdMision(t)){const e=copia(est);e.mis[id]={...limpia(m),c:t,baja:0};return {id,est:e}}
  function retirar(est,id,t=Date.now()){const e=copia(est);if(e.mis[id])e.mis[id].baja=t;return e}
  function estado(e,id,t=Date.now()){const m=e.mis[id],k=claveMis(m,id,t),r=(e.mp||{})[k]||{},veces=validadas(e,id);
    const agotada=m.tipo==='recurrente'&&m.max>0&&veces>=m.max&&!r.val;
    const st=r.val?'validada':r.hecha?'completada':(r.ini||r.p)?'proceso':'pendiente';
    return {clave:k,estado:st,p:Math.min(r.p||0,m.meta||0),meta:m.meta,veces,agotada,cuando:r.val||r.hecha||null}}
  function misiones(est,t=Date.now()){const e=copia(est);
    return Object.entries(e.mis).filter(([,m])=>!m.baja).sort((a,b)=>a[1].c-b[1].c).map(([id,m])=>({id,...m,...estado(e,id,t)}))}
  const toca=(est,id,t,f)=>{const e=copia(est),m=e.mis[id];if(!m||m.baja)return {ok:false,motivo:'no_existe',est:e};
    const s=estado(e,id,t);if(s.agotada)return {ok:false,motivo:'agotada',est:e};
    const r=e.mp[s.clave]=e.mp[s.clave]||{};return f(e,m,r,s)};
  /* alumno: empezar, avanzar (misiones de progreso) y marcar como terminada */
  const empezar=(est,id,t=Date.now())=>toca(est,id,t,(e,m,r)=>{r.ini=r.ini||t;return {ok:true,est:e}});
  const avanzar=(est,id,n=1,t=Date.now())=>toca(est,id,t,(e,m,r)=>{if(m.tipo!=='progreso')return {ok:false,motivo:'no_progreso',est:e};
    if(r.val)return {ok:false,motivo:'ya_validada',est:e};r.ini=r.ini||t;r.p=Math.min(m.meta,(r.p||0)+Math.max(1,n|0));if(r.p>=m.meta)r.hecha=r.hecha||t;return {ok:true,p:r.p,est:e}});
  const terminar=(est,id,t=Date.now())=>toca(est,id,t,(e,m,r)=>{if(r.val)return {ok:false,motivo:'ya_validada',est:e};r.ini=r.ini||t;r.hecha=r.hecha||t;if(m.tipo==='progreso')r.p=m.meta;return {ok:true,est:e}});
  /* docente: validar → da la XP y apunta las fichas (una sola vez por periodo) */
  function validar(est,id,disp='d0',t=Date.now()){return toca(est,id,t,(e,m,r,s)=>{
    if(r.val)return {ok:false,motivo:'ya_validada',est:e};
    const antes=nivel(xpTotal(e));r.ini=r.ini||t;r.hecha=r.hecha||t;r.val=t;if(m.tipo==='progreso')r.p=m.meta;
    e.xp[disp]=(e.xp[disp]||0)+m.xp;if(m.f)e.fe[disp]=(e.fe[disp]||0)+m.f;
    e.mv[id]=e.mv[id]||{};e.mv[id][disp]=(e.mv[id][disp]||0)+1;
    e.log['mi_'+s.clave]={t,a:'mision:'+id,xp:m.xp,n:100};recortar(e,t);
    const desp=nivel(xpTotal(e));
    return {ok:true,xp:m.xp,fichas:m.f,subeRaya:desp.nivel>antes.nivel,cinturonNuevo:desp.ci>antes.ci?desp.cint:null,nivel:desp,est:e}})}
  const completarMision=validar;   // nombre anterior

  /* ajustes del docente (valores recomendados = los de arriba) */
  const RECOM={cint:CINT.map(c=>c.xp),repe:REPE.slice(),tope:TOPE_DIA};
  function configurar(c={}){if(c.cint)c.cint.forEach((x,i)=>{if(CINT[i]&&i)CINT[i].xp=Math.max(CINT[i-1].xp+30,x|0)});
    if(c.repe){REPE.length=0;c.repe.forEach(x=>REPE.push(Math.max(0,Math.min(1,+x||0))))}if(c.tope)TOPE_DIA=Math.max(20,c.tope|0)}
  const ajustes=()=>({cint:CINT.map(c=>c.xp),repe:REPE.slice(),tope:TOPE_DIA});
  /* Los ajustes del docente viajan dentro del estado de cada alumno (cfgv: {fecha: texto JSON}),
     para que la tablet del alumno los use. Gana el más reciente. */
  function guardarCfg(est,cfg,t=Date.now()){const e=JSON.parse(JSON.stringify(est||nuevo()));e.cfgv=e.cfgv||{};e.cfgv[t]=JSON.stringify(cfg);
    Object.keys(e.cfgv).sort((a,b)=>b-a).slice(3).forEach(k=>delete e.cfgv[k]);return e}
  function leerCfg(est){const v=(est&&est.cfgv)||{},k=Object.keys(v).sort((a,b)=>b-a)[0];if(!k)return null;try{return JSON.parse(v[k])}catch(e){return null}}
  /* aplica los ajustes guardados (o los recomendados) y devuelve la tabla de XP que hay que usar */
  function aplicarCfg(est,tabla){configurar(RECOM);const c=leerCfg(est),t=JSON.parse(JSON.stringify(tabla||{}));
    if(c){configurar(c);for(const a in (c.act||{}))if(t[a])t[a].xp=Math.max(0,c.act[a]|0)}return t}
  return {guardarCfg,leerCfg,aplicarCfg,configurar,ajustes,RECOM,xpSemana,asignar,retirar,misiones,estado,empezar,avanzar,terminar,validar,completarMision,nuevoIdMision,limpia,CINT,RAYAS,DAN,REPE,get TOPE_DIA(){return TOPE_DIA},nivel,premio,fichasSugeridas,entregar,canjear,nuevo,xpTotal,fichas,hoy,vecesHoy,xpHoy}
})();
if(typeof module!=='undefined')module.exports=DojoCore;

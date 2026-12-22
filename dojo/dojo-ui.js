/* DOJO · avisos para el alumno: «+15 XP» y la celebración al subir de raya o de cinturón */
const DojoUI=(()=>{
  const css=`.dj-t{position:fixed;left:50%;top:14px;transform:translate(-50%,-140%);z-index:9999;background:#1f1f1f;color:#fff;font:800 16px/1.2 Nunito,system-ui,sans-serif;border-radius:999px;padding:8px 18px;box-shadow:0 6px 18px rgba(0,0,0,.25);transition:transform .35s;display:flex;gap:8px;align-items:center;pointer-events:none}
  .dj-t.on{transform:translate(-50%,0)}.dj-t b{color:#ffd43b}
  .dj-o{position:fixed;inset:0;z-index:9999;background:rgba(20,10,0,.6);display:grid;place-items:center;padding:16px;animation:djf .2s}
  .dj-o>div{background:#fffaf0;color:#2b2118;border-radius:26px;padding:24px 26px;text-align:center;max-width:360px;width:100%;font:700 16px/1.4 Nunito,system-ui,sans-serif;animation:djp .45s cubic-bezier(.3,1.6,.5,1)}
  .dj-o h2{font:800 30px/1.05 "Baloo 2",Nunito,sans-serif;margin:6px 0}.dj-o svg{width:130px}
  .dj-o button{margin-top:12px;background:#c92a2a;color:#fff;border:0;border-radius:14px;min-height:46px;padding:0 26px;font:800 17px Nunito,sans-serif;cursor:pointer;box-shadow:0 4px 0 #9c1f1f}
  @keyframes djf{from{opacity:0}}@keyframes djp{from{transform:scale(.6)}}
  @media (prefers-reduced-motion:reduce){.dj-t,.dj-o,.dj-o>div{transition:none;animation:none}}`;
  let st=null;const ponCss=()=>{if(st)return;st=document.createElement('style');st.textContent=css;document.head.appendChild(st)};
  const fig=c=>`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="32" r="16" fill="#f1c27d"/><path d="M22 92c2-24 12-36 28-36s26 12 28 36z" fill="#fff" stroke="#d9d2c4" stroke-width="2"/><rect x="24" y="70" width="52" height="9" rx="3" fill="${c}" stroke="rgba(0,0,0,.25)"/><path d="M46 79l-6 14M54 79l6 14" stroke="${c}" stroke-width="6" stroke-linecap="round"/></svg>`;
  function toast(html){ponCss();const d=document.createElement('div');d.className='dj-t';d.setAttribute('role','status');d.innerHTML=html;document.body.appendChild(d);
    requestAnimationFrame(()=>d.classList.add('on'));setTimeout(()=>{d.classList.remove('on');setTimeout(()=>d.remove(),400)},2600)}
  function grande(titulo,texto,color){ponCss();const d=document.createElement('div');d.className='dj-o';
    d.innerHTML=`<div role="dialog" aria-modal="true">${fig(color)}<h2></h2><p></p><button type="button">¡Genial!</button></div>`;
    d.querySelector('h2').textContent=titulo;d.querySelector('p').textContent=texto;document.body.appendChild(d);
    const x=()=>d.remove();d.querySelector('button').onclick=x;d.onclick=e=>{if(e.target===d)x()};d.querySelector('button').focus();
    try{const u=new SpeechSynthesisUtterance(titulo);u.lang='es-ES';speechSynthesis.speak(u)}catch(e){}}
  /* r = resultado de DojoCore.premio o validar */
  function celebra(r){if(!r||!r.ok||!r.xp)return;
    toast(`🥋 <b>+${r.xp} XP</b>${r.primera?' · ¡primera vez!':''}`);
    const n=r.nivel;if(!n)return;
    if(r.cinturonNuevo)setTimeout(()=>grande('¡Cinturón '+r.cinturonNuevo.nm.toLowerCase()+'!','Has conseguido un cinturón nuevo en tu Dojo. ¡Sigue así!',r.cinturonNuevo.c),900);
    else if(r.subeRaya)setTimeout(()=>grande('¡Nueva raya!',n.dan?'Has subido de grado en tu cinturón negro.':'Raya '+(n.raya+1)+' de tu cinturón '+n.cint.nm.toLowerCase()+'.',n.cint.c),900)}
  return {celebra,toast,fig}
})();
if(typeof module!=='undefined')module.exports=DojoUI;

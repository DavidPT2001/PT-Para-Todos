/* PT Para Todos · voz: usa siempre la mejor voz española disponible.
   En Microsoft Edge prefiere las voces «Natural» (Elvira, Álvaro…), que suenan mucho más nítidas. */
(()=>{const ss=window.speechSynthesis;if(!ss||ss.__pt)return;ss.__pt=1;let best=null;
 const nat=x=>/natural|neural/i.test(x.name);
 const pick=()=>{try{const v=ss.getVoices().filter(x=>/^es/i.test(x.lang)),es=v.filter(x=>/^es[-_]ES/i.test(x.lang));
  best=es.find(nat)||v.find(nat)||es.find(x=>x.localService)||es[0]||v[0]||null}catch(e){}};
 pick();try{ss.addEventListener('voiceschanged',pick)}catch(e){}
 const orig=ss.speak.bind(ss);
 ss.speak=u=>{if(!best)pick();if(best&&(!u.lang||/^es/i.test(u.lang))){u.voice=best;u.lang=best.lang}return orig(u)};
})();

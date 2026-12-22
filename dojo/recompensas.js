/* DOJO · tabla central de recompensas: XP base de cada actividad (con nota perfecta y primera vez en el día).
   La XP real = base × (0,5 + 0,5 × nota) × factor de repetición del día. */
const DOJO_RECOMPENSAS={
  'lecto:ejercicio': {nm:'Lectoescritura · ejercicio',xp:15},
  'lecto:unidad':    {nm:'Lectoescritura · unidad completa',xp:60},
  'comp:lectura':    {nm:'Comprensión lectora · lectura',xp:30},
  'lr:hoja':         {nm:'Lectura rápida · hoja',xp:15},
  'gram:practica':   {nm:'Gramática · práctica',xp:15},
  'prob:sesion':     {nm:'Problemas · sesión',xp:30},
  'calc:ronda':      {nm:'Cálculo · ronda',xp:20},
  'duelo:partida':   {nm:'Duelo de operaciones · partida',xp:20},
  'super:compra':    {nm:'¡Vamos al súper! · compra',xp:40},
  'cocina:pedido':   {nm:'Cocina · pedido',xp:20},
  'sandwich:pedido': {nm:'Sándwich · pedido',xp:20},
  'c4:partida':      {nm:'Cuatro en raya · partida',xp:10},
  'rosco:partida':   {nm:'El rosco de las palabras · partida',xp:25}
};
if(typeof module!=='undefined')module.exports=DOJO_RECOMPENSAS;

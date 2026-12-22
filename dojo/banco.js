/* DOJO · banco de misiones por disciplinas.
   Para añadir una categoría o una misión basta con añadir una línea aquí.
   Cada misión: [icono, nombre, descripción, XP, fichas, tipo, frecuencia, meta]
     tipo: 'puntual' (una vez) · 'recurrente' (frecuencia 'dia' o 'semana') · 'progreso' (meta = pasos hasta completarla) */
const DOJO_BANCO=[
 {id:'lengua',nm:'Lengua y lectoescritura',ic:'📚',c:'#e8590c',m:[
  ['📖','Leer durante 10 minutos','Lectura en silencio o en voz baja de un libro o texto a su nivel.',20,0,'recurrente','dia'],
  ['🗣️','Leer un texto en voz alta','Lectura en voz alta cuidando la entonación y las pausas.',25,0,'recurrente','dia'],
  ['✍️','Escribir cinco frases completas','Cinco oraciones con mayúscula, punto y sentido completo.',30,1,'puntual'],
  ['🆕','Aprender cinco palabras nuevas','Conocer y usar el significado de cinco palabras de vocabulario.',30,0,'progreso',null,5],
  ['🔍','Completar una ficha de comprensión lectora','Leer un texto y responder a las preguntas de la ficha.',35,1,'puntual'],
  ['📝','Escribir una historia de cinco líneas','Una pequeña historia con principio, nudo y final.',40,1,'puntual'],
  ['🎧','Practicar un dictado','Dictado corto de palabras o frases trabajadas.',25,0,'recurrente','semana'],
  ['🔤','Completar una actividad de ortografía','Ejercicio de la norma ortográfica que se esté trabajando.',25,0,'puntual'],
  ['✂️','Separar palabras en sílabas','Separar en sílabas una lista de palabras.',20,0,'puntual'],
  ['👂','Practicar un sonido concreto','Ejercicios de discriminación y articulación de un fonema.',20,0,'recurrente','dia'],
  ['🧩','Ordenar palabras para formar oraciones','Construir oraciones con palabras desordenadas.',20,0,'puntual'],
  ['📄','Terminar una ficha de Lengua','Acabar la ficha de Lengua de la sesión.',25,0,'puntual']]},
 {id:'mates',nm:'Matemáticas',ic:'🔢',c:'#1c7ed6',m:[
  ['✖️','Aprender una tabla de multiplicar','Saberse la tabla salteada y sin ayuda.',60,2,'puntual'],
  ['⏱️','Repasar las tablas durante 10 minutos','Repaso de las tablas con juego, cartas o canción.',20,0,'recurrente','dia'],
  ['➕','Resolver diez sumas','Diez sumas del nivel que se esté trabajando.',20,0,'progreso',null,10],
  ['➖','Resolver diez restas','Diez restas del nivel que se esté trabajando.',20,0,'progreso',null,10],
  ['✳️','Resolver cinco multiplicaciones','Cinco multiplicaciones del nivel trabajado.',25,0,'progreso',null,5],
  ['➗','Resolver cinco divisiones','Cinco divisiones del nivel trabajado.',30,0,'progreso',null,5],
  ['🧠','Resolver un problema matemático sin ayuda','Leer, entender y resolver un problema de forma autónoma.',30,1,'recurrente','dia'],
  ['💭','Practicar cálculo mental','Serie de cálculo mental oral o en la app.',20,0,'recurrente','dia'],
  ['🔟','Completar una ficha de numeración','Ficha de lectura, escritura y orden de números.',25,0,'puntual'],
  ['🧮','Utilizar el ábaco','Representar y operar números con el ábaco.',20,0,'puntual'],
  ['🧱','Representar números con bloques base 10','Formar números con unidades, decenas y centenas.',20,0,'puntual'],
  ['💬','Explicar cómo se ha resuelto una operación','Contar en voz alta los pasos seguidos.',25,0,'puntual']]},
 {id:'ejec',nm:'Funciones ejecutivas',ic:'🧠',c:'#7048e8',m:[
  ['🗂️','Preparar el material antes de empezar','Tener listo lo necesario antes de comenzar la tarea.',15,0,'recurrente','dia'],
  ['3️⃣','Seguir instrucciones de tres pasos','Escuchar y realizar tres consignas seguidas.',20,0,'puntual'],
  ['📋','Organizar tareas por orden de prioridad','Decidir qué se hace primero y qué después.',25,0,'puntual'],
  ['✅','Revisar los ejercicios antes de entregarlos','Repasar y corregir antes de dar la tarea por terminada.',20,0,'recurrente','dia'],
  ['🗓️','Completar una actividad siguiendo una planificación','Seguir el plan o la agenda visual de la tarea.',25,0,'puntual'],
  ['🎯','Mantener la atención durante 15 minutos','Trabajar 15 minutos seguidos sin desconectar.',25,1,'recurrente','dia'],
  ['🃏','Resolver un reto de memoria','Juego o ejercicio de memoria de trabajo.',20,0,'puntual'],
  ['🔄','Buscar otra estrategia cuando algo no funciona','Probar otra forma de hacerlo sin rendirse.',30,1,'puntual'],
  ['📨','Recordar y ejecutar un recado de tres pasos','Llevar a cabo un encargo de tres pasos.',25,0,'puntual'],
  ['🏁','Terminar una actividad antes de cambiar a otra','Acabar lo empezado antes de pasar a lo siguiente.',20,0,'recurrente','dia']]},
 {id:'emoc',nm:'Regulación emocional y habilidades sociales',ic:'❤️',c:'#e03131',m:[
  ['🌡️','Identificar cómo me siento','Reconocer y nombrar la emoción del momento.',15,0,'recurrente','dia'],
  ['🟦','Practicar la respiración cuadrada','Inspirar, mantener, espirar y mantener, cuatro tiempos cada uno.',15,0,'recurrente','dia'],
  ['🧘','Identificar tres estrategias para tranquilizarme','Saber tres cosas que me ayudan a calmarme.',25,0,'puntual'],
  ['💬','Expresar cómo me siento con palabras','Contar lo que siento en lugar de actuar.',25,1,'recurrente','semana'],
  ['🚦','Practicar la técnica del semáforo','Parar, pensar y actuar ante una situación difícil.',25,0,'recurrente','semana'],
  ['🤝','Resolver un conflicto mediante el diálogo','Hablar para llegar a un acuerdo.',40,2,'puntual'],
  ['👂','Practicar la escucha activa','Escuchar mirando, sin interrumpir, y responder a lo dicho.',20,0,'recurrente','semana'],
  ['🎲','Respetar los turnos durante un juego','Esperar su turno durante toda la partida.',20,0,'recurrente','semana'],
  ['🙋','Pedir ayuda cuando la necesito','Pedir ayuda de forma adecuada cuando se atasca.',20,0,'recurrente','semana'],
  ['💡','Identificar una solución alternativa ante un problema','Proponer otra salida a una dificultad.',25,0,'puntual'],
  ['🌟','Reconocer algo positivo de un compañero','Decir algo bueno de otra persona.',15,0,'recurrente','semana']]},
 {id:'auto',nm:'Autonomía y hábitos',ic:'🎒',c:'#2b8a3e',m:[
  ['🎒','Preparar la mochila','Preparar la mochila con lo necesario para el día.',15,0,'recurrente','dia'],
  ['📘','Traer los deberes realizados','Traer hechas las tareas de casa.',15,0,'recurrente','dia'],
  ['🧹','Ordenar el material después de trabajar','Recoger y guardar todo al terminar.',10,0,'recurrente','dia'],
  ['📒','Apuntar los deberes en la agenda','Anotar las tareas en la agenda.',10,0,'recurrente','dia'],
  ['⏰','Entregar una tarea dentro del plazo','Entregar el trabajo en la fecha acordada.',25,1,'puntual'],
  ['🗄️','Mantener ordenado el espacio de trabajo','Mesa ordenada durante toda la sesión.',15,0,'recurrente','semana'],
  ['🌅','Completar una rutina de inicio de sesión','Saludar, preparar el material y mirar la agenda.',10,0,'recurrente','dia'],
  ['🔎','Revisar que llevo todo el material','Comprobar con una lista que no falta nada.',10,0,'recurrente','dia'],
  ['🚀','Realizar una actividad de manera autónoma','Hacer una tarea completa sin ayuda del adulto.',30,1,'puntual'],
  ['🔁','Completar una rutina de trabajo','Seguir todos los pasos de la rutina de trabajo.',20,0,'recurrente','semana']]},
 {id:'juegos',nm:'Juegos y retos PT Para Todos',ic:'🎮',c:'#f08c00',m:[
  ['🃏','Superar un nivel de memoria','Pasar un nivel de un juego de memoria.',20,0,'puntual'],
  ['🔠','Completar un reto de palabras','Terminar un reto de palabras de la app.',20,0,'puntual'],
  ['🔴','Ganar una partida de cuatro en raya','Ganar una partida en Cuatro en raya.',15,0,'recurrente','semana'],
  ['⚡','Superar un desafío de cálculo mental','Superar un desafío de Cálculo o del Duelo.',25,0,'puntual'],
  ['👂','Completar un nivel de conciencia fonológica','Terminar un nivel de sonidos en Lectoescritura.',25,0,'puntual'],
  ['👁️','Resolver un reto de atención visual','Encontrar diferencias, buscar el intruso…',20,0,'puntual'],
  ['📚','Superar un desafío de lectura','Superar un reto de Lectura rápida o Comprensión.',25,0,'puntual'],
  ['📐','Completar un nivel de Matemáticas Visuales','Terminar un nivel de matemáticas manipulativas.',25,0,'puntual'],
  ['🏅','Conseguir una medalla en un juego','Ganar una medalla o insignia en cualquier juego.',30,1,'puntual'],
  ['🔥','Superar un reto de dificultad avanzada','Superar un nivel difícil de un juego.',40,1,'puntual']]}
].map(c=>({...c,m:c.m.map(([ic,nm,d,xp,f,tipo,rep,meta],i)=>({bid:c.id+'-'+i,ic,nm,d,xp,f,tipo,rep:rep||'una',meta:meta||0}))}));
/* recursos de la app a los que puede llevar una misión (ruta dentro de PT Para Todos) */
const DOJO_RECURSOS=[['','Ninguno (tarea de clase)'],['lecto','Lectoescritura'],['comprension/','Comprensión lectora'],['lectura-rapida/','Lectura rápida'],
 ['sustantivo/','Gramática · sustantivo'],['adjetivo/','Gramática · adjetivo'],['determinantes/','Gramática · determinantes'],['abecedario/','Ruleta del abecedario'],
 ['calculo/','Cálculo'],['duelo/','Duelo de operaciones'],['problemas/','Problemas'],['super/','¡Vamos al súper!'],['cocina/','Cocina'],['sandwich/','Sándwich'],['cuatro/','Cuatro en raya'],['prosodia/','Ruleta de la prosodia']];
/* recurso propuesto para cada misión del banco (por palabras del nombre) */
const _IR=[[/desafío de cálculo/i,'duelo/'],[/sumas|restas|multiplicaciones|divisiones|cálculo mental|tablas/i,'calculo/'],[/problema/i,'problemas/'],[/comprensión/i,'comprension/'],
 [/leer|lectura/i,'lectura-rapida/'],[/sílabas|sonido|fonológica|palabras/i,'lecto'],[/cuatro en raya/i,'cuatro/']];
DOJO_BANCO.forEach(c=>c.m.forEach(m=>{const r=!['lengua','mates','juegos'].includes(c.id)?null:_IR.find(([re])=>re.test(m.nm));m.ir=r?r[1]:''}));
if(typeof module!=='undefined')module.exports={DOJO_BANCO,DOJO_RECURSOS};

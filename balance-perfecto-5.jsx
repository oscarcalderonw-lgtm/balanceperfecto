import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════
   COLORES
═══════════════════════════════════════════ */
const C = {
  bg:"#F5F3EF", surface:"#FFFFFF", surfaceAlt:"#F0EEE8", border:"#E8E6E2", border2:"#D8D6D2",
  text:"#18181A", textMid:"#5C5C62", textLight:"#A8A8B0",
  accent:"#5B7FFF", accentPale:"rgba(91,127,255,.09)",
  warn:"#C87030", warnPale:"rgba(200,112,48,.08)",
  gold:"#B8920A", goldPale:"rgba(184,146,10,.08)",
  blue:"#1A3A5C", bluePale:"#EBF0F7",
  rose:"#C0392B", rosePale:"rgba(192,57,43,.07)",
  teal:"#1A5C4A", tealPale:"#E8F5F0",
  green:"#4A9E68", greenPale:"rgba(74,158,104,.08)",
  red:"#C0392B", redPale:"rgba(192,57,43,.07)",
  amber:"#C87030", amberPale:"rgba(200,112,48,.08)",
  sh:"0 1px 6px rgba(0,0,0,.07),0 0 0 1px rgba(0,0,0,.03)",
};

/* ═══════════════════════════════════════════
   TIPS POR ESTADO (cronómetro inteligente, cambia c/30s)
═══════════════════════════════════════════ */
const TIPS = {
  vacio: [
    "El vacío no es peligro. Es solo silencio.",
    "Siéntate con él. No lo llenes.",
    "El aburrimiento es una señal, no una orden.",
    "Nada tiene que pasar ahora mismo.",
    "El vacío pasa solo si lo dejas pasar.",
  ],
  incertidumbre: [
    "No tienes que resolver esto ahora.",
    "La incertidumbre es tolerable. Ya lo has comprobado.",
    "El cerebro exagera el peligro de no saber.",
    "No saber no es una emergencia.",
    "El futuro no se resuelve moviéndote ahora.",
  ],
  soledad: [
    "Estar solo no es lo mismo que estar mal.",
    "La soledad es un estado, no una sentencia.",
    "Puedes estar contigo mismo sin escapar.",
    "La presencia propia es compañía.",
  ],
  activacion: [
    "Respira 4 segundos. Aguanta. Suelta.",
    "El impulso tiene una forma. Obsérvala.",
    "Esto no es peligroso. Solo es incómodo.",
    "Tu cerebro miente sobre la urgencia.",
    "Cada segundo que aguantas es dato real.",
    "El malestar pasa solo si lo dejas pasar.",
  ],
  default: [
    "No te muevas todavía.",
    "El impulso no es una orden.",
    "Observa. No reacciones.",
    "Un minuto más. Solo uno.",
    "Permanecer es el acto más valiente.",
    "Eres más que tus automatismos.",
  ],
};

const getTips = (estado = "") => {
  const e = estado.toLowerCase();
  if (e.includes("vacío") || e.includes("vacio") || e.includes("aburrimiento")) return TIPS.vacio;
  if (e.includes("incerti") || e.includes("ansios") || e.includes("estrés")) return TIPS.incertidumbre;
  if (e.includes("soledad") || e.includes("solo")) return TIPS.soledad;
  if (e.includes("frustr") || e.includes("activ")) return TIPS.activacion;
  return TIPS.default;
};

const TIMER_PHRASES = [
  "¿Dónde están tus pies?",
  "Suelta los hombros.",
  "¿Qué escuchas ahorita?",
  "Siente el peso de tu cuerpo.",
  "¿Qué temperatura hay?",
  "No necesito resolver todo para estar a salvo.",
  "Esto es activación, no profecía.",
  "Puedo sentir esto sin obedecerlo.",
  "Un asunto abierto no es una emergencia.",
  "Mi cerebro está prediciendo dolor, no viendo el futuro.",
  "Volver al cuerpo es volver al presente.",
  "Hoy no necesito cerrar todas las pestañas de mi vida.",
  "El impulso no es una orden.",
  "Observa. No reacciones.",
  "Una respiración más.",
];

const EMOCIONES_RAPIDAS = [
  {e:"😌",l:"Tranquilo"}, {e:"😊",l:"Bien"},      {e:"✅",l:"Satisfecho"},
  {e:"❤️",l:"Ilusionado"},{e:"⚡",l:"Activado"},   {e:"😰",l:"Ansioso"},
  {e:"😶",l:"Vacío"},     {e:"😔",l:"Triste"},     {e:"😤",l:"Frustrado"},
  {e:"😴",l:"Cansado"},   {e:"😐",l:"Neutro"},
];

const QUE_GENERO_POS = [
  {e:"🏃",l:"Ejercicio"},{e:"🚶",l:"Caminé"},{e:"🐕",l:"Mika"},
  {e:"🤝",l:"Conexión"},{e:"💼",l:"Trabajo"},{e:"😴",l:"Descanso"},
  {e:"📖",l:"Leí"},{e:"🌳",l:"Naturaleza"},{e:"🎵",l:"Música"},
  {e:"✅",l:"Logro"},{e:"🍳",l:"Comida"},   {e:"🎯",l:"Claridad"},
];

const QUE_GENERO_NEG = [
  {e:"💭",l:"Preocupación"},{e:"💔",l:"Relación"},{e:"💰",l:"Dinero"},
  {e:"🩺",l:"Salud"},       {e:"⏳",l:"Tiempo"},   {e:"🎯",l:"Desempeño"},
  {e:"🫂",l:"Soledad"},     {e:"😤",l:"Conflicto"},{e:"📱",l:"Redes"},
  {e:"❓",l:"Incertidumbre"},{e:"😔",l:"Sin razón"},
];

const ASUNTOS_ABIERTOS = [
  {e:"🐕",l:"Mika"},   {e:"💼",l:"Trabajo"}, {e:"👨‍👩‍👧",l:"Familia"},
  {e:"❤️",l:"Relación"},{e:"🩺",l:"Salud"},  {e:"💰",l:"Dinero"},
  {e:"🚗",l:"Coche"},  {e:"📚",l:"Curso"},   {e:"📋",l:"Pendiente"},
  {e:"🎯",l:"Otro"},
];

/* ═══════════════════════════════════════════
   SOS — estados, intervenciones
═══════════════════════════════════════════ */
const SOS_ESTADOS = [
  {v:"obsesion",   l:"Obsesión"},
  {v:"culpa",      l:"Culpa"},
  {v:"miedo",      l:"Miedo"},
  {v:"angustia",   l:"Angustia profunda"},
  {v:"fatalismo",  l:"Fatalismo"},
  {v:"fantasia",   l:"Fantasía / escape"},
  {v:"craving",    l:"Craving intenso"},
  {v:"comparacion",l:"Comparación"},
  {v:"envidia",    l:"Envidia"},
  {v:"vacio",      l:"Vacío / silencio"},
  {v:"todo",       l:"No sé, todo junto"},
];

const SOS_INV = {
  obsesion:[
    {t:"Obsesión",c:"Esto no se resuelve pensando más. Tu cerebro promete alivio si encuentras la respuesta, pero llevas vueltas y no hay resolución.",a:"No tienes que resolver esto ahorita. Solo no obedecer el siguiente pensamiento.",f:"Puedo soltar sin resolver."},
    {t:"Obsesión",c:"La obsesión crea urgencia falsa. Cada vuelta se siente como progreso. No lo es.",a:"Para. El pensamiento siguiente no tiene más información que el anterior.",f:"No me tengo que escapar para estar a salvo."},
  ],
  culpa:[
    {t:"Culpa",c:"La culpa es el pasado intentando dominar el presente. Lo que hiciste ya ocurrió. Castigarte no lo deshace.",a:"Lo que hagas ahora importa más que lo que hiciste. Aquí. Ahora.",f:"Puedo reconocer lo que hice sin destruirme por ello."},
    {t:"Culpa",c:"La culpa tiene una función: señalarte algo que importa. Ya cumplió su función.",a:"Ya recibiste el mensaje. No tienes que seguir en el banquillo.",f:"La culpa me dio información. No necesito quedarme en ella."},
  ],
  miedo:[
    {t:"Miedo",c:"El miedo activa el sistema de emergencia aunque no haya emergencia real. Tu cuerpo responde a una amenaza que tu mente construyó.",a:"Siente el miedo. No lo obedezcas. Quédate aquí.",f:"El miedo es una sensación. No es una realidad."},
    {t:"Miedo",c:"No tienes evidencia suficiente para declarar tu futuro desde un sistema nervioso activado.",a:"Nombra el miedo. No lo alimentes. Obsérvalo.",f:"Esto es activación. No es profecía."},
  ],
  angustia:[
    {t:"Angustia",c:"La angustia profunda quiere que hagas algo, lo que sea, para que pare. Esa urgencia es parte del estado, no una instrucción real.",a:"Respira. No porque resuelva algo. Porque eres un cuerpo y el cuerpo necesita oxígeno.",f:"Puedo estar en esto sin destruirme ni escapar."},
    {t:"Angustia",c:"El vacío activa el sistema de búsqueda. Tu cerebro quiere dopamina porque hay poca estimulación.",a:"Puedes estar en el vacío. No tienes que llenarlo.",f:"El silencio no es peligro. Puedo estar aquí."},
  ],
  fatalismo:[
    {t:"Fatalismo",c:"Tu mente proyecta el peor escenario como si fuera certeza. No lo es. Es una historia.",a:"Ese futuro no existe aún. Ahorita solo existe esto: tú, respirando, aquí.",f:"Es un escenario, no un hecho. Ahorita estoy aquí."},
    {t:"Fatalismo",c:"El fatalismo es ansiedad disfrazada de realismo. Tu cerebro construye el peor caso para sentir que está preparado.",a:"Una sola pregunta: ¿qué está pasando realmente AHORA MISMO?",f:"No puedo predecir mi futuro desde aquí."},
  ],
  fantasia:[
    {t:"Fantasía",c:"La fantasía se siente segura porque no exige nada real. Pero te roba el único lugar donde tu vida ocurre: el presente.",a:"No necesitas destruir la fantasía. Solo nota que te fuiste. Y vuelve.",f:"Lo real es donde ocurre mi vida. Vuelvo."},
    {t:"Fantasía",c:"Cuando la fantasía se vuelve refugio, el presente se vuelve amenaza.",a:"Nota el momento exacto en que te fuiste. Ese momento es información.",f:"Regresar al presente es la victoria."},
  ],
  craving:[
    {t:"Craving intenso",c:"El craving no significa que necesites consumir. Significa que tu cerebro quiere cambiar de estado rápido. La sensación dura entre 3 y 7 minutos si no la alimentas.",a:"No tienes que hacer nada. Solo no actuar por los próximos 3 minutos.",f:"Puedo sentir esto sin actuar sobre ello. La ola pasa."},
    {t:"Craving intenso",c:"Cada craving que toleras sin ceder le enseña a tu cerebro que puede cambiar de estado sin la sustancia.",a:"Observa el craving como si fuera una ola. Tiene inicio, pico y fin.",f:"El craving es información, no una orden."},
  ],
  vacio:[
    {t:"Vacío",c:"El vacío no siempre significa que falta algo. Tu cerebro interpreta la quietud como amenaza. No lo es.",a:"Puedes estar en el vacío. No tienes que llenarlo.",f:"El silencio no es peligro. Puedo estar aquí."},
    {t:"Vacío",c:"El vacío activa el sistema de búsqueda. Tu cerebro quiere dopamina porque hay poca estimulación.",a:"Quédate en el vacío un momento más. Solo incomoda.",f:"No necesito llenar esto ahora."},
  ],
  comparacion:[
    {t:"Comparación",c:"La comparación activa el sistema de amenaza social. Tu cerebro evalúa jerarquía. Eso no es la realidad, es un modo de supervivencia antiguo.",a:"¿Estás viendo todo lo de esa persona o solo lo que proyectas? Las redes muestran highlights, no vida real.",f:"Mi camino no se mide con el de nadie más."},
    {t:"Comparación",c:"Cuando te comparas, usualmente tomas lo peor de ti y lo mejor del otro. Eso nunca es una comparación justa.",a:"Nombra exactamente qué envidias. Eso te dice más sobre lo que quieres que sobre lo que te falta.",f:"Lo que veo en otros no me define a mí."},
  ],
  envidia:[
    {t:"Envidia",c:"La envidia es información disfrazada de malestar. Te dice exactamente qué quieres y no crees que puedes tener.",a:"¿Qué es lo que envidias específicamente? Eso es el mapa de lo que importa.",f:"La envidia me muestra lo que deseo, no lo que me falta."},
    {t:"Envidia",c:"Sentir envidia no te hace mala persona. Te hace humano. Lo que hagas con esa información sí importa.",a:"Usa esa energía para entender qué quieres construir, no para destruir lo que tiene el otro.",f:"Puedo desear lo que tiene otro sin que eso me quite valor."},
  ],
  todo:[
    {t:"Todo junto",c:"Cuando es todo junto, tu sistema nervioso está activado y no sabe exactamente por qué. Eso es normal.",a:"No tomes decisiones ahora. No resuelvas nada. Solo respira.",f:"No me tengo que escapar para estar a salvo."},
    {t:"Todo junto",c:"No saber qué está pasando también es válido.",a:"Puedes estar aquí sin saber exactamente qué es esto.",f:"Puedo estar en lo no-nombrado sin escapar."},
  ],
};

const getSosInv = (estado) => {
  const arr = SOS_INV[estado] || SOS_INV.todo;
  return arr[Math.floor(Math.random() * arr.length)];
};

/* ═══════════════════════════════════════════
   VECTOR — Clasificación del contenido mental
═══════════════════════════════════════════ */

const DISTORSIONES = [
  {e:"🌪️",l:"Catastrofizando",    d:"Exagerando el peor resultado posible."},
  {e:"🔮",l:"Adivinando el futuro",d:"Predecir sin evidencia."},
  {e:"🧠",l:"Leyendo mentes",      d:"Suponer lo que otros piensan."},
  {e:"⚖️",l:"Buscando justicia",   d:"El mundo debería funcionar distinto."},
  {e:"🎮",l:"Buscando control",    d:"Intentar controlar lo incontrolable."},
  {e:"🔒",l:"Buscando certeza",    d:"No tolerar la ambigüedad."},
  {e:"📊",l:"Comparándose",        d:"Medir tu valor contra otro."},
  {e:"👏",l:"Buscando validación", d:"Necesitar aprobación externa."},
  {e:"⏮️",l:"Reviviendo el pasado",d:"Reabrir un juicio cerrado."},
  {e:"🎭",l:"Sobreanalizando",     d:"Pensar como estrategia de evitación."},
];

const PREGUNTAS_INCOMODAS = [
  "¿Qué estás evitando hacer?",
  "¿Qué acción sabes que tendrías que tomar?",
  "¿Qué verdad no quieres aceptar?",
  "¿Qué resultado estás intentando controlar?",
  "¿Cuántas veces has pensado esto ya? ¿Cambió algo?",
  "¿Estás pensando o estás evitando?",
  "¿Si supiera que nada puede hacer daño, qué haría?",
  "¿Esto necesita solución o aceptación?",
  "Si un cirujano viera esta situación, ¿cuál sería el diagnóstico?",
  "¿Qué estabas haciendo antes de que apareciera esto?",
];

const MODO_CIRUJANO_PREGS = [
  "¿Cuál es el problema exacto?",
  "¿Hay evidencia real de que existe?",
  "¿Se puede resolver?",
  "¿Cuál es el siguiente paso concreto?",
];

const ASOCIACIONES_LABELS = {
  situacion:"Situación → Emoción",
  emocion_conducta:"Emoción → Conducta",
  emocion_sustancia:"Emoción → Sustancia",
  hora_activacion:"Hora → Activación",
  lugar_consumo:"Lugar → Consumo",
  fantasia_necesidad:"Fantasía → Necesidad",
};

const calcAsociaciones = (state) => {
  const allDays = Object.values(state.days||{});
  const todos   = allDays.flatMap(d=>d.eventos||[]);

  // Emoción → Sustancia (top 3 emociones por sustancia)
  const emoSust = {};
  todos.filter(e=>(e.categoria==="nicotina"||e.categoria==="alcohol"||e.categoria==="mota")&&e.emocion)
    .forEach(e=>{
      const key=`${e.emocion}→${e.tipo_nicotina||e.categoria}`;
      emoSust[key]=(emoSust[key]||0)+1;
    });

  // Hora → activación
  const horaAct = {};
  todos.filter(e=>e.timestamp).forEach(e=>{
    const h=new Date(e.timestamp).getHours();
    const slot=h<6?"🌙 Madrugada":h<12?"☀️ Mañana":h<18?"🌤 Tarde":"🌙 Noche";
    horaAct[slot]=(horaAct[slot]||0)+1;
  });

  // Lugar → consumo
  const lugarCons = {};
  todos.filter(e=>e.lugar&&(e.categoria==="nicotina"||e.categoria==="alcohol"))
    .forEach(e=>{ lugarCons[e.lugar]=(lugarCons[e.lugar]||0)+1; });

  // Fantasía → necesidad (del vector)
  const fantNec = {};
  todos.filter(e=>e.categoria==="vector_mental"&&e.necesidad)
    .forEach(e=>{ fantNec[e.necesidad]=(fantNec[e.necesidad]||0)+1; });

  return {
    emoSust: Object.entries(emoSust).sort(([,a],[,b])=>b-a).slice(0,5),
    horaAct: Object.entries(horaAct).sort(([,a],[,b])=>b-a),
    lugarCons: Object.entries(lugarCons).sort(([,a],[,b])=>b-a).slice(0,5),
    fantNec: Object.entries(fantNec).sort(([,a],[,b])=>b-a).slice(0,5),
  };
};

const VECTOR_CATS = {
  futuro_real: {
    key:"futuro_real", l:"Futuro real posible", e:"🔮",
    ejemplos:"¿Y si la paciente me demanda? · ¿Y si Mika empeora? · ¿Y si no encuentro pareja?",
    tarjetas:[
      {t:"Preparación excesiva", c:"Estás intentando prepararte para todas las posibilidades. La preparación tiene rendimientos decrecientes. Después de cierto punto, pensar más ya no aumenta la seguridad."},
      {t:"Simulación infinita",  c:"Tu mente está corriendo escenarios. Ningún número de simulaciones garantiza control. El futuro sigue siendo incierto aunque hagas cien más."},
      {t:"Falsa urgencia",       c:"La mente suele disfrazar la incertidumbre de emergencia. Antes de actuar: ¿esto requiere acción hoy o solo atención mental?"},
    ],
    pregunta:"¿Hay algo que puedas hacer hoy?",
    opciones:["Sí puedo hacer algo","No puedo hacer nada"],
    cierre_si:"Identifica el siguiente paso físico. Solo uno. La acción genera información — el pensamiento genera hipótesis.",
    cierre_no:"Entonces esto pertenece a la categoría de cosas que solo pueden tolerarse. El cronómetro puede ayudarte a sostener 3 minutos.",
  },
  futuro_imaginario: {
    key:"futuro_imaginario", l:"Futuro imaginario", e:"🎭",
    ejemplos:"Voy a terminar solo. Todos me van a rechazar. Voy a fracasar completamente.",
    tarjetas:[
      {t:"Lectura de mente",   c:"Estás adivinando lo que otras personas pensarán o harán. No tienes acceso a esa información. Nunca la tendrás."},
      {t:"Profecía",           c:"Estás viviendo emocionalmente algo que todavía no existe. Tu sistema nervioso no distingue la simulación de la realidad."},
      {t:"Catástrofe",         c:"El cerebro tiene sesgo para exagerar consecuencias. Pregunta: ¿qué escenario neutro o positivo estás ignorando?"},
    ],
    pregunta:null,
    cierre:"Estás simulando una película. No tienes evidencia suficiente. Tu cerebro intenta producir certeza donde no existe.",
    accion_label:"Volver al presente",
  },
  pasado: {
    key:"pasado", l:"Pasado", e:"⏮️",
    ejemplos:"Lo que me hizo alguien. Una relación terminada. Una decisión que tomé.",
    tarjetas:[
      {t:"Tribunal",        c:"No estás recordando. Estás reabriendo un juicio. El veredicto ya fue dictado hace tiempo."},
      {t:"Repetición",      c:"Tu mente cree que repetir una historia la resolverá. ¿Cuántas veces la has pensado ya? ¿Cambió algo?"},
      {t:"Deuda emocional", c:"Algunas heridas intentan cobrar intereses durante años. La deuda original terminó hace tiempo."},
    ],
    pregunta:"¿Buscas entender o cambiar?",
    opciones:["Entender","Cambiar"],
    cierre_entender:"Entender es válido. El pasado puede comprenderse. Solo no puede modificarse.",
    cierre_cambiar:"No es posible cambiar lo que ya ocurrió. El sufrimiento actual viene de intentar modificar algo cerrado. Puedes soltar sin resolver.",
  },
  presente: {
    key:"presente", l:"Presente", e:"⚡",
    ejemplos:"Un problema real que existe hoy. Una situación activa. Algo que está pasando.",
    tarjetas:[
      {t:"Ambigüedad",   c:"Tal vez no tienes un problema. Tal vez solo tienes información incompleta. Son cosas muy distintas."},
      {t:"Saturación",   c:"Estás intentando resolver varias cosas simultáneamente. El sistema cognitivo no puede. Elige una."},
      {t:"Definición",   c:"Si no puedes describir el problema en una sola frase, probablemente todavía no lo entiendes."},
    ],
    pregunta:"¿Se puede resolver?",
    opciones:["Sí","No","No lo sé"],
    cierre_si:"Entonces sal de la mente. Entra a la acción. ¿Cuál es el siguiente paso físico? Solo uno.",
    cierre_no_tarjetas:[
      {t:"Clima",      c:"Algunas situaciones son como la lluvia. Puedes prepararte. No puedes detenerlas."},
      {t:"Espera",     c:"Lo difícil no es resolver. Lo difícil es esperar sin consumir el tiempo de espera en ansiedad."},
      {t:"Influencia", c:"Hay diferencia entre influir y controlar. Tal vez aún puedes influir. Tal vez ya no puedes controlar."},
    ],
    cierre_nose:"Antes de pensar más: ¿qué evidencia tienes de que existe un problema? Muchas veces el cerebro inventa problemas para justificar la ansiedad.",
  },
};

const NECESIDAD_OPCIONES = [
  {e:"🎯",l:"Certeza"},     {e:"🎮",l:"Control"},
  {e:"🤝",l:"Compañía"},    {e:"⚖️",l:"Justicia"},
  {e:"👏",l:"Reconocimiento"},{e:"🛡️",l:"Seguridad"},
  {e:"💨",l:"Escape"},      {e:"🌟",l:"Esperanza"},
  {e:"✅",l:"Validación"},  {e:"😮‍💨",l:"Alivio"},
  {e:"🎪",l:"Diversión"},   {e:"🔒",l:"Certeza de control"},
];

const EMOCIONES_FINAS = {
  amenaza:[
    {e:"😰",l:"Miedo"},        {e:"⚠️",l:"Riesgo"},
    {e:"😟",l:"Inseguridad"},   {e:"🫀",l:"Vulnerabilidad"},
  ],
  perdida:[
    {e:"😔",l:"Tristeza"},      {e:"🌧️",l:"Nostalgia"},
    {e:"💔",l:"Duelo"},         {e:"😞",l:"Decepción"},
  ],
  injusticia:[
    {e:"😤",l:"Enojo"},         {e:"🔥",l:"Resentimiento"},
    {e:"😠",l:"Frustración"},   {e:"😶",l:"Impotencia"},
  ],
  vacio:[
    {e:"😶",l:"Aburrimiento"},  {e:"🫥",l:"Soledad"},
    {e:"🔌",l:"Desconexión"},   {e:"🌊",l:"Anhelo"},
  ],
  autoimagen:[
    {e:"😳",l:"Vergüenza"},     {e:"😔",l:"Culpa"},
    {e:"😣",l:"Humillación"},   {e:"📊",l:"Comparación"},
  ],
};

const getVectorTarjeta = (cat) => {
  const arr = VECTOR_CATS[cat]?.tarjetas||[];
  if(!arr.length) return null;
  return arr[new Date().getHours() % arr.length];
};

const getVectorNoResTarjeta = () => {
  const arr = VECTOR_CATS.presente.cierre_no_tarjetas;
  return arr[Math.floor(Math.random()*arr.length)];
};

const SOS_ACCIONES_N2 = [
  {e:"💧", t:"Agua fría en la cara",      i:"Ve al baño ahorita. Agua fría en cara y muñecas. 30 segundos."},
  {e:"🚶", t:"Sal del cuarto",             i:"Párate. Muévete a otro cuarto o sal afuera. El ambiente cambia el estado."},
  {e:"🎵", t:"Música fuerte",              i:"Lo que sea. Ponla fuerte. El cerebro necesita estímulo diferente ahora."},
  {e:"🏃", t:"30 segundos de movimiento",  i:"Salta, camina rápido, haz lagartijas. Lo que sea. Mueve el cuerpo YA."},
  {e:"🌬️",t:"Respiración 4-7-8",          i:"Inhala 4s, aguanta 7s, exhala 8s. Activa el nervio vago directamente."},
];

/* ═══════════════════════════════════════════
   VECTORES (5 — incluye Presencia)
═══════════════════════════════════════════ */
const VECTORES = {
  construccion: { nombre:"Construcción", emoji:"🟢", color:"#2D7A1A", pale:"#EBF5E3", frase:"Estoy avanzando algo real." },
  exploracion:  { nombre:"Exploración",  emoji:"🔵", color:"#1A3A5C", pale:"#EBF0F7", frase:"Estoy descubriendo posibilidades." },
  evasion:      { nombre:"Evasión",      emoji:"🟡", color:"#C8941A", pale:"#FEF9EC", frase:"Estoy escapando del presente." },
  ruminacion:   { nombre:"Rumiación",    emoji:"🔴", color:"#7C1A1A", pale:"#F7EBEB", frase:"Dando vueltas sin avanzar." },
};

/* ═══════════════════════════════════════════
   REGISTRO RÁPIDO — items
═══════════════════════════════════════════ */
const ITEMS_RAPIDO = [
  { e:"🚬", l:"Cigarro",    cat:"nicotina", tn:"Cigarro" },
  { e:"🔵", l:"IQOS",       cat:"nicotina", tn:"IQOS"    },
  { e:"💨", l:"Vape",       cat:"nicotina", tn:"Vape"    },
  { e:"🍺", l:"Alcohol",    cat:"alcohol"                 },
  { e:"🌿", l:"Marihuana",  cat:"mota"                    },
  { e:"📱", l:"Celular",    cat:"conducta"                },
  { e:"💬", l:"WhatsApp",   cat:"conducta"                },
  { e:"💭", l:"Fantasía",   cat:"conducta"                },
  { e:"🏃", l:"Ejercicio",  cat:"bienestar", vector:"construccion" },
  { e:"🚶", l:"Caminar",    cat:"bienestar", vector:"construccion" },
  { e:"🐕", l:"Mika",       cat:"bienestar", vector:"construccion" },
  { e:"😊", l:"Estoy bien", cat:"bienestar", vector:"construccion" },
];

const COLOR_CAT = (cat) => {
  if (cat === "nicotina") return { bg: C.warnPale,  border: C.warn,  text: C.warn  };
  if (cat === "alcohol")  return { bg: C.goldPale,  border: C.gold,  text: C.gold  };
  if (cat === "mota")     return { bg: C.greenPale, border: C.green, text: C.green };
  if (cat === "bienestar")return { bg: "#E3F5EF",   border:"#1A5C4A",text:"#1A5C4A"};
  return { bg: C.surfaceAlt, border: C.border, text: C.textMid };
};

/* ═══════════════════════════════════════════
   GUÍA EMOCIONAL — solo para contextos dominantes
═══════════════════════════════════════════ */
const GUIA = {
  Ansioso: {
    titulo:"Ansiedad dominante", emoji:"😰", color:"#8B4513", pale:"#FDF0E8",
    que:"Tu sistema nervioso está activado buscando resolver algo que no tiene solución inmediata.",
    como:"El impulso de fumar o moverte es un intento de bajar esa activación.",
    pasos:["Pon una mano en el pecho. Siente el latido.","Respira: 4 segundos dentro, 4 fuera.","¿Qué estás intentando resolver?"],
  },
  Vacío: {
    titulo:"Vacío dominante", emoji:"😶", color:"#1A3A5C", pale:"#EBF0F7",
    que:"El vacío es el espacio entre estímulos que el cerebro quiere llenar automáticamente.",
    como:"Tu sistema aprendió que el silencio es peligro. No lo es.",
    pasos:["Siéntate 2 minutos sin hacer nada.","Ponle nombre: ¿aburrimiento? ¿soledad?","Observa qué impulso aparece primero."],
  },
  Incertidumbre: {
    titulo:"Incertidumbre dominante", emoji:"🎯", color:"#7C2D42", pale:"#F7EBF0",
    que:"No saber activa el mismo sistema que el peligro real.",
    como:"El impulso es un intento de resolver lo que no tiene respuesta aún.",
    pasos:["¿Puedes hacer algo concreto ahora?","Si no, suéltalo activamente.","Respira y vuelve al presente."],
  },
};

const GUIA_TRIGGERS = new Set(["Ansioso","Vacío","Incertidumbre"]);

/* ═══════════════════════════════════════════
   AMENAZAS — 12 opciones, 1 toque
═══════════════════════════════════════════ */
const AMENAZAS = [
  { key:"rechazo",       e:"❤️",  l:"Rechazo",          desc:"Miedo a no ser aceptado o querido" },
  { key:"perdida",       e:"💔",  l:"Pérdida",           desc:"Miedo a perder algo o a alguien" },
  { key:"culpa",         e:"😔",  l:"Culpa",             desc:"Sensación de haber fallado" },
  { key:"verguenza",     e:"😳",  l:"Vergüenza",         desc:"Miedo a quedar expuesto o en ridículo" },
  { key:"dinero",        e:"💰",  l:"Dinero",            desc:"Amenaza económica o de escasez" },
  { key:"salud",         e:"🩺",  l:"Salud",             desc:"Preocupación por el cuerpo o enfermedad" },
  { key:"tiempo",        e:"⏳",  l:"Tiempo",            desc:"Sensación de que no alcanza" },
  { key:"desempeno",     e:"🎯",  l:"Desempeño",         desc:"Miedo a no ser suficientemente bueno" },
  { key:"incertidumbre", e:"❓",  l:"Incertidumbre",     desc:"No saber qué va a pasar" },
  { key:"imagen",        e:"🎭",  l:"Imagen",            desc:"Preocupación por cómo te ven" },
  { key:"soledad",       e:"🫂",  l:"Soledad",           desc:"Miedo a estar solo o desconectado" },
  { key:"control",       e:"🎛️", l:"Falta de control",  desc:"Sensación de que algo se te va de las manos" },
];

/* ═══════════════════════════════════════════
   QUÉ RESOLVER — categorías para "No voy a resolver esto ahora"
═══════════════════════════════════════════ */
const QUE_RESOLVER = [
  { e:"👤", l:"Persona",   k:"persona"   },
  { e:"💰", l:"Dinero",    k:"dinero"    },
  { e:"💼", l:"Trabajo",   k:"trabajo"   },
  { e:"🩺", l:"Salud",     k:"salud"     },
  { e:"❤️", l:"Relación",  k:"relacion"  },
  { e:"🐕", l:"Mika",      k:"mika"      },
  { e:"🎯", l:"Otro",      k:"otro"      },
];

/* ═══════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════ */
const todayKey = () => new Date().toISOString().split("T")[0];
const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate()-1); return d.toISOString().split("T")[0]; };
const fmtSecs = (s) => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
const fmtTime = (m) => { if(!m||m<1) return "0 min"; if(m<60) return `${m} min`; return `${Math.floor(m/60)}h ${m%60}m`; };
const timeAgo = (ts) => { if(!ts) return null; const m = Math.floor((Date.now()-new Date(ts))/60000); if(m<1) return "ahora"; if(m<60) return `${m} min`; return `${Math.floor(m/60)}h ${m%60}m`; };
const fmtHora = (ts) => { if(!ts) return ""; return new Date(ts).toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit"}); };

/* ═══════════════════════════════════════════
   DATA — estado inicial
═══════════════════════════════════════════ */
const DS = () => ({
  userName:"Mi nombre", cycleDay:1,
  cycleStart: new Date().toISOString(),
  cycleStartDate: new Date().toISOString().split("T")[0],
  days:{}, hallOfFame:[],
  muscles:{ silencio:0, vacio:0, incertidumbre:0, activacion:0 },
});

const DD = () => ({
  date: todayKey(),
  eventos:[], vectorEvents:[], checkIns:[], bienestares:[], ejercicios:[],
  pausas:0, espacio_ganado:0, tolerancia_seg:0,
  impulsos_vistos:0, impulsos_no_obedecidos:0,
  tiempo_max_sin_nic:0,
  estructura_score:50, vectores:{},
  awakened:false, closed:false,
  awakeTime:"", sleepTime:"", morningMood:"", sleepQuality:"",
  resumen:null,
});

/* ═══════════════════════════════════════════
   CÁLCULOS
═══════════════════════════════════════════ */
const inferirVectores = (day) => {
  const sc = { construccion:0, exploracion:0, evasion:0, ruminacion:0 };
  (day.vectorEvents||[]).forEach(ve => { if(sc[ve.vector]!==undefined) sc[ve.vector]+=5; });
  (day.bienestares||[]).forEach(b => { const v=b.vector&&sc[b.vector]!==undefined?b.vector:"construccion"; sc[v]+=4; });
  (day.ejercicios||[]).forEach(() => { sc.construccion+=3; });
  (day.eventos||[]).forEach(ev => {
    const b=(ev.buscaba||"").toLowerCase();
    if(["vacío","aburrimiento","soledad","evitar"].some(x=>b.includes(x))) sc.evasion+=2;
    if(["ansiedad","estrés"].some(x=>b.includes(x))) sc.ruminacion+=2;
    if(["buscar","aprender"].some(x=>b.includes(x))) sc.exploracion+=2;
    if(ev.vector&&sc[ev.vector]!==undefined) sc[ev.vector]+=3;
    if(ev.tipo_conducta==="Automático") sc.evasion+=1;
    if(ev.tipo_conducta==="Consciente") sc.construccion+=1;
  });
  (day.checkIns||[]).forEach(ci => {
    const p = ci.intensidad>=7?2:ci.intensidad>=4?1:0.5;
    if(ci.tipo==="agradable") { sc.construccion+=p; sc.exploracion+=p*0.3; }
    if(ci.tipo==="incomoda")  { sc.evasion+=p; if(ci.intensidad>=7) sc.ruminacion+=p; }
  });
  const total = Object.values(sc).reduce((a,b)=>a+b,0)||1;
  const out = {};
  Object.entries(sc).forEach(([k,v]) => { out[k]=Math.round(Math.min(100,(v/total)*100)); });
  return out;
};

const calcEstructura = (day) => {
  const nic = (day.eventos||[]).filter(e=>e.categoria==="nicotina").length;
  let s = 40;
  if(day.awakened) s+=8; if(day.closed) s+=8;
  s += Math.min(20,(day.vectorEvents||[]).length*3);
  s += Math.min(15,(day.bienestares||[]).length*4+(day.ejercicios||[]).length*5);
  if(nic>30) s-=12; else if(nic>20) s-=7; else if(nic>10) s-=3;
  if(day.sleepQuality==="Completo") s+=6; else if(day.sleepQuality==="Insuficiente") s-=8;
  return Math.max(0,Math.min(100,Math.round(s)));
};

// Tarjeta diaria: estado dominante, vector dominante, ruta principal
const calcTarjeta = (day) => {
  const eventos = day.eventos||[];
  const vectores = day.vectores||{};
  const checkIns = day.checkIns||[];

  // Estado dominante
  const emocAll = [...eventos.map(e=>e.emocion),...checkIns.map(c=>c.emocion)].filter(Boolean);
  const emocFreq = emocAll.reduce((a,e)=>({...a,[e]:(a[e]||0)+1}),{});
  const estadoDom = Object.entries(emocFreq).sort(([,a],[,b])=>b-a)[0]?.[0]||null;
  const estadoPct = estadoDom&&emocAll.length ? Math.round((emocFreq[estadoDom]/emocAll.length)*100) : 0;

  // Vector dominante
  const vecSorted = Object.entries(vectores).sort(([,a],[,b])=>b-a);
  const vecDom = vecSorted[0]?.[0]||null;
  const vecPct = vecSorted[0]?.[1]||0;

  // Ruta principal: emoción → sustancia → vector
  const nicEvs = eventos.filter(e=>e.categoria==="nicotina"&&e.emocion&&e.vector);
  let ruta = null;
  if(nicEvs.length>=2) {
    const emF={},suF={},veF={};
    nicEvs.forEach(ev=>{ emF[ev.emocion]=(emF[ev.emocion]||0)+1; suF[ev.tipo_nicotina||ev.categoria]=(suF[ev.tipo_nicotina||ev.categoria]||0)+1; veF[ev.vector]=(veF[ev.vector]||0)+1; });
    const em=Object.entries(emF).sort(([,a],[,b])=>b-a)[0]?.[0];
    const su=Object.entries(suF).sort(([,a],[,b])=>b-a)[0]?.[0];
    const ve=Object.entries(veF).sort(([,a],[,b])=>b-a)[0]?.[0];
    if(em&&su&&ve&&VECTORES[ve]) ruta=`${em} → ${su} → ${VECTORES[ve].nombre}`;
  }

  // Último evento
  const nicEvsSorted = eventos.filter(e=>e.categoria==="nicotina").sort((a,b)=>new Date(b.timestamp)-new Date(a.timestamp));
  const ultimaNic = nicEvsSorted[0]?.timestamp||null;

  return { estadoDom, estadoPct, vecDom, vecPct, ruta, ultimaNic };
};

// Reporte comparativo vs ayer
const calcReporte = (day, prevDay) => {
  const lines = [];
  if(!prevDay) return lines;
  const diffEsp = (day.espacio_ganado||0)-(prevDay.espacio_ganado||0);
  if(diffEsp>0) lines.push(`Espacio ganado +${diffEsp} min vs ayer`);
  const nicHoy=(day.eventos||[]).filter(e=>e.categoria==="nicotina").length;
  const nicAyer=(prevDay.eventos||[]).filter(e=>e.categoria==="nicotina").length;
  if(nicAyer>0&&nicHoy<nicAyer) lines.push(`${Math.abs(nicHoy-nicAyer)} nicotinas menos que ayer`);
  const byHoy=(day.bienestares||[]).length+(day.ejercicios||[]).length;
  const byAyer=(prevDay.bienestares||[]).length+(prevDay.ejercicios||[]).length;
  if(byHoy>byAyer) lines.push(`Bienestar +${byHoy-byAyer} registros vs ayer`);
  const noObed=day.impulsos_no_obedecidos||0;
  if(noObed>=3) lines.push(`${noObed} impulsos vistos sin obedecer`);
  return lines;
};

/* ═══════════════════════════════════════════
   ESTILOS GLOBALES
═══════════════════════════════════════════ */
const G = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@400;500;600;700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
body{font-family:'DM Sans',-apple-system,BlinkMacSystemFont,'Helvetica Neue',sans-serif;background:#F5F3EF;color:#18181A;-webkit-font-smoothing:antialiased;font-size:18px;}
.root{max-width:430px;margin:0 auto;height:100dvh;display:flex;flex-direction:column;overflow:hidden;}
.pf{font-family:'Playfair Display',serif;}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;border:none;cursor:pointer;font-family:inherit;font-weight:700;border-radius:14px;transition:transform .13s,opacity .13s;}
.btn:active{transform:scale(.96);}
.btn-primary{background:#18181A;color:#fff;padding:16px 24px;font-size:16px;width:100%;font-weight:800;}
.btn-sec{background:#fff;color:#18181A;padding:14px 24px;font-size:15px;width:100%;font-weight:700;border:1.5px solid #D8D6D2;box-shadow:0 1px 6px rgba(0,0,0,.07),0 0 0 1px rgba(0,0,0,.03);}
.btn-ghost{background:transparent;color:#5C5C62;padding:9px 14px;font-size:14px;border:1px solid #D8D6D2;border-radius:12px;}
.btn-red{background:#C0392B;color:#fff;padding:15px 24px;font-size:16px;width:100%;font-weight:800;}
.chip{display:inline-flex;align-items:center;gap:7px;padding:11px 16px;border-radius:50px;border:1.5px solid #D8D6D2;background:#fff;cursor:pointer;font-family:inherit;font-size:15px;font-weight:600;color:#18181A;box-shadow:0 1px 6px rgba(0,0,0,.07),0 0 0 1px rgba(0,0,0,.03);transition:all .13s;}
.chip:active{transform:scale(.95);}
.chip.sel{border-color:#5B7FFF;background:rgba(91,127,255,.09);color:#5B7FFF;}
.qchip{padding:9px 14px;border-radius:50px;border:1px solid #D8D6D2;background:#fff;font-size:14px;font-weight:600;color:#5C5C62;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 4px rgba(0,0,0,.06);}
.qchip:active{transform:scale(.95);}
.qchip.sel{border-color:#5B7FFF;background:rgba(91,127,255,.09);color:#5B7FFF;}
.card{background:#fff;border-radius:16px;border:1px solid #E8E6E2;padding:15px;box-shadow:0 1px 6px rgba(0,0,0,.07),0 0 0 1px rgba(0,0,0,.03);}
.scr{position:fixed;inset:0;z-index:100;background:#F5F3EF;display:flex;flex-direction:column;animation:slideUp .2s ease;}
@keyframes slideUp{from{transform:translateY(28px);opacity:0}to{transform:translateY(0);opacity:1}}
.sh{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid #E8E6E2;background:rgba(245,243,239,.97);backdrop-filter:blur(20px);flex-shrink:0;}
.sb{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:16px 16px 40px;}
.lbl{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#A8A8B0;}
.pb{height:6px;background:#E8E6E2;border-radius:100px;overflow:hidden;}
.pf2{height:100%;border-radius:100px;transition:width .5s cubic-bezier(.16,1,.3,1);}
.fi{animation:fi .2s ease;}
@keyframes fi{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
.tabs{display:flex;background:rgba(255,255,255,.97);border-top:1px solid rgba(0,0,0,.08);padding:6px 4px 14px;flex-shrink:0;backdrop-filter:blur(24px);box-shadow:0 -1px 0 rgba(0,0,0,.04),0 -4px 16px rgba(0,0,0,.04);}
.tab{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border:none;background:transparent;cursor:pointer;border-radius:10px;font-family:inherit;font-size:11px;font-weight:700;color:#A8A8B0;letter-spacing:.03em;transition:all .13s;}
.tab.act{color:#5B7FFF;}
.tab .tab-icon{font-size:22px;line-height:1;transition:transform .13s;}
.tab.act .tab-icon{filter:drop-shadow(0 0 4px rgba(91,127,255,.35));}
.tab:active .tab-icon{transform:scale(.88);}
.nbtn{width:36px;height:36px;border-radius:50%;background:#fff;border:1px solid #D8D6D2;display:flex;align-items:center;justify-content:center;font-size:18px;color:#5C5C62;box-shadow:0 1px 4px rgba(0,0,0,.07);cursor:pointer;flex-shrink:0;}
.nbtn:active{background:#F0EEE8;}
input[type=time],input[type=text],textarea{font-family:inherit;border:1.5px solid #D8D6D2;border-radius:13px;padding:13px 15px;font-size:16px;width:100%;background:#fff;color:#18181A;outline:none;transition:border-color .13s;box-shadow:0 1px 4px rgba(0,0,0,.06);}
input:focus,textarea:focus{border-color:#5B7FFF;}
textarea{resize:none;min-height:80px;}
::-webkit-scrollbar{width:3px;}
::-webkit-scrollbar-thumb{background:#D8D6D2;border-radius:4px;}
.modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:200;display:flex;align-items:flex-end;}
.modal{background:#fff;border-radius:22px 22px 0 0;padding:22px 18px 48px;width:100%;max-height:88vh;overflow-y:auto;animation:modalUp .2s ease;}
@keyframes modalUp{from{transform:translateY(40px);opacity:0}to{transform:translateY(0);opacity:1}}
.fullscr{position:fixed;inset:0;z-index:150;background:#F5F3EF;display:flex;flex-direction:column;animation:slideUp .2s ease;}
.vec-card{border-radius:16px;border:1.5px solid #E8E6E2;padding:15px 17px;cursor:pointer;transition:all .13s;width:100%;text-align:left;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.06);}
.vec-card:active{transform:scale(.97);}
.tip-pill{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:10px 16px;}
.opt{padding:13px 14px;border-radius:14px;background:#fff;border:1.5px solid #E8E6E2;display:flex;align-items:center;gap:10px;cursor:pointer;width:100%;box-shadow:0 1px 6px rgba(0,0,0,.07),0 0 0 1px rgba(0,0,0,.03);}
.opt:active{transform:scale(.97);background:#F0EEE8;}
.opt.sel{border-color:#5B7FFF;background:rgba(91,127,255,.09);}
.sos-card{background:rgba(192,57,43,.07);border:1px solid rgba(192,57,43,.2);border-radius:14px;padding:15px;margin-bottom:12px;}
.sos-intro{font-size:15px;color:rgba(192,57,43,.85);line-height:1.7;}
.sos-inv-card{background:#fff;border:1px solid #E8E6E2;border-radius:14px;padding:16px;margin-bottom:12px;box-shadow:0 1px 6px rgba(0,0,0,.07);}
.sos-inv-title{font-size:18px;font-weight:800;color:#C0392B;margin-bottom:10px;}
.sos-inv-body{font-size:15px;color:#18181A;line-height:1.75;margin-bottom:10px;}
.sos-inv-accion{font-size:14px;color:#C87030;line-height:1.6;padding:10px 0;border-top:1px solid #E8E6E2;border-bottom:1px solid #E8E6E2;margin-bottom:10px;}
.sos-inv-frase{font-size:16px;font-weight:700;color:#5B7FFF;font-style:italic;text-align:center;line-height:1.5;}
`;

/* ═══════════════════════════════════════════
   COMPONENTES BASE
═══════════════════════════════════════════ */
function ScrHeader({ title, onBack, right = null }) {
  return (
    <div className="sh">
      <button className="btn btn-ghost" onClick={onBack} style={{flexShrink:0,padding:"8px 14px"}}>← Atrás</button>
      {title && <div className="pf" style={{flex:1,textAlign:"center",fontSize:18,fontWeight:700}}>{title}</div>}
      {right ? <div style={{flexShrink:0}}>{right}</div> : <div style={{width:70}}/>}
    </div>
  );
}

/* ═══════════════════════════════════════════
   APP ROOT
═══════════════════════════════════════════ */
export default function App() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem("ntmt_v1");
      if (raw) {
        const p = JSON.parse(raw);
        if (!p.cycleStartDate && p.cycleStart) p.cycleStartDate = p.cycleStart.split("T")[0];
        return { ...DS(), ...p };
      }
    } catch {}
    return DS();
  });

  const [tab, setTab] = useState("hoy");
  const [scr, setScr] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmando, setConfirmando] = useState(null);
  const [estadoUmbral, setEstadoUmbral] = useState(null);
  // Lugar activo con cronómetro — se resetea a null después de 2h sin cambio
  const [lugarActivo, setLugarActivo] = useState(() => {
    try { const l = localStorage.getItem("ntmt_lugar"); return l ? JSON.parse(l) : null; } catch { return null; }
  });

  // Auto-reset lugar después de 2 horas
  useEffect(() => {
    if (!lugarActivo) return;
    const elapsed = Date.now() - new Date(lugarActivo.desde).getTime();
    const remaining = 2*60*60*1000 - elapsed;
    if (remaining <= 0) { setLugarActivo(null); localStorage.removeItem("ntmt_lugar"); return; }
    const t = setTimeout(() => { setLugarActivo(null); localStorage.removeItem("ntmt_lugar"); }, remaining);
    return () => clearTimeout(t);
  }, [lugarActivo]);

  const setLugar = (lugar) => {
    const obj = lugar ? { nombre: lugar.l, emoji: lugar.e, desde: new Date().toISOString() } : null;
    setLugarActivo(obj);
    if (obj) localStorage.setItem("ntmt_lugar", JSON.stringify(obj));
    else localStorage.removeItem("ntmt_lugar");
  };

  // Ciclo día
  useEffect(() => {
    const start = state.cycleStartDate || todayKey();
    const diff = Math.floor((new Date(todayKey()) - new Date(start)) / 86400000);
    const real = Math.min(14, Math.max(1, diff + 1));
    if (state.cycleDay !== real) save(p => ({ ...p, cycleDay: real }));
  }, []);

  const day = state.days[todayKey()] || DD();

  const save = useCallback((fn) => {
    setState(prev => {
      const next = typeof fn === "function" ? fn(prev) : fn;
      try { localStorage.setItem("ntmt_v1", JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const updateDay = useCallback((fn) => {
    save(prev => {
      const key = todayKey();
      const cur = prev.days[key] || DD();
      const updated = typeof fn === "function" ? fn(cur) : fn;
      const eScore = calcEstructura(updated);
      const vectores = inferirVectores(updated);
      // max sin nic
      const nicEvs = (updated.eventos||[]).filter(e=>e.categoria==="nicotina").sort((a,b)=>new Date(a.timestamp)-new Date(b.timestamp));
      let maxSinNic = updated.tiempo_max_sin_nic||0;
      if(nicEvs.length>=2){for(let i=1;i<nicEvs.length;i++){const g=Math.floor((new Date(nicEvs[i].timestamp)-new Date(nicEvs[i-1].timestamp))/60000);if(g>maxSinNic)maxSinNic=g;}}
      if(nicEvs.length>=1&&!updated.closed){const sln=Math.floor((Date.now()-new Date(nicEvs[nicEvs.length-1].timestamp))/60000);if(sln>maxSinNic)maxSinNic=sln;}
      return { ...prev, days:{ ...prev.days, [key]:{ ...updated, estructura_score:eScore, vectores, tiempo_max_sin_nic:maxSinNic } } };
    });
  }, [save]);

  const showToast = useCallback((msg, emoji = "✅") => {
    setToast({ msg, emoji });
    setTimeout(() => setToast(null), 2600);
  }, []);

  const openScr = (s) => setScr(s);
  const closeScr = () => setScr(null);
  const swScr = (s) => { setScr(null); setTimeout(() => setScr(s), 100); };

  // Export / Import
  const exportData = () => {
    const json = JSON.stringify(state, null, 2);
    setModal({ type: "export", data: { json } });
  };
  const importData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try { save(() => ({ ...DS(), ...JSON.parse(ev.target.result) })); showToast("Importado","📦"); }
      catch { showToast("Error al importar","❌"); }
    };
    reader.readAsText(file);
  };

  return (<>
    <style>{G}</style>
    <div className="root">

      {/* TOAST */}
      {toast && (
        <div style={{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",
          background:"#1A1916",color:"#fff",borderRadius:100,padding:"10px 20px",
          zIndex:999,display:"flex",gap:8,fontSize:17,fontWeight:600,whiteSpace:"nowrap",
          boxShadow:"0 4px 24px rgba(0,0,0,.25)"}}>
          <span>{toast.emoji}</span><span>{toast.msg}</span>
        </div>
      )}

      {/* CONFIRM */}
      {confirmando && (
        <div className="modal-bg" onClick={() => setConfirmando(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{fontSize:19,fontWeight:700,marginBottom:10}}>{confirmando.msg}</div>
            <div style={{fontSize:16,color:C.textMid,marginBottom:20}}>Esta acción no se puede deshacer.</div>
            <div style={{display:"flex",gap:10}}>
              <button className="btn btn-ghost" style={{flex:1}} onClick={() => setConfirmando(null)}>Cancelar</button>
              <button className="btn" style={{flex:1,background:C.warn,color:"#fff",padding:"14px",borderRadius:14}}
                onClick={() => { confirmando.fn(); setConfirmando(null); }}>Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL */}
      {modal && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <ModalContent modal={modal} state={state} day={day} onClose={() => setModal(null)}/>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div style={{display:"flex",alignItems:"center",padding:"10px 16px",background:C.surface,
        borderBottom:`1px solid ${C.border}`,flexShrink:0,gap:10}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"baseline",gap:6,flexWrap:"wrap"}}>
            <div className="pf" style={{fontSize:18,fontWeight:700,color:"#18181A",whiteSpace:"nowrap"}}>Balance Perfecto</div>
            <div style={{fontSize:13,color:C.textLight,whiteSpace:"nowrap"}}>V5 · Día {state.cycleDay}</div>
            <div style={{fontSize:16,fontWeight:700,color:C.textMid,whiteSpace:"nowrap"}}>· {state.userName||"—"}</div>
          </div>
        </div>
        <div style={{display:"flex",gap:6,flexShrink:0}}>
          <button onClick={() => openScr("despertar")}
            style={{background:day.awakened?C.accentPale:C.surfaceAlt,border:`1.5px solid ${day.awakened?C.accent:C.border}`,
              borderRadius:10,padding:"8px 10px",cursor:"pointer",fontSize:18}}>☀️</button>
          <button onClick={() => openScr("dormir")}
            style={{background:day.closed?C.bluePale:C.surfaceAlt,border:`1.5px solid ${day.closed?C.blue:C.border}`,
              borderRadius:10,padding:"8px 10px",cursor:"pointer",fontSize:18}}>🌙</button>
          <button onClick={() => openScr("config")}
            style={{background:C.surfaceAlt,border:`1.5px solid ${C.border}`,
              borderRadius:10,padding:"8px 10px",cursor:"pointer",fontSize:18}}>⚙️</button>
        </div>
      </div>

      {/* TAB CONTENT */}
      <div style={{flex:1,overflowY:"auto",overflowX:"hidden"}}>
        {tab === "hoy" && (
          <TabHoy state={state} day={day} updateDay={updateDay} showToast={showToast}
            onUmbral={() => { setTab("umbral"); setScr("ntm"); }}
            openScr={openScr} setModal={setModal} setTab={setTab} setEstadoUmbral={setEstadoUmbral}
            lugarActivo={lugarActivo} setLugar={setLugar}/>
        )}
        {tab === "umbral" && (
          <TabUmbral day={day} updateDay={updateDay} state={state} save={save}
            showToast={showToast} openScr={openScr} closeScr={closeScr} estadoInicial={estadoUmbral} onClearEstado={()=>setEstadoUmbral(null)}/>


        )}
        {tab === "tendencias" && <TabTendencias state={state}/>}
        {tab === "historial" && <TabHistorial state={state} save={save}/>}
        {tab === "trofeos" && <TabTrofeos state={state} day={day} setTab={setTab}/>}
      </div>

      {/* TAB BAR */}
      <div className="tabs">
        {[["hoy","🏠","HOY"],["umbral","⏱️","UMBRAL"],["tendencias","📈","TENDENCIAS"],["trofeos","🏆","TROFEOS"],["historial","🗂️","HISTORIAL"]].map(([k,e,l]) => (
          <button key={k} className={`tab ${tab===k?"act":""}`} onClick={() => setTab(k)}>
            <span className="tab-icon">{e}</span>
            <span>{l}</span>
          </button>
        ))}
      </div>

      {/* PANTALLAS FLOTANTES */}
      {scr === "despertar" && <DespertarScr day={day} updateDay={updateDay} onClose={closeScr} showToast={showToast}/>}
      {scr === "dormir"    && <DormirScr    day={day} updateDay={updateDay} onClose={closeScr} showToast={showToast} state={state}/>}
      {scr === "config"    && <ConfigScr    state={state} save={save} onClose={closeScr} showToast={showToast} exportData={exportData} importData={importData} setConfirmando={setConfirmando}/>}
      {scr === "ntm"       && <NTMScr       day={day} updateDay={updateDay} state={state} save={save} onClose={() => { closeScr(); setTab("umbral"); }} showToast={showToast}/>}
      {scr === "vector"    && <VectorScr    day={day} updateDay={updateDay} onClose={closeScr} showToast={showToast}/>}
      {scr === "registrar" && <RegistrarScr day={day} updateDay={updateDay} onClose={closeScr} showToast={showToast} lugarActivo={lugarActivo} openScr={openScr}/>}
      {scr === "checkin"   && <CheckInScr   day={day} updateDay={updateDay} onClose={closeScr} showToast={showToast}/>}
      {scr === "amenaza"   && <AmenazaScr   day={day} updateDay={updateDay} onClose={closeScr} showToast={showToast}/>}
      {scr === "noResolver"&& <NoResolverScr day={day} updateDay={updateDay} onClose={closeScr} showToast={showToast} openScr={openScr}/>}
      {scr === "sos"       && <SOSScr day={day} updateDay={updateDay} onClose={closeScr} showToast={showToast} openScr={openScr}/>}
    </div>
  </>);
}

/* ═══════════════════════════════════════════
   INTERVENCIONES POR EMOCIÓN — variantes rotables
═══════════════════════════════════════════ */
const INTERVENCIONES_EMO = {
  Ansioso:{color:"#8B4513",pale:"#FDF0E8",variantes:[
    {quePasa:"Tu sistema nervioso está activado. Intenta resolver algo sin respuesta. No es emergencia aunque se sienta así.",queSiente:"Tensión en el pecho, pensamientos acelerados, urgencia de actuar.",queHacer:["Respira. 4 tiempos adentro, 4 afuera.","¿Hay algo concreto que puedas hacer ahora? Si no, suéltalo.","El pensamiento siguiente no tiene más información que el anterior."],frase:"Esto es activación. No es profecía."},
    {quePasa:"El cerebro ansioso toma prestado el futuro para sufrir en el presente. Lo que ves no es lo que es — es lo que anticipas.",queSiente:"Aceleración. El cuerpo listo para una amenaza que no está aquí.",queHacer:["Nombra exactamente qué temes que pase.","¿Tienes evidencia real o solo una predicción?","Si es predicción: ciérrala. No le des más atención."],frase:"Mi cerebro está prediciendo dolor, no viendo el futuro."},
    {quePasa:"La ansiedad quiere que hagas algo — cualquier cosa — para que baje. Actuar desde la ansiedad casi siempre la alimenta.",queSiente:"Necesidad de resolver, de saber ya, de escapar.",queHacer:["No hagas nada por 3 minutos.","Observa si el impulso de actuar sube o baja.","El umbral de la ansiedad siempre baja si no se le alimenta."],frase:"Un asunto abierto no es una emergencia."},
  ]},
  Frustrado:{color:"#7C2D42",pale:"#F7EBF0",variantes:[
    {quePasa:"Algo no salió como esperabas. El cerebro quiere alivio rápido. Las decisiones desde la frustración casi siempre se arrepienten.",queSiente:"Calor, tensión en la quijada, ganas de reaccionar.",queHacer:["No respondas ni decidas nada en 10 minutos.","Mueve el cuerpo: camina, sal del cuarto.","¿Es un problema de 10 años o de 10 minutos?"],frase:"Puedo sentir esto sin actuar desde aquí."},
    {quePasa:"La frustración es señal de que algo importaba. No de que algo está roto para siempre.",queSiente:"Opresión, ganas de explicar o de que alguien entienda.",queHacer:["¿Cuál era la expectativa exacta que no se cumplió?","¿Era razonable esa expectativa?","Nombra lo que perdiste sin exagerarlo."],frase:"Lo que siento es real. La historia que le agregué, no."},
  ]},
  Vacío:{color:"#1A3A5C",pale:"#EBF0F7",variantes:[
    {quePasa:"No hay problema que resolver. El cerebro interpreta la quietud como amenaza. No lo es.",queSiente:"Inquietud sin causa, ganas de llenar el espacio.",queHacer:["Quédate. No llenes el espacio automáticamente.","Observa qué aparece cuando no haces nada.","El vacío pasa solo si lo dejas pasar."],frase:"No necesito llenar esto ahora."},
    {quePasa:"El vacío activa el sistema de búsqueda. Quiere dopamina — no porque haya un problema, sino porque hay poca estimulación.",queSiente:"Aburrimiento que se siente peligroso. Impulso de abrir el celular.",queHacer:["No abras el celular por 5 minutos.","Observa el impulso de escapar sin seguirlo.","El aburrimiento no es señal de que algo está mal."],frase:"Esto no es peligro. Es pausa."},
  ]},
  Triste:{color:"#3D1A5C",pale:"#F0EBF7",variantes:[
    {quePasa:"La tristeza pide presencia, no solución. Intentar quitarla rápido solo la prolonga.",queSiente:"Pesadez, ganas de aislarte o buscar a alguien.",queHacer:["Nombra exactamente qué estás sintiendo.","No tienes que resolverlo. Solo estar con ello.","¿Hay alguien con quien hablar hoy?"],frase:"Esto puede doler sin ser una emergencia."},
    {quePasa:"La tristeza es información, no un estado permanente. Viene de algo que importa.",queSiente:"Lentitud, falta de energía, poco apetito por lo habitual.",queHacer:["¿Qué es lo que perdiste o extrañas?","No tomes decisiones importantes hoy.","Un paso pequeño: agua, salir 5 min, una persona."],frase:"No tengo que estar bien ahora mismo."},
  ]},
  Cansado:{color:"#5C5C62",pale:"#F0EEE8",variantes:[
    {quePasa:"Con cansancio los impulsos ganan más fácil. No es falta de voluntad. Es neurología.",queSiente:"Bajo umbral de irritación, todo se siente más urgente.",queHacer:["Baja las expectativas del momento.","Agua, algo de comer, 5 minutos sin pantalla.","¿Puedes descansar 15 minutos?"],frase:"No tengo que rendir al máximo ahora."},
    {quePasa:"El cansancio no es derrota. Es un mensaje del cuerpo que lleva horas siendo ignorado.",queSiente:"Pesadez, poca tolerancia, distracción.",queHacer:["¿Cuándo fue la última vez que descansaste de verdad?","Lo que sientes ahora no representa tu capacidad real.","Prioriza una sola cosa. El resto puede esperar."],frase:"Descansar es parte del entrenamiento."},
  ]},
  Activado:{color:"#C8941A",pale:"#FEF9EC",variantes:[
    {quePasa:"Energía sin dirección. Tu cerebro quiere moverse pero sin foco se vuelve ansiedad disfrazada.",queSiente:"Urgencia de hacer cosas, mente saltando de tema en tema.",queHacer:["Elige UNA sola cosa y cierra todo lo demás.","Pon un timer: 25 minutos en esa tarea.","Anota las demás ideas — no las sigas ahora."],frase:"La activación bien dirigida es construcción."},
    {quePasa:"La activación es energía real. El problema no es tenerla — es no elegir dónde ponerla.",queSiente:"Dificultad para parar, todo parece importante.",queHacer:["¿Cuál de todas las ideas es la que más importa?","Decide en 2 minutos. Luego empieza.","La dispersión se siente como productividad pero no lo es."],frase:"Elegir es más poderoso que hacer todo."},
  ]},
  Neutro:{color:"#5C5C62",pale:"#F5F3EF",variantes:[
    {quePasa:"Estado neutro — ni bien ni mal. Tu sistema está en baseline. Es un buen momento para elegir conscientemente qué sigue.",queSiente:"Quietud, ni urgencia ni euforia.",queHacer:["¿Qué quieres poner aquí?","Este es el estado más libre — no hay nada que resolver.","Una acción pequeña y concreta puede usarlo bien."],frase:"El neutro no necesita ser llenado."},
  ]},
};

/* ═══════════════════════════════════════════
   MOTOR DE CONCLUSIONES — patrones reales por día
═══════════════════════════════════════════ */
const generarConclusiones = (state) => {
  const allDays = Object.entries(state.days||{}).sort(([a],[b])=>a.localeCompare(b));
  if(allDays.length < 1) return [];
  const conclusiones = [];
  const todos_eventos  = allDays.flatMap(([,d])=>d.eventos||[]);
  const todos_checkIns = allDays.flatMap(([,d])=>d.checkIns||[]);
  const todos_amenazas = allDays.flatMap(([,d])=>d.amenazas||[]);
  const todos_asuntos  = allDays.flatMap(([,d])=>d.asuntos_abiertos_list||[]);
  const diasCount = allDays.length;

  // ── DÍA 1: conclusiones inmediatas con 1 solo registro ──
  const nicHoy = todos_eventos.filter(e=>e.categoria==="nicotina").length;
  const checkInsHoy = todos_checkIns.length;
  const impulsosHoy = todos_eventos.filter(e=>e.categoria==="impulso").length;
  const asuntosHoy  = todos_asuntos.length;
  const vectorHoy   = todos_eventos.filter(e=>e.categoria==="vector_mental").length;

  if(diasCount===1) {
    // Primera conclusión basada en lo que registró hoy
    if(nicHoy>0) {
      const emoNic = todos_eventos.filter(e=>e.categoria==="nicotina"&&e.emocion).map(e=>e.emocion);
      if(emoNic.length>0) {
        const emoMasFrec = emoNic.reduce((a,b,_,arr)=>arr.filter(v=>v===a).length>=arr.filter(v=>v===b).length?a:b);
        conclusiones.push({tipo:"patron",emoji:"🔍",titulo:"Primer patrón detectado",
          texto:`Hoy: ${nicHoy} registro${nicHoy>1?"s":""} de nicotina. ${emoMasFrec} apareció antes. Esa asociación ya es información.`,
          accion:`Mañana, cuando sientas ${emoMasFrec}, pausa 60 segundos antes de actuar.`});
      } else {
        conclusiones.push({tipo:"patron",emoji:"🔍",titulo:"Baseline registrado",
          texto:`${nicHoy} registro${nicHoy>1?"s":""} de nicotina hoy. Mañana ya tendrás un comparativo.`,
          accion:"Agrega la emoción que sentías al registrar. Eso es lo más valioso."});
      }
    }
    if(asuntosHoy>0) {
      conclusiones.push({tipo:"asunto",emoji:"📋",titulo:"Carga mental visible",
        texto:`${asuntosHoy} asunto${asuntosHoy>1?"s":""} abierto${asuntosHoy>1?"s":""} identificado${asuntosHoy>1?"s":""}. Nombrarlo ya reduce su peso.`,
        accion:"Un asunto abierto no es una emergencia. Solo información."});
    }
    if(vectorHoy>0) {
      conclusiones.push({tipo:"progreso",emoji:"🧠",titulo:"Primera clasificación mental",
        texto:"Clasificaste el contenido de tu mente. Eso es el nivel más alto de detección.",
        accion:"Sigue clasificando. En 3 días ya verás un patrón."});
    }
    if(checkInsHoy===0&&nicHoy===0&&impulsosHoy===0) {
      conclusiones.push({tipo:"progreso",emoji:"👋",titulo:"Hola",
        texto:"Primer día. El sistema está aprendiendo contigo.",
        accion:"Registra una emoción, una sustancia o un impulso. Con eso es suficiente para empezar."});
    }
    return conclusiones;
  }

  // ── DÍA 2+: thresholds bajos para detectar rápido ──

  // 1. Disparador más frecuente (threshold: 1 en lugar de 2)
  const emoAntes={};
  todos_eventos.filter(e=>e.emocion&&(e.categoria==="nicotina"||e.categoria==="alcohol"||e.categoria==="mota"||e.categoria==="conducta"))
    .forEach(e=>{ emoAntes[e.emocion]=(emoAntes[e.emocion]||0)+1; });
  const emoTop=Object.entries(emoAntes).sort(([,a],[,b])=>b-a)[0];
  if(emoTop&&emoTop[1]>=1) conclusiones.push({tipo:"patron",emoji:"🔍",titulo:"Tu disparador más frecuente",
    texto:`${emoTop[0]} aparece antes de consumir en ${emoTop[1]} registro${emoTop[1]>1?"s":""}. ${diasCount>=3?"Eso ya es un patrón.":"Sigue registrando para confirmarlo."}`,
    accion:`La próxima vez que sientas ${emoTop[0]}, espera 5 minutos antes de actuar.`});

  // 2. Lugar más vulnerable (threshold: 1)
  const lugarC={};
  todos_eventos.filter(e=>e.lugar&&(e.categoria==="nicotina"||e.categoria==="alcohol"))
    .forEach(e=>{ lugarC[e.lugar]=(lugarC[e.lugar]||0)+1; });
  const lugarTop=Object.entries(lugarC).sort(([,a],[,b])=>b-a)[0];
  if(lugarTop&&lugarTop[1]>=1) conclusiones.push({tipo:"lugar",emoji:"📍",titulo:"Tu lugar más activo",
    texto:`${lugarTop[1]} consumo${lugarTop[1]>1?"s":""} registrado${lugarTop[1]>1?"s":""} en ${lugarTop[0]}.`,
    accion:`En ${lugarTop[0]}, haz una pausa consciente antes de ceder.`});

  // 3. Amenaza más frecuente (threshold: 1)
  const amenF={};
  todos_amenazas.forEach(a=>{ amenF[a.l||a.key]=(amenF[a.l||a.key]||0)+1; });
  const amenTop=Object.entries(amenF).sort(([,a],[,b])=>b-a)[0];
  if(amenTop) conclusiones.push({tipo:"amenaza",emoji:"🚨",titulo:"La amenaza que aparece",
    texto:`${amenTop[0]} ${amenTop[1]>1?`ha aparecido ${amenTop[1]} veces`:"apareció hoy"}. Tu cerebro la percibe como riesgo.`,
    accion:`Cuando aparezca ${amenTop[0]}: ¿tienes evidencia real o es una predicción?`});

  // 4. Detección (threshold: 1)
  const antes=todos_eventos.filter(e=>e.deteccion==="Antes").length;
  const durante=todos_eventos.filter(e=>e.deteccion==="Durante").length;
  const totalDet=antes+durante;
  if(totalDet>=1) {
    const pct=Math.round(antes/(totalDet||1)*100);
    conclusiones.push({tipo:"progreso",emoji:"🟢",titulo:"Tu nivel de detección",
      texto:`${pct>0?`Detectas antes de actuar el ${pct}% de las veces.`:"Aún no tienes detecciones 'Antes'."} ${diasCount>=3&&pct>=40?"Eso es progreso real.":diasCount>=2?"Va creciendo.":"Cada registro cuenta."}`,
      accion:pct<30?"El objetivo no es no consumir. Es detectar antes.":"Sigue. Detectar antes es el cambio más importante."});
  }

  // 5. Tolerancia acumulada
  const totalTol=allDays.reduce((s,[,d])=>s+(d.tolerancia_seg||0),0);
  const totalObs=allDays.reduce((s,[,d])=>s+(d.tolerancia_observacion||0),0);
  const totalSent=allDays.reduce((s,[,d])=>s+(d.sentencias_evitadas||0),0);
  if(totalTol>30||totalObs>0||totalSent>0) conclusiones.push({tipo:"tolerancia",emoji:"💪",titulo:"Lo que has acumulado",
    texto:`${Math.round(totalTol/60)}min aguantando · ${totalObs} impulsos observados · ${totalSent} sentencias evitadas.`,
    accion:"Cada vez que toleras, le enseñas a tu sistema nervioso que puede hacerlo."});

  // 6. Asunto recurrente (threshold: 1 desde día 2)
  const asunF={};
  todos_asuntos.forEach(a=>{ asunF[a.tema]=(asunF[a.tema]||0)+1; });
  const asunTop=Object.entries(asunF).sort(([,a],[,b])=>b-a)[0];
  if(asunTop) conclusiones.push({tipo:"asunto",emoji:"📋",titulo:"Tu asunto abierto",
    texto:`${asunTop[0]} ${asunTop[1]>1?`aparece ${asunTop[1]} veces`:"está activo"}. Nombrarlo ya reduce su peso.`,
    accion:`No tienes que resolver ${asunTop[0]} ahora. Solo registrar que existe.`});

  // 7. Patrón vector (desde día 2 si hay clasificaciones)
  const vecRegs=todos_eventos.filter(e=>e.categoria==="vector_mental");
  if(vecRegs.length>=1) {
    const necFreq={};
    vecRegs.filter(e=>e.necesidad).forEach(e=>{ necFreq[e.necesidad]=(necFreq[e.necesidad]||0)+1; });
    const necTop=Object.entries(necFreq).sort(([,a],[,b])=>b-a)[0];
    if(necTop) conclusiones.push({tipo:"vector",emoji:"🧠",titulo:"Tu mente busca",
      texto:`${necTop[0]} aparece como necesidad detrás de tus fantasías${vecRegs.length>1?` (${vecRegs.length} clasificaciones)`:""}.`,
      accion:`Cuando notes una fantasía: ¿está buscando ${necTop[0]}?`});
  }

  return conclusiones;
};

/* ═══════════════════════════════════════════
   TARJETA DE BIENVENIDA — día 2+ con conclusiones
═══════════════════════════════════════════ */
const TarjetaBienvenida = ({ state, day, onClose, setModal }) => {
  const allKeys = Object.keys(state.days||{}).sort();
  const hoy = todayKey();
  const prevKey = allKeys.filter(k=>k<hoy).slice(-1)[0];
  if(!prevKey) return null;
  const prevDay = state.days[prevKey];
  if(!prevDay) return null;
  const conclusiones = generarConclusiones(state);
  const nic  = (prevDay.eventos||[]).filter(e=>e.categoria==="nicotina").length;
  const noOb = prevDay.impulsos_no_obedecidos||0;
  const tol  = Math.round((prevDay.tolerancia_seg||0)/60);
  const bien = (prevDay.bienestares||[]).length;
  const sent = prevDay.sentencias_evitadas||0;
  const pulso= calcPulsoNivel(prevDay,state);
  const cis  = prevDay.checkIns||[];
  const emoF = {}; cis.forEach(ci=>{ emoF[ci.emocion]=(emoF[ci.emocion]||0)+1; });
  const emoTop=Object.entries(emoF).sort(([,a],[,b])=>b-a)[0];
  const concl = conclusiones[0];
  return(
    <div style={{background:"#fff",borderRadius:20,padding:"18px",marginBottom:14,
      border:"1.5px solid #E8E6E2",boxShadow:"0 2px 16px rgba(0,0,0,.08)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
        <div>
          <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",marginBottom:3}}>AYER · RESUMEN</div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <span style={{fontSize:22}}>{pulso.e}</span>
            <div className="pf" style={{fontSize:19,fontWeight:700,color:pulso.color}}>{pulso.nivel}</div>
          </div>
        </div>
        <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",fontSize:20,color:C.textMid}}>✕</button>
      </div>
      <div style={{display:"flex",gap:7,marginBottom:12,flexWrap:"wrap"}}>
        {[
          {e:"🚬",v:`${nic}x`,l:"nicotina",col:"#C87030"},
          {e:"✅",v:`${noOb}`,l:"no obedecidos",col:"#4A9E68"},
          {e:"⏱️",v:`${tol}m`,l:"tolerancia",col:"#5B7FFF"},
          ...(bien>0?[{e:"🌿",v:`${bien}x`,l:"bienestar",col:"#1A5C4A"}]:[]),
          ...(sent>0?[{e:"⚖️",v:`${sent}`,l:"sent. evitadas",col:"#8B4513"}]:[]),
          ...(emoTop?[{e:"😐",v:emoTop[0],l:"emoción dom.",col:"#5C5C62"}]:[]),
        ].map(({e,v,l,col})=>(
          <div key={l} style={{background:"#F5F3EF",borderRadius:12,padding:"7px 9px",textAlign:"center",minWidth:56}}>
            <div style={{fontSize:17}}>{e}</div>
            <div style={{fontSize:15,fontWeight:800,color:col,lineHeight:1,marginTop:1}}>{v}</div>
            <div style={{fontSize:11,color:C.textLight,lineHeight:1,marginTop:1}}>{l}</div>
          </div>
        ))}
      </div>
      {concl&&(
        <div style={{background:concl.tipo==="progreso"?"#EBF5E3":concl.tipo==="patron"?"#FDF0E8":"#F0EBF7",
          borderRadius:14,padding:"12px 14px",marginBottom:12}}>
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
            <span style={{fontSize:17}}>{concl.emoji}</span>
            <div style={{fontSize:13,fontWeight:800,color:C.textMid,textTransform:"uppercase",letterSpacing:".06em"}}>{concl.titulo}</div>
          </div>
          <div style={{fontSize:16,color:"#18181A",lineHeight:1.85,marginBottom:5}}>{concl.texto}</div>
          <div style={{fontSize:15,color:"#5B7FFF",fontWeight:700}}>→ {concl.accion}</div>
        </div>
      )}
      <button onClick={onClose}
        style={{width:"100%",padding:"13px",borderRadius:14,background:"#18181A",border:"none",
          cursor:"pointer",color:"#fff",fontSize:17,fontWeight:800,fontFamily:"inherit"}}>
        Empezar el día ✓
      </button>
    </div>
  );
};

/* ═══════════════════════════════════════════
   MODAL CONTENT
═══════════════════════════════════════════ */
function ModalContent({ modal, state, day, onClose }) {
  const X = () => <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",fontSize:24,color:C.textMid,flexShrink:0}}>✕</button>;

  if (modal.type === "export") {
    const { json } = modal.data;
    const copy = () => {
      try { navigator.clipboard.writeText(json); } catch {}
      const ta = document.getElementById("_exp_ta");
      if (ta) { ta.select(); try { document.execCommand("copy"); } catch {} }
    };
    return (<>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div className="pf" style={{fontSize:22,fontWeight:700}}>Exportar datos</div><X/>
      </div>
      <div style={{fontSize:16,color:C.textMid,marginBottom:12}}>Toca el área y selecciona todo, o usa el botón.</div>
      <textarea id="_exp_ta" readOnly value={json}
        style={{width:"100%",height:180,fontFamily:"monospace",fontSize:13,background:C.surfaceAlt,
          border:"none",borderRadius:12,padding:12,marginBottom:12}}
        onFocus={e => e.target.select()}/>
      <button className="btn btn-primary" onClick={copy}>Copiar JSON</button>
      <div style={{fontSize:14,color:C.textLight,textAlign:"center",marginTop:8}}>{Math.round(json.length/1024)} KB</div>
    </>);
  }

  if (modal.type === "guia") {
    const g = modal.data;
    return (<>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div className="pf" style={{fontSize:23,fontWeight:700}}>{g.emoji} {g.titulo}</div><X/>
      </div>
      <div style={{background:g.pale,borderRadius:14,padding:16,marginBottom:14,fontSize:17,color:C.text,lineHeight:1.85}}>{g.que}</div>
      <div style={{background:C.surfaceAlt,borderRadius:14,padding:16,marginBottom:16,fontSize:17,color:C.text,lineHeight:1.85}}>{g.como}</div>
      <div className="lbl" style={{marginBottom:10}}>Pasos</div>
      {g.pasos.map((p,i) => (
        <div key={i} style={{display:"flex",gap:12,marginBottom:12,alignItems:"flex-start"}}>
          <div style={{background:g.pale,color:g.color,borderRadius:100,width:26,height:26,
            display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:15,flexShrink:0}}>{i+1}</div>
          <div style={{fontSize:17,color:C.text,lineHeight:1.6,paddingTop:2}}>{p}</div>
        </div>
      ))}
    </>);
  }

  // ── PULSO COMPLETO DEL DÍA ──
  if (modal.type === "pulso_completo") {
    const { day: d, state: s, tarjeta, reporte, pulso, frase } = modal.data;
    const nicEvs=(d.eventos||[]).filter(e=>e.categoria==="nicotina");
    const alcoEvs=(d.eventos||[]).filter(e=>e.categoria==="alcohol");
    const motaEvs=(d.eventos||[]).filter(e=>e.categoria==="mota");
    const conductaEvs=(d.eventos||[]).filter(e=>e.categoria==="conducta");
    const bienestares=d.bienestares||[];
    const eScore=d.estructura_score||50;
    const eInfo=eScore>=65?{l:"Alta",c:C.accent,bg:C.accentPale}:eScore>=40?{l:"Media",c:C.gold,bg:C.goldPale}:{l:"Baja",c:C.rose,bg:C.rosePale};
    return(<>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div className="pf" style={{fontSize:22,fontWeight:700}}>Pulso del día</div>
        <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",fontSize:24,color:C.textMid}}>✕</button>
      </div>
      {/* Estado del sistema */}
      <div style={{background:pulso.pale,borderRadius:18,padding:"16px 18px",marginBottom:14,display:"flex",alignItems:"center",gap:14}}>
        <div style={{fontSize:40}}>{pulso.e}</div>
        <div>
          <div style={{fontSize:20,fontWeight:800,color:pulso.color}}>{pulso.nivel}</div>
          <div style={{fontSize:16,color:pulso.color,opacity:.75,marginTop:2}}>Estado del sistema nervioso</div>
        </div>
      </div>
      {/* Frase */}
      <div style={{background:"#1A1916",borderRadius:16,padding:"16px 18px",marginBottom:14}}>
        <div className="pf" style={{fontSize:19,color:"rgba(255,255,255,.85)",fontStyle:"italic",lineHeight:1.8}}>"{frase}"</div>
      </div>
      {/* Métricas */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
        {[
          {e:"🚬",l:"Nicotina",v:nicEvs.length},
          {e:"🍺",l:"Alcohol", v:alcoEvs.length},
          {e:"🌿",l:"Mota",    v:motaEvs.length},
          {e:"📱",l:"Digital", v:conductaEvs.length},
          {e:"⏱️",l:"Tolerancia",v:fmtSecs(d.tolerancia_seg||0)},
          {e:"✅",l:"No obedecidos",v:d.impulsos_no_obedecidos||0},
        ].map(({e,l,v})=>(
          <div key={l} style={{background:C.surfaceAlt,borderRadius:14,padding:"12px 8px",textAlign:"center"}}>
            <div style={{fontSize:13,color:C.textLight,marginBottom:3}}>{e} {l}</div>
            <div style={{fontSize:22,fontWeight:800,fontFamily:"'Playfair Display',serif"}}>{v}</div>
          </div>
        ))}
      </div>
      {/* Área de oportunidad */}
      {tarjeta.ruta&&(
        <div style={{background:C.surfaceAlt,borderRadius:14,padding:"12px 16px",marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:800,color:C.textMid,marginBottom:6,letterSpacing:".06em"}}>RUTA PRINCIPAL HOY</div>
          <div style={{fontSize:17,fontWeight:700,color:C.text}}>{tarjeta.ruta}</div>
        </div>
      )}
      {/* Consejo */}
      {reporte.length>0&&(
        <div style={{background:C.accentPale,borderRadius:14,padding:"12px 16px",marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:800,color:C.accent,marginBottom:6,letterSpacing:".06em"}}>AREA DE OPORTUNIDAD</div>
          {reporte.map((r,i)=><div key={i} style={{fontSize:16,color:C.accent,lineHeight:1.8}}>· {r}</div>)}
        </div>
      )}
      {/* Bienestar */}
      {bienestares.length>0&&(
        <div style={{marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:800,color:C.textMid,marginBottom:8,letterSpacing:".06em"}}>BIENESTAR HOY</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {bienestares.map((b,i)=>(
              <div key={i} style={{background:"#E3F5EF",borderRadius:100,padding:"6px 14px",fontSize:16,color:"#1A5C4A",fontWeight:700}}>{b.e} {b.l}</div>
            ))}
          </div>
        </div>
      )}
    </>);
  }

  // ── AMENAZA INFO ──
  if (modal.type === "amenaza_info") {
    const { amenaza, liked, onLike } = modal.data;
    const info = AMENAZA_INFO[amenaza.key];
    if(!info) return null;
    return(<>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{fontSize:34}}>{amenaza.e}</div>
          <div className="pf" style={{fontSize:22,fontWeight:700}}>{info.titulo}</div>
        </div>
        <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",fontSize:24,color:C.textMid}}>✕</button>
      </div>
      {[
        {l:"Qué es",        v:info.quees},
        {l:"Como se siente",v:info.comoSiente},
        {l:"Como se ve",    v:info.comoVe},
      ].map(({l,v})=>(
        <div key={l} style={{background:C.surfaceAlt,borderRadius:14,padding:"14px 16px",marginBottom:12}}>
          <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".06em",marginBottom:6}}>{l.toUpperCase()}</div>
          <div style={{fontSize:18,color:C.text,lineHeight:1.85}}>{v}</div>
        </div>
      ))}
      <div style={{background:"#1A1916",borderRadius:14,padding:"16px",marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:800,color:"rgba(255,255,255,.5)",letterSpacing:".06em",marginBottom:10}}>COMO RESOLVERLO</div>
        {info.resolver.map((r,i)=>(
          <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
            <div style={{color:"rgba(255,255,255,.4)",fontSize:15,flexShrink:0,marginTop:1}}>{i+1}.</div>
            <div style={{fontSize:18,color:"#fff",lineHeight:1.8}}>{r}</div>
          </div>
        ))}
      </div>
      {/* Me gustó / No me gustó */}
      <div style={{display:"flex",gap:10}}>
        <button onClick={()=>{onLike&&onLike(amenaza.key,"up");onClose();}}
          style={{flex:1,background:C.accentPale,border:`2px solid ${C.accent}30`,borderRadius:14,
            padding:"14px",cursor:"pointer",fontSize:22,fontFamily:"'DM Sans',sans-serif"}}>
          👍 <span style={{fontSize:16,fontWeight:800,color:C.accent,marginLeft:4}}>Me sirvio</span>
        </button>
        <button onClick={()=>{onLike&&onLike(amenaza.key,"down");onClose();}}
          style={{flex:1,background:C.warnPale,border:`2px solid ${C.warn}30`,borderRadius:14,
            padding:"14px",cursor:"pointer",fontSize:22,fontFamily:"'DM Sans',sans-serif"}}>
          👎 <span style={{fontSize:16,fontWeight:800,color:C.warn,marginLeft:4}}>No tanto</span>
        </button>
      </div>
    </>);
  }

  // ── VECTOR INFO ──
  if (modal.type === "vector_info") {
    const { vkey } = modal.data;
    const info = VECTOR_INFO_DEEP[vkey];
    const vi = VECTORES[vkey];
    if(!info||!vi) return null;
    return(<>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{fontSize:34}}>{vi.emoji}</div>
          <div className="pf" style={{fontSize:22,fontWeight:700,color:vi.color}}>{vi.nombre}</div>
        </div>
        <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",fontSize:24,color:C.textMid}}>✕</button>
      </div>
      <div style={{background:vi.pale,borderRadius:14,padding:"14px 16px",marginBottom:12}}>
        <div style={{fontSize:18,color:vi.color,lineHeight:1.85,fontWeight:600}}>{info.desc}</div>
      </div>
      {[
        {l:"Como se siente",v:info.comoSiente},
        {l:"Como se ve",    v:info.comoVe},
      ].map(({l,v})=>(
        <div key={l} style={{background:C.surfaceAlt,borderRadius:14,padding:"14px 16px",marginBottom:12}}>
          <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".06em",marginBottom:6}}>{l.toUpperCase()}</div>
          <div style={{fontSize:18,color:C.text,lineHeight:1.85}}>{v}</div>
        </div>
      ))}
      <div style={{background:vi.color,borderRadius:14,padding:"16px",marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:800,color:"rgba(255,255,255,.5)",letterSpacing:".06em",marginBottom:10}}>EJERCICIO: {info.ejercicio.toUpperCase()}</div>
        {info.opciones.map((o,i)=>(
          <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
            <div style={{color:"rgba(255,255,255,.4)",fontSize:15,flexShrink:0,marginTop:1}}>{i+1}.</div>
            <div style={{fontSize:18,color:"#fff",lineHeight:1.8}}>{o}</div>
          </div>
        ))}
      </div>

      {/* Conclusiones del motor */}
      {(()=>{
        const conclusiones = generarConclusiones(s);
        if(!conclusiones.length) return null;
        return(
          <div style={{marginTop:14}}>
            <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",marginBottom:10}}>PATRONES DETECTADOS</div>
            {conclusiones.map((c,i)=>(
              <div key={i} style={{background:"#F5F3EF",borderRadius:14,padding:"12px 14px",marginBottom:9,
                borderLeft:`3px solid ${c.tipo==="progreso"?"#4A9E68":c.tipo==="patron"?"#C87030":c.tipo==="lugar"?"#5B7FFF":"#A8A8B0"}`}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                  <span style={{fontSize:16}}>{c.emoji}</span>
                  <span style={{fontSize:14,fontWeight:800,color:"#5C5C62",textTransform:"uppercase",letterSpacing:".06em"}}>{c.titulo}</span>
                </div>
                <div style={{fontSize:16,color:"#18181A",lineHeight:1.85,marginBottom:4}}>{c.texto}</div>
                <div style={{fontSize:15,color:"#5B7FFF",fontWeight:700}}>→ {c.accion}</div>
              </div>
            ))}
          </div>
        );
      })()}
    </>);
  }


  // ── INTERVENCIÓN CONTEXTUAL POR EMOCIÓN ──
  if (modal.type === "intervencion_emocion") {
    const { emocion, genero } = modal.data;
    const invData = INTERVENCIONES_EMO[emocion];
    const defaultInv = {
      color:"#5B7FFF", pale:"#EEF4FF",
      variantes:[{
        quePasa:"Este estado es información. No tienes que resolverlo ni eliminarlo. Solo observarlo.",
        queSiente:"Cada emoción tiene una textura corporal. ¿Dónde la sientes?",
        queHacer:["Nombra lo que está pasando sin agregarle historia.","¿Esto necesita acción, atención, o solo más combustible?","Respira y observa sin obedecer."],
        frase:"Puedo sentir esto sin seguirlo.",
      }]
    };
    const inv = invData || defaultInv;
    // Rotar variante según hora del día para que no sea siempre la misma
    const varIdx = new Date().getHours() % inv.variantes.length;
    const v = inv.variantes[varIdx];
    return(<>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div>
          <div className="pf" style={{fontSize:22,fontWeight:700,color:inv.color}}>{emocion}</div>
          {genero&&<div style={{fontSize:15,color:C.textMid,marginTop:2}}>Generado por: {genero}</div>}
        </div>
        <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",fontSize:24,color:C.textMid}}>✕</button>
      </div>
      <div style={{background:inv.pale,borderRadius:14,padding:"14px 16px",marginBottom:12}}>
        <div style={{fontSize:13,fontWeight:800,color:inv.color,letterSpacing:".07em",marginBottom:6}}>QUÉ ESTÁ PASANDO</div>
        <div style={{fontSize:18,color:inv.color,lineHeight:1.8}}>{v.quePasa}</div>
      </div>
      <div style={{background:C.surfaceAlt,borderRadius:14,padding:"14px 16px",marginBottom:12}}>
        <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",marginBottom:6}}>CÓMO SE SIENTE</div>
        <div style={{fontSize:18,color:C.text,lineHeight:1.8}}>{v.queSiente}</div>
      </div>
      <div style={{background:"#18181A",borderRadius:14,padding:"16px",marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:800,color:"rgba(255,255,255,.4)",letterSpacing:".07em",marginBottom:10}}>QUÉ PUEDES HACER</div>
        {v.queHacer.map((q,i)=>(
          <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
            <div style={{color:"rgba(255,255,255,.35)",fontSize:16,flexShrink:0,marginTop:1}}>{i+1}.</div>
            <div style={{fontSize:18,color:"#fff",lineHeight:1.85}}>{q}</div>
          </div>
        ))}
        <div style={{borderTop:"1px solid rgba(255,255,255,.1)",paddingTop:12,marginTop:4}}>
          <div className="pf" style={{fontSize:19,color:"rgba(255,255,255,.75)",fontStyle:"italic",textAlign:"center",lineHeight:1.5}}>"{v.frase}"</div>
        </div>
      </div>
      <button className="btn btn-primary" onClick={onClose}>Entendido</button>
    </>);
  }

}

/* ═══════════════════════════════════════════
   INTERVENCIONES — por estado detectado
═══════════════════════════════════════════ */
const INTERVENCIONES = {
  Ansioso: {
    emoji:"😰", color:"#8B4513", pale:"#FDF0E8",
    titulo:"Incertidumbre / Ansiedad",
    quePasa:"Tu cerebro intenta resolver algo que no tiene respuesta todavía.",
    rutaFrec:["Buscar información","Revisar WhatsApp","Pensar escenarios","Obtener certeza rápida"],
    queNO:["Buscar la misma info 20 veces","Revisar WhatsApp compulsivamente","Intentar resolver lo irresoluble"],
    intervencion:[
      "Respira. 4 segundos dentro, 4 fuera.",
      "¿Existe una acción concreta que puedas hacer ahora?",
      "Si sí → hazla. Si no → acepta no saber.",
      "Quédate 60 segundos antes de abrir cualquier app.",
    ],
    queAyuda:["Caminar 5 min","Escribir la duda en papel","Esperar 5 minutos sin actuar"],
    queNOAyuda:["Revisar WhatsApp","Buscar más información","Pensar en loop"],
  },
  Vacío: {
    emoji:"😶", color:"#1A3A5C", pale:"#EBF0F7",
    titulo:"Vacío / Aburrimiento",
    quePasa:"No falta nada. No hay problema que resolver. El cerebro quiere estímulo.",
    rutaFrec:["Abrir el celular","Revisar redes","Buscar algo que hacer"],
    queNO:["Llenar el espacio automáticamente","Abrir apps por inercia","Buscar distracción inmediata"],
    intervencion:[
      "Quédate. No llenes el espacio.",
      "Observa qué aparece cuando no haces nada.",
      "El vacío pasa solo si lo dejas pasar.",
      "Espera 3 minutos. Solo eso.",
    ],
    queAyuda:["Permanecer quieto 2–3 min","Respirar y observar","Notar el impulso sin seguirlo"],
    queNOAyuda:["Instagram","Celular automático","WhatsApp sin motivo"],
  },
  Incertidumbre: {
    emoji:"🎯", color:"#7C2D42", pale:"#F7EBF0",
    titulo:"Incertidumbre",
    quePasa:"No saber activa el mismo sistema que el peligro real. El cerebro busca certeza.",
    rutaFrec:["Buscar información","Preguntar a otros","Anticipar escenarios"],
    queNO:["Tomar decisiones impulsivas","Preguntar lo mismo varias veces","Resolver lo que no depende de ti"],
    intervencion:[
      "¿Puedes hacer algo concreto ahora mismo?",
      "Si sí → hazlo. Si no → suéltalo activamente.",
      "La incertidumbre no es una emergencia.",
      "Anota la pregunta. No la sigas.",
    ],
    queAyuda:["Escribir lo que sí sabes","Hacer una sola acción concreta","Caminar"],
    queNOAyuda:["Buscar más info","Preguntar en loop","Anticipar escenarios negativos"],
  },
  Soledad: {
    emoji:"🌑", color:"#3D1A5C", pale:"#F0EBF7",
    titulo:"Soledad",
    quePasa:"Buscas conexión o pertenencia. Es una necesidad real, no un defecto.",
    rutaFrec:["Revisar WhatsApp","Abrir redes","Buscar validación"],
    queNO:["Refrescar pantallas buscando respuesta","Revisar quién te vio","Consumo pasivo de redes"],
    intervencion:[
      "¿Buscas información o conexión real?",
      "Si buscas conexión → llama, escribe, habla con alguien.",
      "No refresques la pantalla.",
      "El scroll pasivo no llena el vacío de conexión.",
    ],
    queAyuda:["Llamar a alguien","Escribir un mensaje directo","Salir a un espacio con gente"],
    queNOAyuda:["Scroll pasivo","Revisar quién te vio","Instagram en silencio"],
  },
  Activación: {
    emoji:"⚡", color:"#C8941A", pale:"#FEF9EC",
    titulo:"Activación / Energía dispersa",
    quePasa:"Hay energía pero sin dirección. El cerebro quiere moverse y producir.",
    rutaFrec:["Abrir 15 pestañas","Buscar información","Investigar indefinidamente"],
    queNO:["Seguir cada idea que aparece","Investigar sin límite","Cambiar de tarea cada 5 min"],
    intervencion:[
      "Anota la idea. No la sigas todavía.",
      "Elige UNA sola tarea y cierra todo lo demás.",
      "Pon un timer: 25 minutos en esa tarea.",
      "La activación bien dirigida es construcción.",
    ],
    queAyuda:["Capturar ideas en lista","Elegir una sola acción","Pomodoro 25 min"],
    queNOAyuda:["Abrir más pestañas","Investigar sin fin","Cambiar de proyecto"],
  },
  Frustración: {
    emoji:"😤", color:"#7C2D42", pale:"#F7EBF0",
    titulo:"Frustración",
    quePasa:"La realidad no coincidió con lo que esperabas. El cerebro quiere alivio rápido.",
    rutaFrec:["Fumar","Buscar distracción","Consumo compulsivo"],
    queNO:["Tomar decisiones ahora","Responder mensajes con enojo","Actuar desde la frustración"],
    intervencion:[
      "Identifica qué expectativa no se cumplió.",
      "¿Puedes cambiarlo ahora? Si no, suéltalo.",
      "Mueve el cuerpo 5 minutos antes de actuar.",
      "Responde después de que baje la activación.",
    ],
    queAyuda:["Caminar","Escribir la frustración","Esperar 10 min antes de actuar"],
    queNOAyuda:["Responder en caliente","Fumar en automático","Consumo sin conciencia"],
  },
};

// Calcular "Mapa personal" desde historial
const calcMapaPersonal = (allDays) => {
  // Rutas: estado → conducta → vector
  const rutas = {};
  Object.values(allDays||{}).forEach(day => {
    (day.eventos||[]).forEach(ev => {
      if(!ev.emocion) return;
      const clave = ev.emocion;
      if(!rutas[clave]) rutas[clave]={ emocion:clave, conductas:{}, vectores:{}, count:0 };
      rutas[clave].count++;
      const c = ev.tipo_nicotina||ev.categoria||"Otro";
      rutas[clave].conductas[c]=(rutas[clave].conductas[c]||0)+1;
      if(ev.vector) rutas[clave].vectores[ev.vector]=(rutas[clave].vectores[ev.vector]||0)+1;
    });
    (day.vectorEvents||[]).forEach(ve => {
      if(!ve.emocion) return;
      const clave = ve.emocion;
      if(!rutas[clave]) rutas[clave]={ emocion:clave, conductas:{}, vectores:{}, count:0 };
      if(ve.vector) rutas[clave].vectores[ve.vector]=(rutas[clave].vectores[ve.vector]||0)+1;
    });
  });
  // Top 5 rutas por frecuencia
  return Object.values(rutas)
    .sort((a,b)=>b.count-a.count)
    .slice(0,5)
    .map(r=>({
      ...r,
      conducta:Object.entries(r.conductas).sort(([,a],[,b])=>b-a)[0]?.[0]||null,
      vector:Object.entries(r.vectores).sort(([,a],[,b])=>b-a)[0]?.[0]||null,
    }));
};

/* ═══════════════════════════════════════════
   timeAgoExtended — maneja días + horas
═══════════════════════════════════════════ */
const timeAgoExtended = (ts) => {
  if (!ts) return null;
  const totalMins = Math.floor((Date.now() - new Date(ts)) / 60000);
  if (totalMins < 1) return "ahora";
  if (totalMins < 60) return `${totalMins} min`;
  const totalHours = Math.floor(totalMins / 60);
  if (totalHours < 24) return `${totalHours}h ${totalMins%60}m`;
  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  if (days === 1) return `1 día ${remHours}h`;
  return `${days} días ${remHours}h`;
};

/* ═══════════════════════════════════════════
   TAB HOY — v3.1
   Orden: Pulso (arriba, tocable) → Registro rápido scroll →
   3 píldoras → NTM → Tarjeta diaria (abajo)
═══════════════════════════════════════════ */
/* ─── calcPulsoNivel: 🟢🟡🟠🔴⚫ ─── */
const calcPulsoNivel = (day, state) => {
  const amenazas = (day.amenazas||[]).length;
  const impulsos = (day.impulsos_vistos||0);
  const asuntosN = day.asuntos_abiertos||0;
  const nicotina = (day.eventos||[]).filter(e=>e.categoria==="nicotina").length;
  const score = amenazas*3 + asuntosN*2 + nicotina*0.5 + (impulsos>10?5:0);
  if(score===0) return {nivel:"Presente",  e:"🟢", color:"#2D7A1A", pale:"#EBF5E3"};
  if(score<5)   return {nivel:"Vigilante", e:"🟡", color:"#C8941A", pale:"#FEF9EC"};
  if(score<10)  return {nivel:"Activado",  e:"🟠", color:"#8B4513", pale:"#FDF0E8"};
  if(score<18)  return {nivel:"Amenazado", e:"🔴", color:"#7C1A1A", pale:"#F7EBEB"};
  return         {nivel:"Saturado",  e:"⚫", color:"#1A1916", pale:"#F0EEE8"};
};

/* ─── INFO DE AMENAZA: qué es, cómo se siente, cómo se ve, cómo resolver ─── */
const AMENAZA_INFO = {
  rechazo: {
    titulo:"Rechazo",
    quees:"Tu cerebro interpreta una señal social como peligro real. La exclusión activa el mismo circuito que el dolor físico.",
    comoSiente:"Opresión en el pecho, ganas de desaparecer, impulso de revisar mensajes o buscar validación.",
    comoVe:"Interpretas indiferencia como rechazo. Lees entre líneas. Anticipas lo peor.",
    resolver:["Identifica si hay evidencia real o solo interpretación","Espera 30 min antes de actuar","Un rechazo no define tu valor"],
  },
  perdida: {
    titulo:"Pérdida",
    quees:"El cerebro entra en modo de duelo anticipado. Activa el sistema de apego para recuperar lo que siente que pierde.",
    comoSiente:"Nostalgia, vacío en el estómago, urgencia de contactar a alguien.",
    comoVe:"Todo te recuerda lo que ya no está. Idealizas el pasado.",
    resolver:["Nombra exactamente qué sientes que pierdes","¿Es real o anticipado?","El duelo necesita espacio, no solución"],
  },
  culpa: {
    titulo:"Culpa",
    quees:"Señal de que algo de tus valores fue violado. Útil en dosis pequeñas, destructiva en loop.",
    comoSiente:"Rumia el mismo evento, necesidad de explicarte o disculparte.",
    comoVe:"Te juzgas con más dureza que a cualquier otro.",
    resolver:["¿Puedes reparar algo concreto?","Si sí: hazlo. Si no: suéltalo","La culpa en loop no repara nada"],
  },
  verguenza: {
    titulo:"Vergüenza",
    quees:"Miedo a ser visto como deficiente o inaceptable. Más profunda que la culpa — no es 'hice algo malo' sino 'soy malo'.",
    comoSiente:"Querer esconderte, calor en la cara, silencio.",
    comoVe:"Magnificas los errores propios, minimizas los de otros.",
    resolver:["Separa lo que hiciste de quién eres","Habla con alguien de confianza","La vergüenza prospera en silencio"],
  },
  dinero: {
    titulo:"Dinero",
    quees:"Amenaza de escasez o pérdida de seguridad. El cerebro lo procesa como amenaza de supervivencia.",
    comoSiente:"Tensión en la quijada, pensamientos en loop sobre números, insomnio.",
    comoVe:"Catastrofizas el escenario financiero, ves el peor caso.",
    resolver:["¿Qué acción concreta puedes hacer HOY?","Si ninguna: no pienses más hoy","El loop mental no resuelve dinero"],
  },
  salud: {
    titulo:"Salud",
    quees:"El cuerpo detecta algo incierto y el cerebro lo amplifica. La incertidumbre médica activa el sistema de amenaza.",
    comoSiente:"Hipervigilancia corporal, buscar síntomas, dificultad para distraerte.",
    comoVe:"Buscas información que confirme el peor diagnóstico.",
    resolver:["¿Tienes una cita médica pendiente?","Haz lo que puedas y suelta el resto","Buscar síntomas en internet empeora la ansiedad"],
  },
  tiempo: {
    titulo:"Tiempo",
    quees:"Sensación de que el tiempo se agota o no alcanza. El cerebro entra en modo urgencia.",
    comoSiente:"Aceleración, incapacidad de relajarte, todo se siente urgente.",
    comoVe:"La lista nunca termina. Lo que haces no es suficiente.",
    resolver:["Elige UNA sola tarea para las próximas 2 horas","El resto puede esperar","La urgencia es una sensación, no un hecho"],
  },
  desempeno: {
    titulo:"Desempeño",
    quees:"Miedo a no ser suficientemente bueno. Activa el perfeccionismo como defensa.",
    comoSiente:"Procrastinación, autocrítica, compararte con otros.",
    comoVe:"Sobreestimas lo que los demás esperan de ti.",
    resolver:["¿Cuál es el estándar mínimo aceptable?","Haz eso primero","Hecho es mejor que perfecto"],
  },
  incertidumbre: {
    titulo:"Incertidumbre",
    quees:"No saber activa el mismo sistema que el peligro real. El cerebro prefiere un mal resultado conocido a uno bueno desconocido.",
    comoSiente:"Búsqueda compulsiva de información, necesidad de certeza, ansiedad difusa.",
    comoVe:"Intentas controlar variables que no dependen de ti.",
    resolver:["¿Qué puedes saber HOY?","Haz lo que puedas con lo que tienes","La incertidumbre es tolerable. Ya lo has comprobado"],
  },
  imagen: {
    titulo:"Imagen",
    quees:"Preocupación por cómo te perciben. El cerebro social monitorea constantemente la reputación.",
    comoSiente:"Necesidad de explicarte, revisar reacciones, compararte.",
    comoVe:"Imaginas que todos están evaluando lo mismo que tú.",
    resolver:["La mayoría piensa en sí misma, no en ti","¿Qué cambiaría si nadie te estuviera viendo?","Tu valor no depende de la aprobación"],
  },
  soledad: {
    titulo:"Soledad",
    quees:"Necesidad real de conexión. No es un defecto — es una señal de que el vínculo importa.",
    comoSiente:"Ganas de contactar a alguien, scroll pasivo, vacío.",
    comoVe:"Sientes que los demás están conectados y tú no.",
    resolver:["Contacta a alguien específico, no hagas scroll","La conexión real requiere iniciativa","El scroll pasivo no llena el vacío"],
  },
  control: {
    titulo:"Falta de control",
    quees:"Cuando algo importante escapa de tu influencia, el cerebro activa estrategias de micro-control.",
    comoSiente:"Irritabilidad, necesidad de planear todo, dificultad para delegar.",
    comoVe:"Ves caos donde otros ven normalidad.",
    resolver:["¿Qué SÍ puedes controlar ahora?","Haz eso y suelta el resto","El control total no existe — la aceptación sí"],
  },
};

/* ─── AMENAZA: partes del yo afectadas ─── */
const AMENAZA_YO = {
  rechazo: {
    parteAfectada:"Tu sistema de apego y autoestima social",
    yoAdulto:"El yo adulto puede recordar que el valor propio no depende de la aprobación ajena. Puede elegir no perseguir validación.",
    yoNino:"El niño que aprendió que ser rechazado era peligroso. Que si alguien no me quiere, algo está mal en mí.",
    yoPareja:"La parte que busca fusión y miedo al abandono. Interpreta distancia como señal de que el amor se acaba.",
  },
  perdida: {
    parteAfectada:"Tu sistema de apego y sentido de continuidad",
    yoAdulto:"Puede sostener el duelo sin huir de él. Sabe que perder no significa que algo estuvo mal.",
    yoNino:"El que aprendió a aferrarse para no perder. Que soltar es abandono.",
    yoPareja:"La parte que idealizó el vínculo. Que siente que perder a alguien es perder una parte de sí mismo.",
  },
  culpa: {
    parteAfectada:"Tu conciencia moral y tu crítico interno",
    yoAdulto:"Puede distinguir entre responsabilidad real y castigo autopunitivo. Puede reparar sin destruirse.",
    yoNino:"El que aprendió que portarse mal traía consecuencias graves. Que equivocarse es ser malo.",
    yoPareja:"La parte que carga culpa por no haber sido suficiente o haber fallado al otro.",
  },
  verguenza: {
    parteAfectada:"Tu identidad y tu sentido de merecimiento",
    yoAdulto:"Puede separar lo que hizo de quién es. Puede tolerar ser visto sin desaparecer.",
    yoNino:"El que aprendió que mostrar ciertos aspectos de sí mismo era peligroso o inaceptable.",
    yoPareja:"La parte que teme ser conocida de verdad y rechazada. Que usa máscaras para ser amada.",
  },
  dinero: {
    parteAfectada:"Tu sentido de seguridad y supervivencia",
    yoAdulto:"Puede separar circunstancias económicas de su valor como persona. Puede actuar sin pánico.",
    yoNino:"El que aprendió que el dinero equivale a seguridad y amor. Que sin dinero hay peligro.",
    yoPareja:"La parte que mide su aportación al vínculo en términos económicos. Que teme no ser suficiente proveedor.",
  },
  salud: {
    parteAfectada:"Tu sentido de control sobre el cuerpo y la vida",
    yoAdulto:"Puede hacer lo que está en su mano y tolerar la incertidumbre médica sin catastrofizar.",
    yoNino:"El que aprendió que el cuerpo puede traicionar sin aviso. Hipervigilancia como estrategia de supervivencia.",
    yoPareja:"La parte que teme ser una carga o perder al otro por enfermedad.",
  },
  tiempo: {
    parteAfectada:"Tu sentido de suficiencia y control del futuro",
    yoAdulto:"Puede priorizar, soltar lo no urgente, y confiar en que hay tiempo suficiente para lo importante.",
    yoNino:"El que aprendió que llegar tarde o no terminar traía crítica o castigo.",
    yoPareja:"La parte que siente que no tiene suficiente tiempo para el vínculo. Que la vida pasa y el amor se descuida.",
  },
  desempeno: {
    parteAfectada:"Tu autoestima basada en logros",
    yoAdulto:"Puede actuar sin necesitar ser el mejor. Separa esfuerzo de resultado y resultado de valor.",
    yoNino:"El que aprendió que el amor y la aprobación dependían de hacerlo bien. Que fallar era inaceptable.",
    yoPareja:"La parte que necesita ser admirada en el vínculo. Que teme decepcionar o ser visto como incompetente.",
  },
  incertidumbre: {
    parteAfectada:"Tu sistema nervioso y tu tolerancia a lo desconocido",
    yoAdulto:"Puede actuar con información incompleta. Tolera no saber sin necesitar controlar.",
    yoNino:"El que aprendió que lo impredecible era peligroso. Que anticipar era la única forma de estar seguro.",
    yoPareja:"La parte que necesita certeza en el vínculo. Que la ambigüedad del otro activa el sistema de amenaza.",
  },
  imagen: {
    parteAfectada:"Tu identidad social y tu necesidad de pertenencia",
    yoAdulto:"Puede actuar desde valores propios sin necesitar la aprobación constante del entorno.",
    yoNino:"El que aprendió que ser aceptado por el grupo era cuestión de supervivencia.",
    yoPareja:"La parte que cuida la imagen de la relación hacia afuera. Que le importa cómo los ven como pareja.",
  },
  soledad: {
    parteAfectada:"Tu sistema de apego y necesidad de conexión",
    yoAdulto:"Puede estar solo sin sentirlo como abandono. Puede buscar conexión desde la plenitud, no desde el vacío.",
    yoNino:"El que aprendió que estar solo era peligroso o señal de no ser querido.",
    yoPareja:"La parte que busca en el otro llenar el vacío de conexión. Que confunde presencia con amor.",
  },
  control: {
    parteAfectada:"Tu sentido de agencia y seguridad interna",
    yoAdulto:"Puede distinguir lo que depende de él y soltar lo demás. Confía en su capacidad de adaptarse.",
    yoNino:"El que aprendió a controlar el ambiente para sentirse seguro. Que la impredictibilidad era amenaza.",
    yoPareja:"La parte que intenta controlar al otro para sentirse seguro en el vínculo.",
  },
};

/* ─── INFO DE VECTOR ─── */
const VECTOR_INFO_DEEP = {
  construccion: {
    ejercicio:"Pausa de anclaje",
    desc:"Estás avanzando algo real. El cerebro está en modo productivo.",
    comoSiente:"Claridad, motivación, sensación de progreso.",
    comoVe:"La tarea importa. El tiempo vale.",
    opciones:[
      "Hacer una sola cosa más antes de parar",
      "Reconocer el avance sin minimizarlo",
      "Cerrar la sesión conscientemente",
    ],
  },
  exploracion: {
    ejercicio:"Dirección consciente",
    desc:"Tu mente busca posibilidades. Puede volverse dispersión.",
    comoSiente:"Curiosidad, apertura, ligera excitación.",
    comoVe:"Todo parece interesante. Quieres seguir cada hilo.",
    opciones:[
      "Anota las ideas y vuelve a la tarea",
      "Elige un solo hilo para seguir hoy",
      "Define cuándo termina la exploración",
    ],
  },
  evasion: {
    ejercicio:"Observar sin seguir",
    desc:"Tu mente huye de algo incómodo. El escape es temporal.",
    comoSiente:"Alivio momentáneo, luego más peso.",
    comoVe:"Lo que evitas se vuelve más grande.",
    opciones:[
      "Nombra exactamente qué estás evitando",
      "Quédate 2 minutos con la incomodidad sin hacer nada",
      "Pregunta: ¿esto ayuda o solo aplaza?",
    ],
  },
  ruminacion: {
    ejercicio:"Cambiar el canal",
    desc:"La mente da vueltas al mismo punto sin avanzar. Es un loop.",
    comoSiente:"Agotamiento mental, tensión, sensación de atrapado.",
    comoVe:"El mismo problema desde ángulos distintos, sin salida.",
    opciones:[
      "Escribe el pensamiento y cierra la libreta",
      "Movimiento físico: rompe el loop con el cuerpo",
      "Pregunta: ¿puedo hacer algo concreto AHORA?",
    ],
  },
};

/* ═══════════════════════════════════════════
   TAB HOY — v4 final
═══════════════════════════════════════════ */
function TabHoy({ state, day, updateDay, showToast, onUmbral, openScr, setModal, setTab, setEstadoUmbral, lugarActivo, setLugar }) {
  const tarjeta  = calcTarjeta(day);
  const prevKey  = Object.keys(state.days||{}).sort().filter(k=>k<todayKey()).slice(-1)[0];
  const prevDay  = prevKey ? state.days[prevKey] : null;
  const reporte  = calcReporte(day, prevDay);
  const pulso    = calcPulsoNivel(day, state);

  // Tarjeta de bienvenida: mostrar si hay datos de ayer y no se ha cerrado hoy
  const [mostrarBienvenida, setMostrarBienvenida] = useState(()=>{
    const conclusiones = generarConclusiones(state);
    const yaVio = sessionStorage.getItem("bp_bienvenida_"+todayKey());
    // Mostrar si hay conclusiones Y no se ha cerrado en esta sesión
    return conclusiones.length > 0 && !yaVio && !!prevKey;
  });
  const cerrarBienvenida = () => {
    sessionStorage.setItem("bp_bienvenida_"+todayKey(),"1");
    setMostrarBienvenida(false);
  };

  /* ── Estado emoción rápida ── */
  const [emoSelIdx, setEmoSelIdx] = useState(null);
  const [emoFase,   setEmoFase]   = useState(null);
  const [emoGenero, setEmoGenero] = useState(null);

  const esPositiva = (em) => ["😌","😊","✅","❤️"].includes(em?.e);

  const registrarEmocion = (em) => {
    setEmoSelIdx(EMOCIONES_RAPIDAS.indexOf(em));
    setEmoFase("genero");
  };

  const confirmarEmocion = (genero, accion) => {
    const em = EMOCIONES_RAPIDAS[emoSelIdx];
    const tipo = esPositiva(em) ? "agradable" : "incomoda";
    updateDay(dd=>({...dd,
      checkIns:[...(dd.checkIns||[]),{
        tipo, emocion:em.l, intensidad:tipo==="agradable"?7:6,
        genero:genero?.l||null, accion,
        timestamp:new Date().toISOString(),
      }],
    }));
    showToast(`${em.l}${genero?" · "+genero.l:""} ${accion}`, em.e);
    setEmoSelIdx(null); setEmoFase(null); setEmoGenero(null);
  };

  /* ── Lugar ── */
  const LUGARES = [
    {e:"🏠",l:"Casa"},{e:"🏥",l:"Consultorio"},{e:"🚗",l:"Auto"},
    {e:"🌳",l:"Parque"},{e:"🍽️",l:"Restaurante"},{e:"💼",l:"Oficina"},
    {e:"🛒",l:"Tienda"},{e:"✈️",l:"Viaje"},{e:"🏋️",l:"Gym"},{e:"🌙",l:"Nocturno"},
  ];
  const lugarMins = lugarActivo
    ? Math.floor((Date.now()-new Date(lugarActivo.desde).getTime())/60000) : 0;
  const lugarLabel = lugarMins<60?`${lugarMins}m`
    :`${Math.floor(lugarMins/60)}h${lugarMins%60?` ${lugarMins%60}m`:""}`;

  /* ── Sustancias ── */
  const SUST = [
    {e:"🚬",l:"Cigarro", tn:"Cigarro",cat:"nicotina"},
    {e:"💨",l:"IQOS",    tn:"IQOS",   cat:"nicotina"},
    {e:"🌬️",l:"Vape",  tn:"Vape",   cat:"nicotina"},
    {e:"🍺",l:"Alcohol",             cat:"alcohol"},
    {e:"🌿",l:"Mota",                cat:"mota"},
    {e:"📱",l:"Celular",             cat:"conducta"},
    {e:"💭",l:"Rumiación",           cat:"conducta"},
  ];
  const BIENESTARES_HOME = [
    {e:"🏃",l:"Ejercicio",special:"ejercicio"},
    {e:"🚶",l:"Caminé"},  {e:"🐕",l:"Mika"},
    {e:"😊",l:"Bien"},    {e:"😌",l:"Tranquilo"}, {e:"✅",l:"Satisfecho"},
    {e:"🧘",l:"Respiré"}, {e:"📖",l:"Leí"},       {e:"💼",l:"Trabajé"},
    {e:"🤝",l:"Conecté"}, {e:"🌳",l:"Naturaleza"},
  ];
  const EJERCICIOS_OPTS = [
    {e:"🚴",l:"Spinning",dur:45},{e:"🏃",l:"Correr",dur:30},{e:"🚶",l:"Caminar",dur:30},
    {e:"🏋️",l:"Pesas",dur:45},{e:"🧘",l:"Yoga",dur:40},{e:"🏊",l:"Natación",dur:45},
    {e:"⚡",l:"HIIT",dur:25},{e:"🚲",l:"Bici",dur:40},{e:"🥊",l:"Box",dur:40},
    {e:"🤸",l:"Calistenia",dur:35},{e:"🎾",l:"Tenis",dur:60},{e:"⛹️",l:"Básquet",dur:45},
    {e:"🏌️",l:"Golf",dur:90},{e:"🏄",l:"Otro",dur:30},
  ];
  const EMOCIONES_SUST = [
    "Ansiedad","Vacío","Cansancio","Frustración",
    "Incertidumbre","Bienestar","Ilusión","Neutro",
  ];

  const [mostrarEjercicio, setMostrarEjercicio] = useState(false);
  const [ejercicioSel,     setEjercicioSel]     = useState(null);
  const [ejercicioDur,     setEjercicioDur]      = useState("");
  const [sustMini,         setSustMini]          = useState(null);

  const getCount = (s) => s.tn
    ? (day.eventos||[]).filter(e=>e.tipo_nicotina===s.tn).length
    : (day.eventos||[]).filter(e=>e.categoria===s.cat).length;
  const getLast = (s) => {
    const evs = s.tn
      ? (day.eventos||[]).filter(e=>e.tipo_nicotina===s.tn)
      : (day.eventos||[]).filter(e=>e.categoria===s.cat);
    return evs.length ? evs[evs.length-1].timestamp : null;
  };
  const getBienCount = (b) => (day.bienestares||[]).filter(x=>x.l===b.l).length;
  const getBienLast  = (b) => {
    const evs=(day.bienestares||[]).filter(x=>x.l===b.l);
    return evs.length?evs[evs.length-1].timestamp:null;
  };

  const registrarSust = (s) => {
    updateDay(dd=>{
      const ev={categoria:s.cat,tipo_nicotina:s.tn||"",tipo_conducta:"Automático",
        timestamp:new Date().toISOString(),automatismo:true,lugar:lugarActivo?.nombre||""};
      const newEvs=[...(dd.eventos||[]),ev];
      const nics=newEvs.filter(e=>e.categoria==="nicotina");
      let esp=dd.espacio_ganado||0;
      if(nics.length>=2){
        const g=Math.floor((new Date(nics[nics.length-1].timestamp)-new Date(nics[nics.length-2].timestamp))/60000);
        if(g>0&&g<300) esp=Math.max(esp,g);
      }
      return{...dd,eventos:newEvs,espacio_ganado:esp,impulsos_vistos:(dd.impulsos_vistos||0)+1};
    });
    showToast(`${s.l} ✓`,s.e);
    setSustMini(s);
  };

  const registrarBienestar = (b) => {
    updateDay(dd=>({...dd,
      bienestares:[...(dd.bienestares||[]),{...b,timestamp:new Date().toISOString(),
        categoria:"bienestar",lugar:lugarActivo?.nombre||""}],
    }));
    showToast(`${b.l} ✓`,b.e);
  };

  /* ── Cápsula pulso: datos en tiempo real ── */
  const checkIns      = day.checkIns||[];
  const emojiLinea    = checkIns.slice(-6).map(ci=>
    ci.tipo==="agradable"?"😊":ci.intensidad>=7?"😰":ci.intensidad>=5?"😤":"😐"
  );
  const sustActivas   = SUST.filter(s=>getCount(s)>0);
  const fraseHoy      = TIMER_PHRASES[new Date().getDate()%TIMER_PHRASES.length];

  // Distribución de emociones del día (%)
  const emoDistrib = (() => {
    if(!checkIns.length) return [];
    const counts = {};
    checkIns.forEach(ci=>{ counts[ci.emocion]=(counts[ci.emocion]||0)+1; });
    const total = checkIns.length;
    return Object.entries(counts)
      .map(([em,cnt])=>({em,pct:Math.round(cnt/total*100)}))
      .sort((a,b)=>b.pct-a.pct)
      .slice(0,4);
  })();

  return (
    <div style={{padding:"12px 16px 8px",display:"flex",flexDirection:"column",gap:13}}>

      {/* ══ TARJETA BIENVENIDA — día 2+ ══ */}
      {mostrarBienvenida&&(
        <TarjetaBienvenida
          state={state} day={day}
          onClose={cerrarBienvenida}
          setModal={setModal}
        />
      )}

      {/* ══ 1. UMBRAL / SOS / LOGROS — 3 píldoras pasteles ══ */}
      <div style={{display:"flex",gap:8}}>
        <button onClick={onUmbral}
          style={{flex:1,background:"#E8F5F0",border:"1.5px solid #A8DCC8",borderRadius:14,
            padding:"11px 10px",cursor:"pointer",display:"flex",alignItems:"center",gap:8}}>
          <div style={{fontSize:24}}>⏱️</div>
          <div style={{flex:1,textAlign:"left"}}>
            <div style={{fontSize:15,fontWeight:800,color:"#1A5C4A",lineHeight:1}}>Umbral</div>
            <div style={{fontSize:13,color:"#1A5C4A",opacity:.7,marginTop:1}}>
              {(day.tolerancia_seg||0)>0?fmtSecs(day.tolerancia_seg):"Cronómetro"}
            </div>
          </div>
        </button>
        <button onClick={()=>openScr("sos")}
          style={{flex:1,background:"#FDF0F0",border:"1.5px solid #F0BBBB",borderRadius:14,
            padding:"11px 10px",cursor:"pointer",display:"flex",alignItems:"center",gap:8}}>
          <div style={{fontSize:24}}>🆘</div>
          <div style={{flex:1,textAlign:"left"}}>
            <div style={{fontSize:15,fontWeight:800,color:"#C0392B",lineHeight:1}}>SOS</div>
            <div style={{fontSize:13,color:"#C0392B",opacity:.7,marginTop:1}}>Intervenir</div>
          </div>
        </button>
        <button onClick={()=>setTab("trofeos")}
          style={{flex:1,background:"#FEF9EC",border:"1.5px solid #EDD87A",borderRadius:14,
            padding:"11px 10px",cursor:"pointer",display:"flex",alignItems:"center",gap:8}}>
          <div style={{fontSize:24}}>🏆</div>
          <div style={{flex:1,textAlign:"left"}}>
            <div style={{fontSize:15,fontWeight:800,color:"#B8920A",lineHeight:1}}>Logros</div>
            <div style={{fontSize:13,color:"#B8920A",opacity:.7,marginTop:1}}>Puntos</div>
          </div>
        </button>
      </div>

      {/* ══ 2. CÁPSULA PULSO — tocable, tiempo real ══ */}
      <button
        onClick={()=>setModal({type:"pulso_completo",data:{day,state,tarjeta,reporte,pulso,frase:fraseHoy}})}
        style={{width:"100%",background:"#fff",border:`1.5px solid ${pulso.color}20`,
          borderRadius:16,padding:"12px 14px",cursor:"pointer",textAlign:"left",
          boxShadow:`0 2px 12px ${pulso.color}12,0 0 0 1px rgba(0,0,0,.03)`}}>

        {/* Fila 1: pulso + emojis de check-ins */}
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:emojiLinea.length>0||sustActivas.length>0?8:0}}>
          <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
            <div style={{fontSize:22}}>{pulso.e}</div>
            <div>
              <div style={{fontSize:15,fontWeight:800,color:pulso.color,lineHeight:1}}>{pulso.nivel}</div>
              <div style={{fontSize:12,color:pulso.color,opacity:.65,marginTop:1,lineHeight:1}}>Toca para analizar →</div>
            </div>
          </div>
          {emojiLinea.length>0&&(
            <div style={{flex:1,overflowX:"auto",WebkitOverflowScrolling:"touch"}}>
              <div style={{display:"flex",gap:4,width:"max-content",paddingLeft:4}}>
                {emojiLinea.map((em,i)=>(
                  <div key={i} style={{fontSize:20,lineHeight:1}}>{em}</div>
                ))}
              </div>
            </div>
          )}
          {emojiLinea.length===0&&!sustActivas.length&&(
            <div style={{flex:1,fontSize:15,color:C.textLight,fontStyle:"italic"}}>
              Sin registros aún — empieza abajo
            </div>
          )}
        </div>

        {/* Fila 2: distribución de emociones */}
        {emoDistrib.length>0&&(
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:sustActivas.length>0?6:0}}>
            {emoDistrib.map(({em,pct})=>{
              const emoObj=EMOCIONES_RAPIDAS.find(e=>e.l===em);
              return(
                <div key={em} style={{display:"flex",alignItems:"center",gap:4,
                  background:"#F5F3EF",borderRadius:50,padding:"4px 10px"}}>
                  <span style={{fontSize:16}}>{emoObj?.e||"😐"}</span>
                  <span style={{fontSize:14,fontWeight:800,color:"#5C5C62"}}>{em}</span>
                  <span style={{fontSize:14,fontWeight:700,color:C.accent}}>{pct}%</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Fila 3: contadores de sustancias activas */}
        {sustActivas.length>0&&(
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {sustActivas.map(s=>{
              const cnt=getCount(s);
              const last=getLast(s);
              const col=COLOR_CAT(s.cat);
              return(
                <div key={s.l} style={{display:"flex",alignItems:"center",gap:4,
                  background:col.bg,borderRadius:10,padding:"5px 10px",
                  border:`1px solid ${col.border}`}}>
                  <span style={{fontSize:16}}>{s.e}</span>
                  <span style={{fontSize:16,fontWeight:800,color:col.text}}>{cnt}x</span>
                  {last&&<span style={{fontSize:12,color:col.text,opacity:.65}}>· {timeAgoExtended(last)}</span>}
                </div>
              );
            })}
          </div>
        )}
      </button>

      {/* ══ 3. LUGAR ACTIVO ══ */}
      <div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:7}}>
          <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",textTransform:"uppercase"}}>
            {lugarActivo?`${lugarActivo.emoji} ${lugarActivo.nombre} · ${lugarLabel}`:"📍 ¿Dónde estás?"}
          </div>
          {lugarActivo&&<button onClick={()=>setLugar(null)}
            style={{background:"none",border:"none",cursor:"pointer",fontSize:13,color:C.textMid,fontWeight:700}}>
            ✕
          </button>}
        </div>
        <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:3}}>
          <div style={{display:"flex",gap:7,width:"max-content"}}>
            {LUGARES.map(lg=>{
              const act=lugarActivo?.nombre===lg.l;
              return(
                <button key={lg.l} onClick={()=>setLugar(act?null:lg)}
                  style={{flexShrink:0,background:act?"#18181A":"#F5F3EF",
                    border:`1.5px solid ${act?"#18181A":"#E8E6E2"}`,
                    borderRadius:11,padding:"7px 10px",cursor:"pointer",
                    display:"flex",flexDirection:"column",alignItems:"center",gap:1,minWidth:50}}>
                  <div style={{fontSize:20}}>{lg.e}</div>
                  <div style={{fontSize:12,fontWeight:800,color:act?"#fff":"#5C5C62"}}>{lg.l}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══ 4. ESTADO / EMOCIÓN RÁPIDA ══ */}
      <div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:7}}>
          <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",textTransform:"uppercase"}}>
            ¿Cómo estás?
          </div>
          {/* Estado actual y tiempo desde último check-in */}
          {(()=>{
            const cis = day.checkIns||[];
            const ultimo = cis.slice(-1)[0];
            if(!ultimo) return null;
            const mins = Math.floor((Date.now()-new Date(ultimo.timestamp).getTime())/60000);
            const label = mins<60?`${mins}m`:mins<1440?`${Math.floor(mins/60)}h ${mins%60}m`:`${Math.floor(mins/1440)}d`;
            const emoObj = EMOCIONES_RAPIDAS.find(e=>e.l===ultimo.emocion);
            return(
              <div style={{display:"flex",alignItems:"center",gap:5,
                background:"#F5F3EF",borderRadius:50,padding:"4px 10px"}}>
                <span style={{fontSize:16}}>{emoObj?.e||"😐"}</span>
                <span style={{fontSize:13,fontWeight:700,color:"#5C5C62"}}>{ultimo.emocion}</span>
                <span style={{fontSize:13,color:C.accent,fontWeight:800}}>{label}</span>
              </div>
            );
          })()}
        </div>
        <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:3}}>
          <div style={{display:"flex",gap:7,width:"max-content"}}>
            {EMOCIONES_RAPIDAS.map((em,idx)=>{
              const isSel=emoSelIdx===idx;
              const pos=esPositiva(em);
              const cnt=(day.checkIns||[]).filter(ci=>ci.emocion===em.l).length;
              // Tiempo desde último registro de esta emoción
              const lastThisEmo=(day.checkIns||[]).filter(ci=>ci.emocion===em.l).slice(-1)[0];
              const minsAgo = lastThisEmo
                ? Math.floor((Date.now()-new Date(lastThisEmo.timestamp).getTime())/60000)
                : null;
              const tiempoLabel = minsAgo!==null
                ? minsAgo<60?`${minsAgo}m`:minsAgo<1440?`${Math.floor(minsAgo/60)}h`:`${Math.floor(minsAgo/1440)}d`
                : null;
              return(
                <button key={em.l} onClick={()=>isSel?setEmoSelIdx(null):registrarEmocion(em)}
                  style={{flexShrink:0,
                    background:isSel?(pos?"#EBF5E3":"#FDF0E8"):"#fff",
                    border:`2px solid ${isSel?"#5B7FFF":"#E8E6E2"}`,
                    borderRadius:12,padding:"10px 9px 8px",cursor:"pointer",textAlign:"center",
                    width:68,display:"flex",flexDirection:"column",alignItems:"center",gap:2,
                    position:"relative",
                    boxShadow:isSel?"0 0 0 2px #5B7FFF30":"0 1px 3px rgba(0,0,0,.06)"}}>
                  {cnt>0&&(
                    <div style={{position:"absolute",top:4,right:5,background:"#5B7FFF",color:"#fff",
                      borderRadius:10,padding:"1px 5px",fontSize:13,fontWeight:800,lineHeight:1.4}}>
                      {cnt}
                    </div>
                  )}
                  <div style={{fontSize:28}}>{em.e}</div>
                  <div style={{fontSize:13,fontWeight:700,color:isSel?"#5B7FFF":"#18181A",lineHeight:1,marginTop:2}}>{em.l}</div>
                  {tiempoLabel&&<div style={{fontSize:11,color:isSel?"#5B7FFF":C.accent,fontWeight:800,lineHeight:1,marginTop:1}}>{tiempoLabel}</div>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mini card emoción */}
        {emoSelIdx!==null&&emoFase==="genero"&&(()=>{
          const em=EMOCIONES_RAPIDAS[emoSelIdx];
          const pos=esPositiva(em);
          const opts=pos?QUE_GENERO_POS:QUE_GENERO_NEG;
          return(
            <div className="fi" style={{background:"#fff",borderRadius:14,padding:"12px",marginTop:9,
              border:"1.5px solid #E8E6E2",boxShadow:"0 2px 10px rgba(0,0,0,.08)"}}>
              <div style={{fontSize:15,fontWeight:700,color:"#5C5C62",marginBottom:9}}>
                {em.e} {em.l} — ¿Qué lo generó?
              </div>
              <div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:10}}>
                {opts.map(g=>(
                  <button key={g.l} onClick={()=>{setEmoGenero(g);setEmoFase("accion");}}
                    style={{padding:"7px 12px",borderRadius:50,fontSize:14,fontWeight:700,cursor:"pointer",
                      background:emoGenero?.l===g.l?"#5B7FFF":"#F5F3EF",
                      color:emoGenero?.l===g.l?"#fff":"#18181A",
                      border:`1px solid ${emoGenero?.l===g.l?"#5B7FFF":"#E8E6E2"}`}}>
                    {g.e} {g.l}
                  </button>
                ))}
              </div>
              <button onClick={()=>confirmarEmocion(null,"—")}
                style={{fontSize:14,color:"#A8A8B0",background:"none",border:"none",cursor:"pointer",fontWeight:700}}>
                Sin origen claro
              </button>
            </div>
          );
        })()}

        {emoSelIdx!==null&&emoFase==="accion"&&(()=>{
          const em=EMOCIONES_RAPIDAS[emoSelIdx];
          const pos=esPositiva(em);
          return(
            <div className="fi" style={{background:"#fff",borderRadius:14,padding:"12px",marginTop:9,
              border:"1.5px solid #E8E6E2",boxShadow:"0 2px 10px rgba(0,0,0,.08)"}}>
              <div style={{fontSize:15,fontWeight:700,color:"#5C5C62",marginBottom:10}}>
                {em.e} {em.l} · {emoGenero?.e} {emoGenero?.l}
              </div>
              <div style={{display:"flex",gap:9,marginBottom:8}}>
                {(pos?[
                  {a:"👍",l:"Me ayudó",        col:"#4A9E68",bg:"rgba(74,158,104,.1)", br:"rgba(74,158,104,.3)"},
                  {a:"👎",l:"Sigue igual",      col:"#C87030",bg:"rgba(200,112,48,.08)",br:"rgba(200,112,48,.2)"},
                ]:[
                  {a:"👍",l:"Puedo sostenerlo", col:"#5B7FFF",bg:"rgba(91,127,255,.08)",br:"rgba(91,127,255,.2)"},
                  {a:"👎",l:"Necesito ayuda",   col:"#C0392B",bg:"rgba(192,57,43,.07)", br:"rgba(192,57,43,.2)"},
                ]).map(o=>(
                  <button key={o.l} onClick={()=>{
                    confirmarEmocion(emoGenero, o.a);
                    if(o.l==="Necesito ayuda") {
                      const em2 = EMOCIONES_RAPIDAS[emoSelIdx];
                      setTimeout(()=>setModal({type:"intervencion_emocion",
                        data:{emocion:em2.l, genero:emoGenero?.l||""}}), 300);
                    }
                  }}
                    style={{flex:1,padding:"12px 8px",borderRadius:12,cursor:"pointer",textAlign:"center",
                      background:o.bg,border:`2px solid ${o.br}`}}>
                    <div style={{fontSize:22,marginBottom:4}}>{o.a}</div>
                    <div style={{fontSize:14,fontWeight:800,color:o.col}}>{o.l}</div>
                  </button>
                ))}
              </div>
              <button onClick={()=>{setEmoSelIdx(null);setEmoFase(null);setEmoGenero(null);}}
                style={{fontSize:13,color:"#A8A8B0",background:"none",border:"none",cursor:"pointer",fontWeight:700}}>
                Cancelar
              </button>
            </div>
          );
        })()}
      </div>

      {/* ══ 5. SUSTANCIAS — compactas ══ */}
      <div>
        <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",textTransform:"uppercase",marginBottom:7}}>
          Sustancias
        </div>
        <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:3}}>
          <div style={{display:"flex",gap:7,width:"max-content"}}>
            {SUST.map(s=>{
              const cnt=getCount(s);
              const last=getLast(s);
              const col=COLOR_CAT(s.cat);
              return(
                <button key={s.l} onClick={()=>registrarSust(s)}
                  style={{flexShrink:0,background:cnt>0?col.bg:"#fff",
                    border:`2px solid ${cnt>0?col.border:"#E8E6E2"}`,
                    borderRadius:12,padding:"10px 8px 8px",cursor:"pointer",textAlign:"center",
                    width:64,display:"flex",flexDirection:"column",alignItems:"center",gap:1,
                    position:"relative",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}
                  onPointerDown={e=>e.currentTarget.style.transform="scale(.93)"}
                  onPointerUp={e=>e.currentTarget.style.transform=""}
                  onPointerLeave={e=>e.currentTarget.style.transform=""}>
                  {cnt>0&&(
                    <div style={{position:"absolute",top:4,right:5,background:col.text,color:"#fff",
                      borderRadius:10,padding:"1px 5px",fontSize:13,fontWeight:800,lineHeight:1.4}}>
                      {cnt}
                    </div>
                  )}
                  <div style={{fontSize:28}}>{s.e}</div>
                  <div style={{fontSize:13,fontWeight:700,color:cnt>0?col.text:"#5C5C62",lineHeight:1.1,marginTop:2}}>{s.l}</div>
                  {last&&<div style={{fontSize:11,color:col.text,opacity:.6,lineHeight:1,marginTop:1}}>{timeAgoExtended(last)}</div>}
                </button>
              );
            })}
          </div>
        </div>
        {sustMini&&(
          <div className="fi" style={{background:"#fff",borderRadius:12,padding:"10px 12px",marginTop:8,
            border:"1.5px solid #E8E6E2",boxShadow:"0 2px 8px rgba(0,0,0,.07)"}}>
            <div style={{fontSize:14,fontWeight:700,color:"#5C5C62",marginBottom:8}}>
              {sustMini.e} ¿Qué predominaba?
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {EMOCIONES_SUST.map(em=>(
                <button key={em} onClick={()=>{
                  updateDay(dd=>{
                    const evs=[...(dd.eventos||[])];
                    if(evs.length>0) evs[evs.length-1]={...evs[evs.length-1],emocion:em};
                    return {...dd,eventos:evs};
                  });
                  showToast(`${em} ✓`,"✓");
                  setSustMini(null);
                }}
                  style={{padding:"7px 12px",borderRadius:50,fontSize:14,fontWeight:700,cursor:"pointer",
                    background:"#F5F3EF",color:"#18181A",border:"1px solid #E8E6E2"}}>
                  {em}
                </button>
              ))}
            </div>
            <button onClick={()=>setSustMini(null)}
              style={{fontSize:13,color:"#A8A8B0",background:"none",border:"none",cursor:"pointer",fontWeight:700,marginTop:7}}>
              Omitir
            </button>
          </div>
        )}
      </div>

      {/* ══ 6. BIENESTAR — compacto ══ */}
      <div>
        <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",textTransform:"uppercase",marginBottom:7}}>
          Bienestar
        </div>
        <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:3}}>
          <div style={{display:"flex",gap:7,width:"max-content"}}>
            {BIENESTARES_HOME.map(b=>{
              const cnt=getBienCount(b);
              const last=getBienLast(b);
              const lastEj=b.special==="ejercicio"?(day.ejercicios||[]).slice(-1)[0]:null;
              const ejCount=(day.ejercicios||[]).length;
              return(
                <button key={b.l} onClick={()=>b.special==="ejercicio"?setMostrarEjercicio(true):registrarBienestar(b)}
                  style={{flexShrink:0,background:"#E8F5F0",
                    border:`2px solid ${(cnt>0||ejCount>0)?"#1A5C4A30":"#C0E0D4"}`,
                    borderRadius:12,padding:"10px 8px 8px",cursor:"pointer",textAlign:"center",
                    width:64,display:"flex",flexDirection:"column",alignItems:"center",gap:1,
                    position:"relative",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}
                  onPointerDown={e=>e.currentTarget.style.transform="scale(.93)"}
                  onPointerUp={e=>e.currentTarget.style.transform=""}
                  onPointerLeave={e=>e.currentTarget.style.transform=""}>
                  {(cnt>0||ejCount>0)&&(
                    <div style={{position:"absolute",top:4,right:5,background:"#1A5C4A",color:"#fff",
                      borderRadius:10,padding:"1px 5px",fontSize:13,fontWeight:800,lineHeight:1.4}}>
                      {b.special==="ejercicio"?ejCount:cnt}
                    </div>
                  )}
                  <div style={{fontSize:28}}>{b.e}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#1A5C4A",lineHeight:1.1,marginTop:2}}>{b.l}</div>
                  {b.special==="ejercicio"?(
                    lastEj
                      ?<div style={{fontSize:11,color:"#1A5C4A",opacity:.6,lineHeight:1,marginTop:1}}>{lastEj.tipo} · {timeAgoExtended(lastEj.timestamp)}</div>
                      :<div style={{fontSize:11,color:"#1A5C4A",opacity:.4,lineHeight:1,marginTop:1}}>sin registro</div>
                  ):last?(
                    <div style={{fontSize:11,color:"#1A5C4A",opacity:.6,lineHeight:1,marginTop:1}}>{timeAgoExtended(last)}</div>
                  ):null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══ 7. REGISTRAR — ancho completo ══ */}
      <button onClick={()=>openScr("registrar")}
        style={{width:"100%",padding:"18px 20px",borderRadius:20,
          border:"1.5px solid #B8D4FF",
          background:"linear-gradient(135deg,#EEF4FF,#E8F0FF)",cursor:"pointer",
          display:"flex",alignItems:"center",gap:14,
          boxShadow:"0 2px 14px rgba(91,127,255,.15)"}}>
        <div style={{fontSize:32}}>⚡</div>
        <div style={{flex:1,textAlign:"left"}}>
          <div style={{fontSize:21,fontWeight:800,color:"#2D4FCC"}}>Registrar</div>
          <div style={{fontSize:14,color:"rgba(45,79,204,.55)",marginTop:1}}>Consumo · Impulso · Amenaza · Intervenir · Asunto</div>
        </div>
        <div style={{fontSize:20,color:"rgba(45,79,204,.3)"}}>›</div>
      </button>

      {reporte.length>0&&(
        <div style={{background:C.accentPale,borderRadius:12,padding:"10px 13px"}}>
          <div style={{fontSize:13,fontWeight:800,color:C.accent,letterSpacing:".07em",marginBottom:3}}>VS AYER</div>
          {reporte.map((r,i)=><div key={i} style={{fontSize:15,fontWeight:600,color:C.accent,lineHeight:1.8}}>· {r}</div>)}
        </div>
      )}

      <div style={{height:6}}/>

      {/* Modal ejercicio */}
      {mostrarEjercicio&&(
        <div className="modal-bg" onClick={()=>setMostrarEjercicio(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div className="pf" style={{fontSize:20,fontWeight:700}}>¿Qué ejercicio?</div>
              <button onClick={()=>setMostrarEjercicio(false)} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#5C5C62"}}>✕</button>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
              {EJERCICIOS_OPTS.map(ej=>(
                <button key={ej.l} onClick={()=>setEjercicioSel(ej)}
                  style={{padding:"10px 6px",borderRadius:12,
                    background:ejercicioSel?.l===ej.l?"rgba(74,158,104,.12)":"#fff",
                    border:`1.5px solid ${ejercicioSel?.l===ej.l?"#4A9E68":"#E8E6E2"}`,
                    cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                  <span style={{fontSize:22}}>{ej.e}</span>
                  <span style={{fontSize:13,fontWeight:700,color:ejercicioSel?.l===ej.l?"#4A9E68":"#18181A",textAlign:"center"}}>{ej.l}</span>
                </button>
              ))}
            </div>
            {ejercicioSel&&(
              <>
                <div style={{marginBottom:10}}>
                  <div style={{fontSize:14,fontWeight:700,color:"#5C5C62",marginBottom:7}}>Minutos</div>
                  <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                    {[20,30,40,45,60,75,90].map(m=>(
                      <button key={m} onClick={()=>setEjercicioDur(String(m))}
                        style={{padding:"8px 12px",borderRadius:10,fontSize:15,fontWeight:700,cursor:"pointer",
                          background:ejercicioDur===String(m)?"rgba(74,158,104,.12)":"#fff",
                          border:`1.5px solid ${ejercicioDur===String(m)?"#4A9E68":"#E8E6E2"}`,
                          color:ejercicioDur===String(m)?"#4A9E68":"#18181A"}}>
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
                <button className="btn btn-primary"
                  onClick={()=>{
                    const mins=parseInt(ejercicioDur||ejercicioSel.dur)||30;
                    const ej2={tipo:ejercicioSel.l,e:ejercicioSel.e,min:mins,timestamp:new Date().toISOString()};
                    updateDay(dd=>({...dd,
                      ejercicios:[...(dd.ejercicios||[]),ej2],
                      bienestares:[...(dd.bienestares||[]),{e:ejercicioSel.e,
                        l:`${ejercicioSel.l} ${mins}min`,cat:"bienestar",vector:"construccion",
                        timestamp:new Date().toISOString(),categoria:"bienestar"}],
                    }));
                    showToast(`${ejercicioSel.l} ${mins}min ✓`,ejercicioSel.e);
                    setMostrarEjercicio(false);setEjercicioSel(null);setEjercicioDur("");
                  }}>
                  Guardar ejercicio
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function TabUmbral({ day, updateDay, state, save, showToast, openScr, estadoInicial, onClearEstado }) {
  const [estadoSel, setEstadoSel] = useState(null);
  const mapa = calcMapaPersonal(state.days||{});

  // Auto-seleccionar territorio si viene desde home
  useEffect(() => {
    if (estadoInicial) {
      // mapear territorio a key de ESTADOS_UMBRAL
      const map = { "Vacío":"Vacío", "Incertidumbre":"Incertidumbre", "Soledad":"Soledad", "Activación":"Activación" };
      const matched = ESTADOS_UMBRAL.find(e=>e.key===map[estadoInicial]||e.key===estadoInicial);
      if (matched) setEstadoSel(matched);
      if (onClearEstado) onClearEstado();
    }
  }, [estadoInicial]);

  const ESTADOS_UMBRAL = [
    { key:"Vacío",         e:"⚪", l:"Vacío",          color:"#1A3A5C", pale:"#EBF0F7" },
    { key:"Incertidumbre", e:"🟠", l:"Incertidumbre",  color:"#8B4513", pale:"#FDF0E8" },
    { key:"Soledad",       e:"🟣", l:"Soledad",        color:"#3D1A5C", pale:"#F0EBF7" },
    { key:"Activación",    e:"🔵", l:"Activación",     color:"#C8941A", pale:"#FEF9EC" },
  ];

  return (
    <div style={{padding:16,display:"flex",flexDirection:"column",gap:14}}>
      <div className="pf" style={{fontSize:28,fontWeight:700,marginTop:4}}>Umbral</div>

      {/* NTM */}
      <button onClick={() => openScr("ntm")}
        style={{width:"100%",padding:"20px",borderRadius:20,border:"none",background:C.text,
          cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:16}}>
        <div style={{fontSize:36}}>⏱️</div>
        <div style={{flex:1}}>
          <div className="pf" style={{fontSize:23,fontWeight:700,color:"#fff"}}>No Te Muevas Todavía</div>
          <div style={{fontSize:16,color:"rgba(255,255,255,.4)",marginTop:2}}>Cronómetro libre · aguanta lo que puedas</div>
          {(day.tolerancia_seg||0)>0 && (
            <div style={{fontSize:15,color:"rgba(255,255,255,.55)",marginTop:4}}>
              Hoy: {fmtSecs(day.tolerancia_seg||0)}
            </div>
          )}
        </div>
        <div style={{fontSize:20,color:"rgba(255,255,255,.25)"}}>›</div>
      </button>

      {/* ── ESTADOS + INTERVENCIONES ── */}
      <div className="card">
        <div style={{marginBottom:12}}>
          <div className="lbl" style={{marginBottom:4}}>¿Cómo estás ahora?</div>
          <div style={{fontSize:16,color:C.textMid}}>Toca para ver la intervención.</div>
        </div>
        {/* Píldoras horizontales — pequeñas, todas visibles */}
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:estadoSel?14:0}}>
          {ESTADOS_UMBRAL.map(est=>{
            const isSel=estadoSel?.key===est.key;
            return(
              <button key={est.key}
                onClick={()=>setEstadoSel(isSel?null:est)}
                style={{background:isSel?est.color:est.pale,
                  border:`2px solid ${est.color}${isSel?"":"30"}`,
                  borderRadius:100,padding:"9px 16px",cursor:"pointer",
                  display:"flex",alignItems:"center",gap:7,transition:"all .15s"}}>
                <span style={{fontSize:18}}>{est.e}</span>
                <span style={{fontSize:16,fontWeight:800,color:isSel?"#fff":est.color}}>{est.l}</span>
              </button>
            );
          })}
        </div>

        {/* Panel de intervención desplegable */}
        {estadoSel && INTERVENCIONES[estadoSel.key] && (() => {
          const interv = INTERVENCIONES[estadoSel.key];
          const rutaP = mapa.find(r=>r.emocion===estadoSel.key);
          return (
            <div style={{padding:"18px",background:estadoSel.pale,borderTop:`1px solid ${estadoSel.color}30`,animation:"fi .2s ease"}}>

              {/* Ruta personal si existe */}
              {rutaP && rutaP.conducta && VECTORES[rutaP.vector] && (
                <div style={{background:"rgba(0,0,0,.06)",borderRadius:14,padding:"12px 16px",marginBottom:14}}>
                  <div style={{fontSize:13,fontWeight:700,color:estadoSel.color,letterSpacing:".06em",marginBottom:6}}>TU RUTA FRECUENTE</div>
                  <div style={{fontSize:17,fontWeight:700,color:estadoSel.color}}>
                    {estadoSel.l} → {rutaP.conducta} → {VECTORES[rutaP.vector].nombre}
                  </div>
                </div>
              )}

              {/* Qué pasa */}
              <div style={{marginBottom:14}}>
                <div style={{fontSize:13,fontWeight:700,color:estadoSel.color,letterSpacing:".06em",marginBottom:6}}>QUÉ ESTÁ PASANDO</div>
                <div style={{fontSize:16,color:C.text,lineHeight:1.85}}>{interv.quePasa}</div>
              </div>

              {/* Qué NO hacer */}
              <div style={{marginBottom:14}}>
                <div style={{fontSize:13,fontWeight:700,color:estadoSel.color,letterSpacing:".06em",marginBottom:6}}>QUÉ NO HACER AHORA</div>
                {interv.queNO.map((q,i)=>(
                  <div key={i} style={{fontSize:16,color:C.textMid,lineHeight:1.85}}>✗ {q}</div>
                ))}
              </div>

              {/* Intervención */}
              <div style={{background:estadoSel.color,borderRadius:14,padding:"14px 16px",marginBottom:14}}>
                <div style={{fontSize:13,fontWeight:700,color:"rgba(255,255,255,.6)",letterSpacing:".06em",marginBottom:8}}>INTERVENCIÓN</div>
                {interv.intervencion.map((paso,i)=>(
                  <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
                    <div style={{color:"rgba(255,255,255,.5)",fontSize:15,marginTop:1}}>{i+1}.</div>
                    <div style={{fontSize:16,color:"#fff",lineHeight:1.8}}>{paso}</div>
                  </div>
                ))}
              </div>

              {/* Qué ayuda / no ayuda */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                <div style={{background:"rgba(255,255,255,.6)",borderRadius:12,padding:"12px"}}>
                  <div style={{fontSize:13,fontWeight:700,color:C.green,marginBottom:6}}>✓ SÍ AYUDA</div>
                  {interv.queAyuda.map((q,i)=><div key={i} style={{fontSize:15,color:C.text,lineHeight:1.8}}>· {q}</div>)}
                </div>
                <div style={{background:"rgba(255,255,255,.6)",borderRadius:12,padding:"12px"}}>
                  <div style={{fontSize:13,fontWeight:700,color:C.warn,marginBottom:6}}>✗ NO AYUDA</div>
                  {interv.queNOAyuda.map((q,i)=><div key={i} style={{fontSize:15,color:C.text,lineHeight:1.8}}>· {q}</div>)}
                </div>
              </div>

              {/* Botón: activar NTM desde aquí */}
              <button onClick={() => openScr("ntm")}
                style={{width:"100%",background:estadoSel.color,border:"none",borderRadius:14,
                  padding:"14px",cursor:"pointer",color:"#fff",fontSize:17,fontWeight:700,
                  fontFamily:"'DM Sans',sans-serif"}}>
                ⏱️ Activar cronómetro ahora
              </button>
            </div>
          );
        })()}
      </div>

      {/* VECTOR */}
      <button onClick={() => openScr("vector")}
        style={{width:"100%",padding:"16px 18px",borderRadius:18,
          border:`1.5px solid ${C.gold}`,background:C.goldPale,cursor:"pointer",
          textAlign:"left",display:"flex",alignItems:"center",gap:12}}>
        <div style={{fontSize:28}}>🎯</div>
        <div style={{flex:1}}>
          <div style={{fontSize:18,fontWeight:700,color:C.gold}}>Registrar Vector</div>
          <div style={{fontSize:15,color:C.textMid,marginTop:2}}>Disparador → Emoción → Impulso → Vector</div>
          {(day.vectorEvents||[]).length>0 && <div style={{fontSize:15,color:C.gold,marginTop:4}}>{day.vectorEvents.length} hoy</div>}
        </div>
        <div style={{fontSize:16,color:C.gold}}>›</div>
      </button>

      {/* ── MAPA PERSONAL ── */}
      {mapa.length > 0 && (
        <div className="card">
          <div className="lbl" style={{marginBottom:14}}>Mi mapa personal</div>
          <div style={{fontSize:15,color:C.textMid,marginBottom:14,lineHeight:1.8}}>
            Tus rutas más frecuentes aprendidas de tu historial.
          </div>
          {mapa.map((r,i) => (
            <div key={i} style={{borderBottom:`1px solid ${C.border}`,padding:"12px 0",lastChild:{borderBottom:"none"}}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
                <div style={{width:24,height:24,borderRadius:100,background:C.surfaceAlt,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:14,fontWeight:700,color:C.textMid,flexShrink:0}}>{i+1}</div>
                <div style={{fontSize:17,fontWeight:700,color:C.text}}>
                  {r.emocion}
                  {r.conducta && <span style={{color:C.textMid,fontWeight:400}}> → {r.conducta}</span>}
                  {r.vector && VECTORES[r.vector] && <span style={{color:VECTORES[r.vector].color,fontWeight:400}}> → {VECTORES[r.vector].nombre}</span>}
                </div>
              </div>
              <div style={{fontSize:14,color:C.textLight,marginLeft:34}}>{r.count} registro{r.count>1?"s":""}</div>
            </div>
          ))}
        </div>
      )}

      {/* Vectores del día */}
      {(() => {
        const vectores = day.vectores||{};
        const hasV = Object.values(vectores).some(v=>v>0);
        if(!hasV) return null;
        const sorted = Object.entries(vectores).filter(([k])=>VECTORES[k]).sort(([,a],[,b])=>b-a);
        return (
          <div className="card">
            <div className="lbl" style={{marginBottom:14}}>Vectores de hoy</div>
            {sorted.map(([key,pct]) => {
              const vi = VECTORES[key];
              return (
                <div key={key} style={{marginBottom:12}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <span style={{fontSize:18}}>{vi.emoji}</span>
                      <div>
                        <div style={{fontSize:16,fontWeight:700,color:vi.color}}>{vi.nombre}</div>
                        <div style={{fontSize:14,color:C.textMid,fontStyle:"italic"}}>"{vi.frase}"</div>
                      </div>
                    </div>
                    <div style={{fontSize:19,fontWeight:700,color:vi.color}}>{pct}%</div>
                  </div>
                  <div className="pb"><div className="pf2" style={{width:`${pct}%`,background:vi.color}}/></div>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* Músculos */}
      <div className="card">
        <div className="lbl" style={{marginBottom:12}}>Músculos entrenados (acumulado)</div>
        {[{key:"silencio",e:"🌿",l:"Silencio",c:C.accent},{key:"vacio",e:"🌊",l:"Vacío",c:C.blue},{key:"incertidumbre",e:"🎯",l:"Incertidumbre",c:C.rose},{key:"activacion",e:"⚡",l:"Activación",c:C.amber}].map(m => {
          const pct = Math.min(100,Math.round(state.muscles?.[m.key]||0));
          return (
            <div key={m.key} style={{marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <span style={{fontSize:16,fontWeight:600}}>{m.e} {m.l}</span>
                <span style={{fontSize:15,color:C.textMid}}>{pct}%</span>
              </div>
              <div className="pb"><div className="pf2" style={{width:`${pct}%`,background:m.c}}/></div>
            </div>
          );
        })}
        <div style={{fontSize:14,color:C.textLight,marginTop:4}}>El acumulado nunca se borra.</div>
      </div>

      <div style={{height:8}}/>
    </div>
  );
}

function TabTendencias({ state }) {
  const [varSel, setVarSel] = useState("nicotina");
  const [rango, setRango] = useState("semana");

  const hoyK = todayKey();
  const allKeys = Object.keys(state.days||{}).sort().filter(k=>k<=hoyK);

  const keysPorRango = {
    semana: allKeys.slice(-7),
    mes:    allKeys.slice(-30),
    todo:   allKeys,
  };
  const keys = keysPorRango[rango]||[];
  const days = keys.map(k=>state.days[k]).filter(Boolean);

  const VARS = {
    nicotina:    {label:"Nicotina",    color:"#C87030", fn:d=>(d.eventos||[]).filter(e=>e.categoria==="nicotina").length,      fmt:v=>`${v}`},
    alcohol:     {label:"Alcohol",     color:"#7C2D42", fn:d=>(d.eventos||[]).filter(e=>e.categoria==="alcohol").length,        fmt:v=>`${v}`},
    mota:        {label:"Mota",        color:"#4A9E68", fn:d=>(d.eventos||[]).filter(e=>e.categoria==="mota").length,           fmt:v=>`${v}`},
    digital:     {label:"Digital",     color:"#5B4FD4", fn:d=>(d.eventos||[]).filter(e=>e.categoria==="conducta").length,       fmt:v=>`${v}`},
    tolerancia:  {label:"Tolerancia",  color:"#5B7FFF", fn:d=>Math.round((d.tolerancia_seg||0)/60),                            fmt:v=>`${v}m`},
    observacion: {label:"Observados",  color:"#2D7A1A", fn:d=>d.tolerancia_observacion||0,                                     fmt:v=>`${v}`},
    sentencias:  {label:"Sent. evit.", color:"#8B4513", fn:d=>d.sentencias_evitadas||0,                                        fmt:v=>`${v}`},
    bienestar:   {label:"Bienestar",   color:"#1A5C4A", fn:d=>(d.bienestares||[]).length+(d.ejercicios||[]).length,            fmt:v=>`${v}`},
    ejercicio:   {label:"Ejercicio m.",color:"#4A9E68", fn:d=>(d.ejercicios||[]).reduce((s,e)=>s+(e.min||0),0),               fmt:v=>`${v}m`},
    pausas:      {label:"Pausas NTM",  color:"#18181A", fn:d=>d.pausas||0,                                                     fmt:v=>`${v}`},
  };

  const varInfo = VARS[varSel];
  const vals = days.map(d=>varInfo.fn(d));
  const basal = state.basales?.[varSel]||null;
  // Use p95 to cap scale so one outlier doesn't collapse all other bars
  const sorted = [...vals].filter(v=>v>0).sort((a,b)=>a-b);
  const p95 = sorted.length>3 ? sorted[Math.floor(sorted.length*0.95)] : (sorted.slice(-1)[0]||1);
  const maxVal = Math.max(p95, 1);

  const fmtKey = (k) => {
    const d=parseInt(k.slice(8,10));
    const m=["","Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"][parseInt(k.slice(5,7))];
    return `${d} ${m}`;
  };

  // Gráfica del día actual (hoy) — barras horizontales descendentes
  const dayHoy = state.days[hoyK];
  const hoyData = dayHoy ? Object.entries(VARS)
    .map(([k,v])=>({k,label:v.label,color:v.color,val:v.fn(dayHoy)}))
    .filter(x=>x.val>0)
    .sort((a,b)=>b.val-a.val) : [];
  const hoyMax = hoyData.length>0 ? Math.max(...hoyData.map(x=>x.val)) : 1;

  return(
    <div style={{padding:"16px 16px 40px"}}>
      <div className="pf" style={{fontSize:28,fontWeight:700,marginBottom:4}}>Tendencias</div>

      {/* ── GRÁFICA DE HOY ── */}
      {hoyData.length>0&&(
        <div className="card" style={{marginBottom:16}}>
          <div style={{fontSize:16,fontWeight:800,color:"#18181A",marginBottom:12}}>Hoy en números</div>
          {hoyData.map(x=>(
            <div key={x.k} style={{marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <span style={{fontSize:15,fontWeight:700,color:"#18181A"}}>{x.label}</span>
                <span style={{fontSize:16,fontWeight:800,color:x.color}}>{VARS[x.k].fmt(x.val)}</span>
              </div>
              <div style={{height:10,background:"#F0EEE8",borderRadius:6,overflow:"hidden"}}>
                <div style={{height:"100%",
                  width:`${Math.round((x.val/hoyMax)*100)}%`,
                  background:x.color,borderRadius:6,
                  transition:"width .4s ease"}}/>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── COMPARATIVO HISTÓRICO ── */}
      <div style={{fontSize:14,fontWeight:800,color:C.textMid,letterSpacing:".07em",textTransform:"uppercase",marginBottom:10}}>
        Comparativo histórico
      </div>

      {/* Selector de variable */}
      <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",marginBottom:10,paddingBottom:4}}>
        <div style={{display:"flex",gap:7,width:"max-content"}}>
          {Object.entries(VARS).map(([k,v])=>(
            <button key={k} onClick={()=>setVarSel(k)}
              style={{padding:"8px 14px",borderRadius:50,fontSize:15,fontWeight:700,cursor:"pointer",flexShrink:0,
                background:varSel===k?v.color:"#fff",
                color:varSel===k?"#fff":v.color,
                border:`1.5px solid ${varSel===k?v.color:v.color+"40"}`,
                boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rango */}
      <div style={{display:"flex",gap:8,marginBottom:14}}>
        {[["semana","7 días"],["mes","30 días"],["todo","Todo"]].map(([k,l])=>(
          <button key={k} onClick={()=>setRango(k)}
            style={{flex:1,padding:"9px",borderRadius:12,fontSize:15,fontWeight:700,cursor:"pointer",
              background:rango===k?"#18181A":"#fff",color:rango===k?"#fff":"#5C5C62",
              border:`1px solid ${rango===k?"#18181A":"#E8E6E2"}`}}>
            {l}
          </button>
        ))}
      </div>

      {/* Gráfica barras verticales */}
      {days.length>0?(
        <div className="card" style={{marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div style={{fontSize:17,fontWeight:800,color:varInfo.color}}>{varInfo.label}</div>
            {basal&&<div style={{fontSize:14,color:C.textMid}}>Basal: {basal}</div>}
          </div>

          {/* Contenedor de barras */}
          <div style={{position:"relative",height:180,marginBottom:24}}>
            {/* Línea de basal */}
            {basal&&(
              <div style={{position:"absolute",left:0,right:0,
                bottom:`${Math.min(95,Math.round((basal/maxVal)*100))}%`,
                borderTop:`2px dashed ${varInfo.color}`,opacity:.55,zIndex:1,pointerEvents:"none"}}>
                <span style={{position:"absolute",right:2,top:-18,fontSize:11,
                  color:varInfo.color,fontWeight:800,background:"#fff",padding:"1px 5px",borderRadius:4}}>
                  basal {basal}
                </span>
              </div>
            )}
            {/* Barras */}
            <div style={{display:"flex",alignItems:"flex-end",height:"100%",gap:rango==="todo"?2:6}}>
              {keys.map((k,i)=>{
                const v=vals[i];
                const h=maxVal>0?Math.round((v/maxVal)*100):0;
                const isToday=k===hoyK;
                return(
                  <div key={k} style={{flex:1,display:"flex",flexDirection:"column",
                    alignItems:"center",height:"100%",justifyContent:"flex-end",position:"relative"}}>
                    {v>0&&<div style={{fontSize:11,fontWeight:800,color:varInfo.color,
                      marginBottom:2,position:"absolute",bottom:`${h}%`,whiteSpace:"nowrap"}}>
                      {varInfo.fmt(v)}
                    </div>}
                    <div style={{width:"100%",minWidth:rango==="todo"?3:undefined,
                      height:`${h}%`,minHeight:v>0?2:0,
                      background:isToday?varInfo.color:varInfo.color+"80",
                      borderRadius:"4px 4px 0 0",transition:"height .4s ease"}}/>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Etiquetas de fechas */}
          <div style={{display:"flex",gap:rango==="todo"?2:6,marginTop:4,overflowX:"hidden"}}>
            {keys.map((k,i)=>{
              const isToday=k===hoyK;
              if(rango==="todo"&&keys.length>14&&i%3!==0) return <div key={k} style={{flex:1}}/>;
              return(
                <div key={k} style={{flex:1,textAlign:"center",fontSize:11,fontWeight:isToday?800:600,
                  color:isToday?varInfo.color:C.textLight,whiteSpace:"nowrap",overflow:"hidden"}}>
                  {isToday?"hoy":k.slice(8,10)}
                </div>
              );
            })}
          </div>

          {/* Stats */}
          {vals.length>0&&(
            <div style={{borderTop:`1px solid ${C.border}`,paddingTop:10,marginTop:12,display:"flex",gap:16}}>
              {[
                ["Hoy",varInfo.fmt(vals[vals.length-1]||0)],
                ["Prom.",varInfo.fmt(Math.round(vals.reduce((a,b)=>a+b,0)/vals.length))],
                ["Máx.",varInfo.fmt(maxVal)],
                ...(vals.length>1?[["Ayer",varInfo.fmt(vals[vals.length-2]||0)]]:[] ),
              ].map(([l,v])=>(
                <div key={l}>
                  <div style={{fontSize:12,color:C.textMid,marginBottom:2}}>{l}</div>
                  <div style={{fontSize:18,fontWeight:800,color:varInfo.color}}>{v}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ):(
        <div className="card" style={{textAlign:"center",padding:"32px 20px",color:C.textMid}}>
          Sin datos para este período
        </div>
      )}

      {/* Tendencia */}
      {vals.length>=3&&(()=>{
        const mid=Math.ceil(vals.length/2);
        const first=vals.slice(0,mid).reduce((a,b)=>a+b,0)/mid;
        const last=vals.slice(-mid).reduce((a,b)=>a+b,0)/mid;
        const diff=last-first;
        const pct=first>0?Math.round(Math.abs(diff)/first*100):0;
        if(pct<5) return null;
        const isGood=["tolerancia","observacion","bienestar","ejercicio","sentencias","pausas"].includes(varSel);
        const positive=isGood?(diff>0):(diff<0);
        return(
          <div style={{background:positive?"rgba(74,158,104,.08)":"rgba(192,57,43,.06)",
            border:`1px solid ${positive?"rgba(74,158,104,.2)":"rgba(192,57,43,.15)"}`,
            borderRadius:14,padding:"12px 16px",marginBottom:14}}>
            <div style={{fontSize:16,fontWeight:700,color:positive?"#4A9E68":"#C0392B"}}>
              {diff>0?"↑":"↓"} {pct}% vs período anterior
            </div>
            <div style={{fontSize:15,color:C.textMid,marginTop:3,lineHeight:1.8}}>
              {positive
                ?`${varInfo.label} va en la dirección correcta.`
                :`${varInfo.label} ${diff>0?"subiendo":"bajando"}. Observa qué lo correlaciona.`}
            </div>
          </div>
        );
      })()}

      {/* Conclusiones */}
      {(()=>{
        const concls=generarConclusiones(state);
        if(!concls.length) return null;
        return(
          <div style={{marginTop:4}}>
            <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",marginBottom:10}}>PATRONES DETECTADOS</div>
            {concls.map((c,i)=>(
              <div key={i} style={{background:"#F5F3EF",borderRadius:14,padding:"12px 14px",marginBottom:9,
                borderLeft:`3px solid ${c.tipo==="progreso"?"#4A9E68":c.tipo==="patron"?"#C87030":c.tipo==="lugar"?"#5B7FFF":"#A8A8B0"}`}}>
                <div style={{display:"flex",gap:6,alignItems:"center",marginBottom:4}}>
                  <span style={{fontSize:16}}>{c.emoji}</span>
                  <span style={{fontSize:13,fontWeight:800,color:"#5C5C62",textTransform:"uppercase",letterSpacing:".06em"}}>{c.titulo}</span>
                </div>
                <div style={{fontSize:15,color:"#18181A",lineHeight:1.85,marginBottom:4}}>{c.texto}</div>
                <div style={{fontSize:14,color:"#5B7FFF",fontWeight:700}}>→ {c.accion}</div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* ── ASOCIACIONES ── */}
      {(()=>{
        const asoc=calcAsociaciones(state);
        const hasData=asoc.emoSust.length>0||asoc.horaAct.length>0||asoc.lugarCons.length>0||asoc.fantNec.length>0;
        if(!hasData) return null;
        return(
          <div style={{marginTop:6}}>
            <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".07em",marginBottom:10}}>CADENA CAUSAL</div>
            {asoc.emoSust.length>0&&(
              <div className="card" style={{marginBottom:10}}>
                <div style={{fontSize:14,fontWeight:800,color:"#C87030",marginBottom:8}}>Emoción → Sustancia</div>
                {asoc.emoSust.map(([k,v])=>(
                  <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                    <div style={{fontSize:14,color:"#18181A",fontWeight:600}}>{k}</div>
                    <div style={{background:"#FDF5EE",borderRadius:8,padding:"3px 10px",fontSize:13,fontWeight:800,color:"#C87030"}}>{v}x</div>
                  </div>
                ))}
              </div>
            )}
            {asoc.horaAct.length>0&&(
              <div className="card" style={{marginBottom:10}}>
                <div style={{fontSize:14,fontWeight:800,color:"#5B7FFF",marginBottom:8}}>Hora → Activación</div>
                {asoc.horaAct.map(([k,v])=>{
                  const max=Math.max(...asoc.horaAct.map(([,x])=>x));
                  return(
                    <div key={k} style={{marginBottom:7}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                        <span style={{fontSize:14,fontWeight:700,color:"#18181A"}}>{k}</span>
                        <span style={{fontSize:13,fontWeight:800,color:"#5B7FFF"}}>{v}</span>
                      </div>
                      <div style={{height:7,background:"#E8E6E2",borderRadius:4,overflow:"hidden"}}>
                        <div style={{height:"100%",width:`${Math.round((v/max)*100)}%`,background:"#5B7FFF",borderRadius:4}}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {asoc.fantNec.length>0&&(
              <div className="card" style={{marginBottom:10}}>
                <div style={{fontSize:14,fontWeight:800,color:"#3D1A8C",marginBottom:8}}>Fantasía buscaba</div>
                {asoc.fantNec.map(([k,v])=>(
                  <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                    <div style={{fontSize:14,color:"#18181A",fontWeight:600}}>{k}</div>
                    <div style={{background:"#F0F0FF",borderRadius:8,padding:"3px 10px",fontSize:13,fontWeight:800,color:"#3D1A8C"}}>{v}x</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      <div style={{height:10}}/>
    </div>
  );
}

/* ─── Sistema de puntos ─── */
const calcPuntos = (state) => {
  let pts = 0;
  Object.values(state.days||{}).forEach(day => {
    pts += (day.impulsos_no_obedecidos||0) * 10;
    pts += (day.pausas||0) * 5;
    pts += Math.floor((day.tolerancia_seg||0)/60) * 2;
    pts += (day.bienestares||[]).length * 8;
    pts += (day.ejercicios||[]).length * 15;
    pts += (day.tolerancia_observacion||0) * 12;
    pts += (day.sentencias_evitadas||0) * 12;
    pts += (day.checkIns||[]).filter(c=>c.tipo==="agradable").length * 4;
    if(day.awakened) pts += 5;
    if(day.closed)   pts += 5;
    pts += (day.eventos||[]).filter(e=>e.deteccion==="Antes").length * 15;
    pts += (day.eventos||[]).filter(e=>e.categoria==="vector_mental").length * 8;
  });
  return Math.max(0, pts);
};
const NIVELES = [
  {min:0,   max:99,   nombre:"Observador",   emoji:"👁️"},
  {min:100, max:299,  nombre:"Detectando",   emoji:"🔍"},
  {min:300, max:599,  nombre:"Pausando",     emoji:"⏸️"},
  {min:600, max:999,  nombre:"Eligiendo",    emoji:"🎯"},
  {min:1000,max:1799, nombre:"Construyendo", emoji:"🏗️"},
  {min:1800,max:9999, nombre:"En flujo",     emoji:"🌊"},
];
const getNivel = (pts) => NIVELES.find(n=>pts>=n.min&&pts<=n.max)||NIVELES[0];
const LOGROS = [
  {id:"primera_pausa",    e:"⏱️",l:"Primera pausa",          pts:5,  desc:"Usaste el cronómetro.",                    cond:(s,d)=>(d?.pausas||0)>=1},
  {id:"no_obedecido",     e:"✅",l:"No lo seguí",            pts:10, desc:"Un impulso no obedecido.",                  cond:(s,d)=>(d?.impulsos_no_obedecidos||0)>=1},
  {id:"bienestar_reg",    e:"🌿",l:"Bienestar registrado",   pts:8,  desc:"Registraste algo positivo.",                cond:(s,d)=>(d?.bienestares||[]).length>=1},
  {id:"dia_completo",     e:"📅",l:"Día completo",           pts:10, desc:"Abriste y cerraste el día.",                cond:(s,d)=>d?.awakened&&d?.closed},
  {id:"3_pausas",         e:"⚡",l:"Tres pausas",            pts:20, desc:"Tres pausas en un día.",                    cond:(s,d)=>(d?.pausas||0)>=3},
  {id:"10min_tol",        e:"🏅",l:"10 min aguantando",      pts:20, desc:"10 min de tolerancia acumulada.",           cond:(s,d)=>Math.floor((d?.tolerancia_seg||0)/60)>=10},
  {id:"5_no_obed",        e:"👑",l:"5 no obedecidos",        pts:50, desc:"5 impulsos vistos sin seguir.",             cond:(s,d)=>(d?.impulsos_no_obedecidos||0)>=5},
  {id:"sentencia_evit",   e:"⚖️",l:"Sentencia evitada",     pts:15, desc:"Evitaste convertir emoción en veredicto.",  cond:(s,d)=>(d?.sentencias_evitadas||0)>=1},
  {id:"vector_clasificado",e:"🧠",l:"Mente clasificada",    pts:12, desc:"Clasificaste el contenido mental.",          cond:(s,d)=>(d?.eventos||[]).some(e=>e.categoria==="vector_mental")},
  {id:"30min_tol",        e:"🔥",l:"30 min tolerancia",      pts:60, desc:"30 min totales de tolerancia.",             cond:(s,d)=>Math.floor((d?.tolerancia_seg||0)/60)>=30},
  {id:"ciclo7",           e:"🗓️",l:"7 días",               pts:100,desc:"Una semana de práctica.",                   cond:(s)=>Object.keys(s.days||{}).length>=7},
  {id:"ciclo14",          e:"🥇",l:"Ciclo completo",         pts:200,desc:"14 días. El músculo creció.",               cond:(s)=>Object.keys(s.days||{}).length>=14},
  {id:"pts500",           e:"🌟",l:"500 puntos",             pts:50, desc:"500 puntos acumulados.",                    cond:(s)=>calcPuntos(s)>=500},
];

function TabTrofeos({ state, day, setTab }) {
  const pts = calcPuntos(state);
  const nivel = getNivel(pts);
  const earned = LOGROS.filter(l=>state.hallOfFame?.find(h=>h.id===l.id));
  const locked = LOGROS.filter(l=>!state.hallOfFame?.find(h=>h.id===l.id));
  const nextNivel = NIVELES.find(n=>n.min>pts)||null;
  const ptsHastaNext = nextNivel ? nextNivel.min - pts : 0;
  const pctNivel = nextNivel
    ? Math.round(((pts-nivel.min)/(nextNivel.min-nivel.min))*100)
    : 100;

  return(
    <div style={{padding:16}}>
      <div className="pf" style={{fontSize:28,fontWeight:700,marginTop:4,marginBottom:14}}>Trofeos</div>

      {/* Nivel actual */}
      <div style={{background:"#1A1916",borderRadius:22,padding:"20px",marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
          <div style={{fontSize:44}}>{nivel.emoji}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:22,fontWeight:800,color:"#fff"}}>{nivel.nombre}</div>
            <div style={{fontSize:16,color:"rgba(255,255,255,.55)",marginTop:2}}>{nivel.desc}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div className="pf" style={{fontSize:34,fontWeight:700,color:"#fff"}}>{pts}</div>
            <div style={{fontSize:13,color:"rgba(255,255,255,.4)"}}>puntos</div>
          </div>
        </div>
        {nextNivel&&(
          <>
            <div style={{background:"rgba(255,255,255,.1)",borderRadius:100,height:8,overflow:"hidden",marginBottom:6}}>
              <div style={{width:`${pctNivel}%`,height:"100%",background:"linear-gradient(90deg,#6B9FFF,#A78BFA)",borderRadius:100,transition:"width .6s"}}/>
            </div>
            <div style={{fontSize:14,color:"rgba(255,255,255,.4)"}}>
              {ptsHastaNext} puntos para {nextNivel.nombre} {nextNivel.emoji}
            </div>
          </>
        )}
      </div>

      {/* Cómo ganar puntos */}
      <div style={{background:C.accentPale,borderRadius:16,padding:"14px 16px",marginBottom:14}}>
        <div className="lbl" style={{marginBottom:10,color:C.accent}}>Cómo sumar puntos</div>
        {[
          ["🟢 Detectar ANTES del impulso","15 pts"],
          ["✅ No obedecer un impulso","10 pts"],
          ["⏱️ Cada pausa NTM","5 pts"],
          ["🌿 Bienestar registrado","8 pts"],
          ["🏃 Ejercicio","15 pts"],
          ["📅 Día completo (abrir+cerrar)","10 pts"],
        ].map(([l,v])=>(
          <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
            <div style={{fontSize:16,color:C.text}}>{l}</div>
            <div style={{fontSize:16,fontWeight:800,color:C.accent}}>{v}</div>
          </div>
        ))}
      </div>

      {/* Logros ganados */}
      {earned.length>0&&(
        <div style={{marginBottom:14}}>
          <div className="lbl" style={{marginBottom:10}}>Ganados ({earned.length})</div>
          {earned.map(l=>(
            <div key={l.id} style={{background:C.goldPale,border:"1.5px solid #EDD87A",borderRadius:16,
              padding:"14px 16px",marginBottom:8,display:"flex",gap:12,alignItems:"center"}}>
              <div style={{fontSize:28}}>{l.e}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:18,fontWeight:800}}>{l.l}</div>
                <div style={{fontSize:15,color:C.textMid,marginTop:2}}>{l.desc}</div>
              </div>
              <div style={{fontSize:16,fontWeight:800,color:C.gold}}>+{l.pts}pts</div>
            </div>
          ))}
        </div>
      )}

      {/* Logros pendientes */}
      {locked.length>0&&(
        <div>
          <div className="lbl" style={{marginBottom:10}}>Pendientes</div>
          {locked.map(l=>(
            <div key={l.id} style={{background:C.surfaceAlt,border:`1px solid ${C.border}`,
              borderRadius:16,padding:"14px 16px",marginBottom:8,display:"flex",gap:12,
              alignItems:"center",opacity:.6}}>
              <div style={{fontSize:28}}>🔒</div>
              <div style={{flex:1}}>
                <div style={{fontSize:17,color:C.textMid,fontWeight:700}}>{l.l}</div>
                <div style={{fontSize:15,color:C.textLight,marginTop:2}}>{l.desc}</div>
              </div>
              <div style={{fontSize:15,fontWeight:700,color:C.textLight}}>+{l.pts}pts</div>
            </div>
          ))}
        </div>
      )}
      <div style={{height:10}}/>
      <button onClick={()=>setTab("hoy")}
        style={{width:"100%",padding:"14px",borderRadius:14,background:"#F5F3EF",
          border:"1px solid #E8E6E2",cursor:"pointer",fontSize:17,fontWeight:700,
          color:"#5C5C62",fontFamily:"inherit",marginBottom:16}}>
        ← Volver al inicio
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════
   TAB HISTORIAL
═══════════════════════════════════════════ */
function TabHistorial({ state, save }) {
  const keys = Object.keys(state.days||{}).sort().reverse().slice(0,60);
  const [expanded, setExpanded] = useState(null);
  const [verHoy, setVerHoy] = useState(false);
  const [vistaEj, setVistaEj] = useState(false);
  const [metaTexto, setMetaTexto] = useState("");
  const [editandoMeta, setEditandoMeta] = useState(false);

  const hoyKey = todayKey();
  const dayHoy = state.days[hoyKey];

  // Meta semanal — se guarda en state.metaSemanal
  const hoyCfg = new Date();
  const diaSemana = hoyCfg.getDay(); // 0=dom
  const esDomingo = diaSemana === 0;
  const semanaKey = (() => {
    const d = new Date(hoyCfg);
    d.setDate(d.getDate() - d.getDay());
    return d.toISOString().split("T")[0];
  })();
  const metaActual = state.metasSemana?.[semanaKey];

  const guardarMeta = () => {
    save(p=>({...p, metasSemana:{...(p.metasSemana||{}), [semanaKey]:{texto:metaTexto, fecha:hoyKey}}}));
    setEditandoMeta(false);
    setMetaTexto("");
  };

  // Historial de ejercicio — de todos los días
  const ejercicioHist = Object.entries(state.days||{})
    .sort(([a],[b])=>b.localeCompare(a))
    .flatMap(([fecha,d])=>(d.ejercicios||[]).map(ej=>({
      ...ej, fecha,
      emocion: (d.checkIns||[]).find(ci=>
        Math.abs(new Date(ci.timestamp)-new Date(ej.timestamp))<3600000
      )?.emocion || null,
    })));

  const fmtFecha = (k) => {
    if(k===todayKey()) return "Hoy";
    const y=k.slice(0,4),m=k.slice(5,7),d=k.slice(8,10);
    const meses=["","Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
    return `${parseInt(d)} ${meses[parseInt(m)]}`;
  };

  const todosEventosHoy = [
    ...(dayHoy?.eventos||[]).map((e,i)=>({...e,_tipo:"evento",_idx:i})),
    ...(dayHoy?.checkIns||[]).map((e,i)=>({...e,_tipo:"checkin",_idx:i})),
    ...(dayHoy?.amenazas||[]).map((e,i)=>({...e,_tipo:"amenaza",_idx:i})),
    ...(dayHoy?.bienestares||[]).map((e,i)=>({...e,_tipo:"bienestar",_idx:i})),
  ].sort((a,b)=>new Date(a.timestamp)-new Date(b.timestamp));

  const borrarEvento = (ev) => {
    save(p=>{
      const d = {...(p.days[hoyKey]||{})};
      if(ev._tipo==="evento")    d.eventos   = (d.eventos||[]).filter((_,i)=>i!==ev._idx);
      if(ev._tipo==="checkin")   d.checkIns  = (d.checkIns||[]).filter((_,i)=>i!==ev._idx);
      if(ev._tipo==="amenaza")   d.amenazas  = (d.amenazas||[]).filter((_,i)=>i!==ev._idx);
      if(ev._tipo==="bienestar") d.bienestares=(d.bienestares||[]).filter((_,i)=>i!==ev._idx);
      return {...p, days:{...p.days,[hoyKey]:d}};
    });
  };

  const labelEvento = (ev) => {
    if(ev._tipo==="evento") {
      if(ev.categoria==="nicotina") return `🚬 ${ev.tipo_nicotina||"Nicotina"}`;
      if(ev.categoria==="alcohol")  return "🍺 Alcohol";
      if(ev.categoria==="mota")     return "🌿 Mota";
      if(ev.categoria==="conducta") return "📱 Conducta";
      return `⚡ ${ev.impulso||ev.categoria}`;
    }
    if(ev._tipo==="checkin")   return `${ev.tipo==="agradable"?"😊":"😤"} ${ev.emocion||"Check-in"}`;
    if(ev._tipo==="amenaza")   return `🚨 ${ev.l||"Amenaza"}`;
    if(ev._tipo==="bienestar") return `🌿 ${ev.l||"Bienestar"}`;
    return "•";
  };

  const del = (key, e) => {
    e.stopPropagation();
    save(p => { const nd = {...p.days}; delete nd[key]; return {...p, days:nd}; });
  };

  if (!keys.length) return (
    <div style={{padding:32,textAlign:"center"}}>
      <div style={{fontSize:44,marginBottom:16}}>🗂️</div>
      <div className="pf" style={{fontSize:24,marginBottom:8}}>Sin historial</div>
      <div style={{fontSize:17,color:C.textMid}}>Tu historial aparecerá aquí.</div>
    </div>
  );

  return (
    <div style={{padding:16}}>
      <div className="pf" style={{fontSize:28,fontWeight:700,marginTop:4,marginBottom:4}}>Historial</div>
      <div style={{fontSize:16,color:C.textMid,marginBottom:14}}>{keys.length} días · ✕ para borrar día</div>

      {/* ── META SEMANAL ── */}
      <div className="card" style={{marginBottom:14,background:esDomingo?"#FEF9EC":"#fff",
        border:esDomingo?"1.5px solid #EDD87A":"1px solid #E8E6E2"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <div>
            <div style={{fontSize:17,fontWeight:800,color:"#B8920A"}}>🎯 Meta de la semana</div>
            {esDomingo&&<div style={{fontSize:14,color:"#B8920A",opacity:.8,marginTop:2}}>Es domingo — buen momento para definirla</div>}
          </div>
          <button onClick={()=>setEditandoMeta(!editandoMeta)}
            style={{background:"none",border:"none",cursor:"pointer",fontSize:14,fontWeight:700,color:"#B8920A"}}>
            {editandoMeta?"Cancelar":"Editar"}
          </button>
        </div>
        {editandoMeta?(
          <>
            <textarea value={metaTexto} onChange={e=>setMetaTexto(e.target.value)}
              placeholder="¿Qué quieres lograr esta semana? Físico, mental, hábito..."
              style={{marginBottom:10,minHeight:80}}/>
            <button className="btn btn-primary" onClick={guardarMeta} style={{fontSize:16,padding:"12px"}}>
              Guardar meta ✓
            </button>
          </>
        ):metaActual?(
          <div style={{fontSize:17,color:"#18181A",lineHeight:1.85,fontStyle:"italic"}}>
            "{metaActual.texto}"
            <div style={{fontSize:13,color:C.textLight,marginTop:4,fontStyle:"normal"}}>{fmtFecha(metaActual.fecha)}</div>
          </div>
        ):(
          <div style={{fontSize:16,color:C.textMid}}>Sin meta definida esta semana.</div>
        )}
      </div>

      {/* ── HISTORIAL DE EJERCICIO ── */}
      <div className="card" style={{marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <div style={{fontSize:17,fontWeight:800,color:"#18181A"}}>🏃 Ejercicio</div>
          <button onClick={()=>setVistaEj(!vistaEj)}
            style={{background:"none",border:"none",cursor:"pointer",fontSize:14,fontWeight:700,color:C.textMid}}>
            {vistaEj?"Ocultar":"Ver historial"} ({ejercicioHist.length})
          </button>
        </div>
        {ejercicioHist.length===0&&(
          <div style={{fontSize:16,color:C.textMid}}>Sin ejercicios registrados aún.</div>
        )}
        {vistaEj&&ejercicioHist.slice(0,20).map((ej,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,
            padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
            <div style={{fontSize:26,flexShrink:0}}>{ej.e||"🏃"}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:16,fontWeight:800,color:"#18181A"}}>{ej.tipo}</div>
              <div style={{fontSize:14,color:C.textMid,marginTop:1}}>
                {ej.min} min · {fmtFecha(ej.fecha)}
                {ej.emocion&&<span style={{color:"#5B7FFF"}}> · {ej.emocion}</span>}
              </div>
            </div>
            <div style={{fontSize:13,color:C.textLight,flexShrink:0}}>
              {ej.timestamp?new Date(ej.timestamp).toLocaleTimeString("es",{hour:"2-digit",minute:"2-digit"}):""}
            </div>
          </div>
        ))}
        {!vistaEj&&ejercicioHist.length>0&&(
          <div style={{fontSize:15,color:C.textMid}}>
            Último: {ejercicioHist[0].e||"🏃"} {ejercicioHist[0].tipo} {ejercicioHist[0].min}min — {fmtFecha(ejercicioHist[0].fecha)}
          </div>
        )}
      </div>

      {/* ── REGISTROS DE HOY (borrables) ── */}
      {todosEventosHoy.length>0&&(
        <div className="card" style={{marginBottom:16}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontSize:17,fontWeight:800,color:"#18181A"}}>Registros de hoy</div>
            <button onClick={()=>setVerHoy(!verHoy)}
              style={{background:"none",border:"none",cursor:"pointer",fontSize:15,fontWeight:700,color:C.textMid}}>
              {verHoy?"Ocultar":"Ver todos"} ({todosEventosHoy.length})
            </button>
          </div>
          {(verHoy?todosEventosHoy:todosEventosHoy.slice(-5)).map((ev,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,
              padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
              <div style={{flex:1,fontSize:16,fontWeight:600,color:"#18181A"}}>
                {labelEvento(ev)}
              </div>
              <div style={{fontSize:13,color:C.textLight,flexShrink:0}}>
                {ev.timestamp?new Date(ev.timestamp).toLocaleTimeString("es",{hour:"2-digit",minute:"2-digit"}):""}
              </div>
              <button onClick={()=>borrarEvento(ev)}
                style={{background:"rgba(192,57,43,.08)",border:"1px solid rgba(192,57,43,.2)",
                  borderRadius:8,padding:"4px 10px",cursor:"pointer",
                  fontSize:14,fontWeight:800,color:"#C0392B",flexShrink:0}}>
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
      {keys.map(k => {
        const d = state.days[k];
        const nic = (d.eventos||[]).filter(e=>e.categoria==="nicotina").length;
        const vevs = d.vectorEvents||[];
        const bien = (d.bienestares||[]).length+(d.ejercicios||[]).length;
        const isExp = expanded===k;
        return (
          <div key={k} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:20,marginBottom:10,overflow:"hidden"}}>
            <div style={{padding:"14px 16px",display:"flex",alignItems:"center",cursor:"pointer",gap:10}}
              onClick={() => setExpanded(isExp?null:k)}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:18,fontWeight:700}}>{k}</div>
                <div style={{fontSize:15,color:C.textMid,marginTop:2}}>
                  🚬{nic} · ⏰{fmtTime(d.espacio_ganado||0)} · 🎯{vevs.length} · ✨{bien}
                  {d.resumen?.estadoGeneral ? ` · ${d.resumen.estadoGeneral}` : ""}
                </div>
              </div>
              <span onClick={e=>del(k,e)} style={{background:C.warnPale,color:C.warn,borderRadius:8,
                padding:"5px 10px",fontSize:17,cursor:"pointer",flexShrink:0}}>✕</span>
              <span style={{fontSize:17,color:C.textLight,flexShrink:0}}>{isExp?"▲":"▼"}</span>
            </div>

            {isExp && (
              <div style={{padding:"0 16px 16px",borderTop:`1px solid ${C.border}`}}>
                {/* Resumen cierre */}
                {d.resumen && (
                  <div style={{background:C.accentPale,borderRadius:14,padding:14,marginTop:12,marginBottom:12}}>
                    {d.resumen.estadoGeneral && <div style={{fontSize:17,fontWeight:700,color:C.accent,marginBottom:4}}>{d.resumen.estadoGeneral}</div>}
                    {d.resumen.loMejor && <div style={{fontSize:15,color:C.textMid,marginBottom:4}}>✅ {d.resumen.loMejor}</div>}
                    {d.resumen.hallazgo && <div style={{fontSize:15,color:C.accent,fontStyle:"italic"}}>{d.resumen.hallazgo}</div>}
                  </div>
                )}

                {/* Vectores del día */}
                {vevs.length>0 && (
                  <div style={{marginBottom:12}}>
                    <div className="lbl" style={{marginBottom:8}}>Vectores</div>
                    {vevs.map((ve,i) => {
                      const vi = VECTORES[ve.vector];
                      if(!vi) return null;
                      return (
                        <div key={i} style={{background:vi.pale,borderRadius:12,padding:"10px 14px",
                          marginBottom:6,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                          <div>
                            <div style={{fontSize:16,fontWeight:700,color:vi.color}}>{vi.emoji} {vi.nombre}</div>
                            <div style={{fontSize:14,color:C.textMid}}>{ve.emocion||""}{ve.disparador?` · ${ve.disparador}`:""}</div>
                          </div>
                          <div style={{fontSize:15,fontWeight:700,color:vi.color}}>{fmtSecs(ve.duracion_seg||0)}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Bienestares */}
                {(d.bienestares||[]).length>0 && (
                  <div style={{marginBottom:12}}>
                    <div className="lbl" style={{marginBottom:8}}>Bienestar</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                      {d.bienestares.map((b,i) => (
                        <div key={i} style={{background:"#E3F5EF",borderRadius:100,padding:"5px 12px",
                          fontSize:15,color:"#1A5C4A",fontWeight:600}}>{b.e} {b.l}</div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Métricas */}
                <div style={{fontSize:15,color:C.textMid,lineHeight:1.8}}>
                  Tolerancia: <strong>{fmtSecs(d.tolerancia_seg||0)}</strong> · 
                  Espacio: <strong>{fmtTime(d.espacio_ganado||0)}</strong> · 
                  Estructura: <strong>{d.estructura_score||50}%</strong>
                  {d.horas_sueno ? ` · Sueño: ${d.horas_sueno}h` : ""}
                </div>

                {/* Eventos de sustancias */}
                {(d.eventos||[]).filter(e=>e.categoria==="nicotina").length>0 && (
                  <div style={{marginTop:10}}>
                    <div className="lbl" style={{marginBottom:6}}>Nicotina ({(d.eventos||[]).filter(e=>e.categoria==="nicotina").length})</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                      {(d.eventos||[]).filter(e=>e.categoria==="nicotina").map((ev,i) => (
                        <div key={i} style={{background:C.warnPale,borderRadius:100,padding:"4px 10px",fontSize:14,color:C.warn}}>
                          {ev.tipo_nicotina||"—"} {fmtHora(ev.timestamp)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
      <div style={{height:10}}/>
    </div>
  );
}

/* ═══════════════════════════════════════════
   CONFIG SCR
═══════════════════════════════════════════ */
function ConfigScr({ state, save, onClose, showToast, exportData, importData, setConfirmando }) {
  const [nombre, setNombre] = useState(state.userName);
  const [basales, setBasales] = useState(state.basales||{nicotina:"",alcohol:"",digital:"",ejercicio:""});
  const importRef = useRef(null);

  return (
    <div className="fullscr">
      <div className="sh">
        <button className="btn btn-ghost" style={{padding:"8px 14px"}} onClick={onClose}>← Atrás</button>
        <div className="pf" style={{flex:1,textAlign:"center",fontSize:18,fontWeight:700}}>Configuración</div>
        <button className="btn btn-ghost" style={{padding:"8px 14px"}} onClick={onClose}>✕ Cerrar</button>
      </div>
      <div className="sb">
        {/* Nombre */}
        <div className="card" style={{marginBottom:14}}>
          <div className="lbl" style={{marginBottom:10}}>Tu nombre</div>
          <input type="text" value={nombre} onChange={e=>setNombre(e.target.value)} placeholder="Tu nombre"/>
          <button className="btn btn-primary" style={{marginTop:12,fontSize:17,padding:"14px"}}
            onClick={() => { save(p=>({...p,userName:nombre||p.userName})); showToast("Nombre guardado","✅"); }}>
            Guardar nombre
          </button>
          <button className="btn btn-sec" style={{marginTop:8,fontSize:16,padding:"12px"}}
            onClick={()=>{
              try {
                const raw = localStorage.getItem("ntmt_v1");
                const data = raw ? JSON.parse(raw) : null;
                const today = data?.days?.[todayKey()];
                const lastEv = today?.eventos?.slice(-1)[0];
                if(lastEv) alert(`Último evento:\n${JSON.stringify(lastEv,null,2)}`);
                else alert("Sin eventos hoy todavía.");
              } catch(e) { alert("Error leyendo localStorage"); }
            }}>
            🔍 Ver último registro guardado
          </button>
        </div>

        {/* Basales para gráficas */}
        <div className="card" style={{marginBottom:14}}>
          <div className="lbl" style={{marginBottom:4}}>Basales (referencia para gráficas)</div>
          <div style={{fontSize:16,color:C.textMid,marginBottom:12,lineHeight:1.8}}>
            Tu promedio habitual antes de empezar. Se muestra como línea en las gráficas para comparar.
          </div>
          {[
            {k:"nicotina", l:"Nicotina (cigarros/día)",     e:"🚬"},
            {k:"alcohol",  l:"Alcohol (registros/día)",      e:"🍺"},
            {k:"digital",  l:"Digital (veces/día)",          e:"📱"},
            {k:"ejercicio",l:"Ejercicio (min/día)",          e:"🏃"},
          ].map(({k,l,e})=>(
            <div key={k} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
              <span style={{fontSize:22,flexShrink:0}}>{e}</span>
              <input type="text" placeholder={l} value={basales[k]||""}
                onChange={ev=>setBasales(prev=>({...prev,[k]:ev.target.value}))}
                style={{flex:1,padding:"10px 12px",fontSize:17}}/>
            </div>
          ))}
          <button className="btn btn-primary" style={{marginTop:4,fontSize:17,padding:"14px"}}
            onClick={()=>{
              const parsed = {};
              Object.entries(basales).forEach(([k,v])=>{ if(v) parsed[k]=parseInt(v)||0; });
              save(p=>({...p,basales:parsed}));
              showToast("Basales guardados","📊");
            }}>
            Guardar basales
          </button>
        </div>

        {/* Ciclo */}
        <div className="card" style={{marginBottom:14}}>
          <div className="lbl" style={{marginBottom:4}}>Ciclo</div>
          <div style={{fontSize:18,color:C.textMid,marginBottom:14}}>Día {state.cycleDay} de 14</div>
          <button onClick={() => setConfirmando({ msg:"¿Reiniciar el ciclo desde Día 1?",
            fn:()=>{ save(p=>({...p,cycleDay:1,cycleStart:new Date().toISOString(),cycleStartDate:todayKey()})); showToast("Ciclo reiniciado","🔄"); }})}
            style={{width:"100%",background:"transparent",border:`1.5px solid ${C.border}`,
              borderRadius:12,padding:"13px",cursor:"pointer",fontSize:17,color:C.textMid,fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>
            🔄 Reiniciar ciclo desde Día 1
          </button>
        </div>

        {/* Export / Import */}
        <div className="card" style={{marginBottom:14}}>
          <div className="lbl" style={{marginBottom:10}}>Datos</div>
          <div style={{fontSize:16,color:C.textMid,marginBottom:14,lineHeight:1.8}}>
            Exporta tu historial completo como JSON, o importa un respaldo anterior.
          </div>
          <button onClick={exportData} className="btn"
            style={{width:"100%",background:C.accentPale,color:C.accent,padding:"14px",
              borderRadius:12,marginBottom:10,fontSize:17,fontFamily:"'DM Sans',sans-serif",fontWeight:700}}>
            📦 Exportar JSON
          </button>
          <button onClick={() => importRef.current?.click()} className="btn"
            style={{width:"100%",background:C.bluePale,color:C.blue,padding:"14px",
              borderRadius:12,fontSize:17,fontFamily:"'DM Sans',sans-serif",fontWeight:700}}>
            📥 Importar JSON
          </button>
          <input ref={importRef} type="file" accept=".json" onChange={importData} style={{display:"none"}}/>
        </div>

        {/* Peligro */}
        <div className="card" style={{marginBottom:14,border:`1.5px solid ${C.warnPale}`}}>
          <div className="lbl" style={{marginBottom:4,color:C.warn}}>Zona de peligro</div>
          <div style={{fontSize:16,color:C.textMid,marginBottom:14,lineHeight:1.8}}>Borra todos los datos permanentemente.</div>
          <button onClick={() => setConfirmando({ msg:"¿Borrar TODOS los datos?",
            fn:()=>{ save(()=>DS()); showToast("Datos borrados","🗑️"); }})}
            style={{width:"100%",background:C.warnPale,border:"none",borderRadius:12,
              padding:"14px",cursor:"pointer",fontSize:17,color:C.warn,fontFamily:"'DM Sans',sans-serif",fontWeight:700}}>
            🗑️ Borrar todos los datos
          </button>
        </div>

        <div style={{textAlign:"center",padding:"16px 0"}}>
          <div style={{fontSize:15,color:C.textLight}}>Balance Perfecto · Prueba</div>
          <div style={{fontSize:14,color:C.textLight,marginTop:4}}>Cada segundo que aguantas es progreso real.</div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   DESPERTAR SCR
═══════════════════════════════════════════ */
function DespertarScr({ day, updateDay, onClose, showToast }) {
  const [editando, setEditando] = useState(!day.awakened);
  const [d, setD] = useState({ awakeTime: day.awakeTime||new Date().toTimeString().slice(0,5), morningMood:day.morningMood||"", sleepQuality:day.sleepQuality||"", morningNote:day.morningNote||"" });
  const [step, setStep] = useState(1);
  const set = (k,v) => setD(p=>({...p,[k]:v}));
  const save = () => { updateDay(dd=>({...dd,awakened:true,...d})); showToast("Buenos días","☀️"); onClose(); };

  if (!editando && day.awakened) {
    return (
      <div className="scr">
        <ScrHeader title="Tu mañana" onBack={onClose}/>
        <div className="sb">
          <div style={{background:C.accentPale,borderRadius:20,padding:24,textAlign:"center"}}>
            <div style={{fontSize:40,marginBottom:8}}>☀️</div>
            <div className="pf" style={{fontSize:22,fontWeight:700,color:C.accent,marginBottom:16}}>Mañana registrada</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[["⏰","Hora",day.awakeTime||"—"],["😊","Estado",day.morningMood||"—"],["😴","Sueño",day.sleepQuality||"—"]].map(([e,l,v]) => (
                <div key={l} style={{background:"rgba(255,255,255,.7)",borderRadius:14,padding:12}}>
                  <div style={{fontSize:13,color:C.textLight,marginBottom:4,textTransform:"uppercase",letterSpacing:".05em"}}>{e} {l}</div>
                  <div style={{fontSize:18,fontWeight:700,color:C.accent}}>{v}</div>
                </div>
              ))}
            </div>
            {day.morningNote && <div style={{marginTop:14,background:"rgba(255,255,255,.6)",borderRadius:12,padding:"12px",fontSize:16,color:C.text,fontStyle:"italic"}}>"{day.morningNote}"</div>}
          </div>
          <button className="btn btn-sec" style={{marginTop:16}}
            onClick={()=>setEditando(true)}>
            Editar registro de mañana
          </button>
        </div>
      </div>
    );
  }
  const steps = [
    { q:"¿A qué hora despertaste?", content:(
      <div style={{display:"flex",flexDirection:"column",gap:14,alignItems:"center"}}>
        <input type="time" value={d.awakeTime} onChange={e=>set("awakeTime",e.target.value)} style={{width:"100%"}}/>
        <button className="btn btn-primary" style={{fontSize:17,padding:"14px"}} onClick={() => setStep(2)}>Continuar →</button>
      </div>
    )},
    { q:"¿Cómo amaneciste?", content:(
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {["Bien","Cansado","Ansioso","Neutro"].map(v=>(
          <button key={v} className={`chip ${d.morningMood===v?"sel":""}`} onClick={()=>{set("morningMood",v);setTimeout(()=>setStep(3),240);}}>{v}</button>
        ))}
      </div>
    )},
    { q:"¿Cómo dormiste?", content:(
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        {[
          {v:"Completo",    e:"😴", thumb:"👍", color:"#4A9E68"},
          {v:"Normal",      e:"🙂", thumb:"👍", color:"#5B7FFF"},
          {v:"Insuficiente",e:"😔", thumb:"👎", color:"#C87030"},
          {v:"Interrumpido",e:"😵", thumb:"👎", color:"#C0392B"},
        ].map(opt=>(
          <button key={opt.v}
            onClick={()=>{set("sleepQuality",opt.v);setTimeout(()=>setStep(4),260);}}
            style={{padding:"18px 12px",borderRadius:18,background:d.sleepQuality===opt.v?opt.color:"#fff",
              border:`2px solid ${d.sleepQuality===opt.v?opt.color:"#E8E6E2"}`,cursor:"pointer",
              display:"flex",flexDirection:"column",alignItems:"center",gap:8,
              boxShadow:"0 1px 6px rgba(0,0,0,.07)"}}>
            <div style={{fontSize:34}}>{opt.e}</div>
            <div style={{fontSize:18,fontWeight:800,color:d.sleepQuality===opt.v?"#fff":opt.color}}>{opt.v}</div>
            <div style={{fontSize:24}}>{opt.thumb}</div>
          </button>
        ))}
      </div>
    )},
    { q:"Nota de la mañana (opcional)", content:(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <textarea value={d.morningNote} onChange={e=>set("morningNote",e.target.value)} placeholder="¿Qué hay en tu mente?"/>
        <button className="btn btn-primary" style={{fontSize:17,padding:"14px"}} onClick={save}>Guardar</button>
      </div>
    )},
  ];
  const cur = steps[step-1];

  return (
    <div className="scr">
      <ScrHeader title={`Mañana · ${step}/4`} onBack={step>1?()=>setStep(s=>s-1):onClose}
        right={<button className="btn btn-ghost" onClick={save}>Guardar</button>}/>
      <div className="sb"><div className="fi" key={step}>
        <div style={{fontSize:21,fontWeight:700,marginBottom:20}}>{cur.q}</div>
        {cur.content}
      </div></div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   DORMIR SCR
═══════════════════════════════════════════ */
function DormirScr({ day, updateDay, onClose, showToast, state }) {
  const [step, setStep] = useState(1);
  const [d, setD] = useState({ sleepTime: new Date().toTimeString().slice(0,5), estadoGeneral:"", loMejor:"", loMasDificil:"", mananaQuiero:"" });
  const set = (k,v) => setD(p=>({...p,[k]:v}));

  const nicN = (day.eventos||[]).filter(e=>e.categoria==="nicotina").length;
  const espacio = day.espacio_ganado||0;
  const pausas = day.pausas||0;
  const impulsos = day.impulsos_vistos||0;

  const HALLAZGOS = {
    Ansioso:"Predominó la incertidumbre. Los impulsos aparecieron cuando tu mente intentó resolver algo sin respuesta.",
    Vacío:"Tu cerebro buscó movimiento cuando apareció el vacío. No estabas escapando de un peligro real.",
    Cansado:"Predominó el cansancio. Cuando baja la energía, baja la capacidad de pausa.",
    default:"Registraste datos valiosos hoy. Cada impulso visto ya es diferente de un impulso obedecido.",
  };

  const emocAll = (day.eventos||[]).map(e=>e.emocion).filter(Boolean);
  const emocFreq = emocAll.reduce((a,e)=>({...a,[e]:(a[e]||0)+1}),{});
  const emocDom = Object.entries(emocFreq).sort(([,a],[,b])=>b-a)[0]?.[0]||"default";
  const hallazgo = HALLAZGOS[emocDom]||HALLAZGOS.default;

  // Tarjeta de aprendizaje automática
  const generarAprendizaje = () => {
    const lineas = [];
    const eventos = day.eventos||[];
    const nicEvs = eventos.filter(e=>e.categoria==="nicotina");
    const vecEvs = day.vectorEvents||[];
    const checkIns = day.checkIns||[];
    const bienestares = day.bienestares||[];
    const noObed = day.impulsos_no_obedecidos||0;

    // Detección antes/durante/después
    const antes   = nicEvs.filter(e=>e.deteccion==="Antes").length;
    const durante = nicEvs.filter(e=>e.deteccion==="Durante").length;
    const despues = nicEvs.filter(e=>e.deteccion==="Después").length;
    if(antes>0)   lineas.push(`Detectaste ${antes} impulso${antes>1?"s":""} ANTES de actuar. Eso es lo más valioso que puedes hacer.`);
    if(durante>0) lineas.push(`Detectaste ${durante} impulso${durante>1?"s":""} mientras lo hacías. El músculo está creciendo.`);

    // Vacío bajó solo
    const evidBajada = (day.evidencia_bajada||[]);
    const totalBajo = evidBajada.reduce((a,s)=>a+(s.serie||[]).filter(e=>e.nivel==="Bajó").length,0);
    if(totalBajo>0) lineas.push(`El malestar bajó solo ${totalBajo} vez${totalBajo>1?"es":""} sin que hicieras nada. El impulso no es permanente.`);

    // Impulsos no obedecidos
    if(noObed>=3) lineas.push(`${noObed} impulsos vistos sin obedecer. Eso no aparece en ningún contador pero es tu mayor avance.`);

    // Ruta frecuente detectada
    if(emocDom&&emocDom!=="default"){
      const emocNic = nicEvs.filter(e=>e.emocion===emocDom);
      if(emocNic.length>=2) lineas.push(`Tu ruta más frecuente hoy: ${emocDom} → ${emocNic[0]?.tipo_nicotina||"consumo"}. Ya la puedes ver.`);
    }

    // Bienestar
    if(bienestares.length>0){
      const tipos = [...new Set(bienestares.map(b=>b.l))].slice(0,2).join(" y ");
      lineas.push(`${tipos} apareció hoy como regulador. Tu sistema sabe cómo calmarse.`);
    }

    // Vector dominante
    const vecs = day.vectores||{};
    const vecDom = Object.entries(vecs).sort(([,a],[,b])=>b-a)[0];
    if(vecDom&&vecDom[1]>30){
      const vi = VECTORES[vecDom[0]];
      if(vi&&vecDom[0]==="evasion") lineas.push(`Predominó la evasión (${vecDom[1]}%). Mañana observa en qué momento aparece.`);
      if(vi&&vecDom[0]==="construccion") lineas.push(`Predominó la construcción (${vecDom[1]}%). Hoy fuiste en la dirección correcta.`);
    }

    if(lineas.length===0) lineas.push("Registraste. Eso ya es diferente a no hacerlo. Mañana un paso más.");
    return lineas;
  };
  const aprendizaje = generarAprendizaje();

  // Reporte para guardar en resumen
  const prevKey = Object.keys(state.days||{}).sort().filter(k=>k<todayKey()).slice(-1)[0];
  const prevDay = prevKey ? state.days[prevKey] : null;
  const reportes = calcReporte(day, prevDay);

  const handleSave = () => {
    let horas_sueno = null;
    if (day.awakeTime && d.sleepTime) {
      try {
        const [sh,sm] = d.sleepTime.split(":").map(Number);
        const [ah,am] = day.awakeTime.split(":").map(Number);
        let dorm=sh*60+sm, desp=ah*60+am;
        if(desp<=dorm) desp+=24*60;
        horas_sueno = Math.round((desp-dorm)/60*10)/10;
      } catch {}
    }
    const resumen = { hallazgo, nicTotal:nicN, espacio, pausas, impulsos,
      estadoGeneral:d.estadoGeneral, loMejor:d.loMejor, reportes };
    updateDay(dd=>({...dd,closed:true,...d,resumen,horas_sueno}));
    showToast("Día cerrado","🌙");
    onClose();
  };

  const steps = [
    { q:"¿A qué hora te duermes?", content:(
      <div style={{display:"flex",flexDirection:"column",gap:14,alignItems:"center"}}>
        <input type="time" value={d.sleepTime} onChange={e=>set("sleepTime",e.target.value)} style={{width:"100%"}}/>
        <div style={{width:"100%",background:C.surfaceAlt,borderRadius:14,padding:16}}>
          <div className="lbl" style={{marginBottom:10}}>Resumen del día</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {[["🚬",`${nicN} nicotinas`],["⏰",`${espacio} min esp.`],["👁️",`${impulsos} impulsos`],["⚡",`${pausas} pausas`]].map(([e,l])=>(
              <div key={l} style={{fontSize:16,color:C.textMid}}>{e} {l}</div>
            ))}
          </div>
          {reportes.length>0 && (
            <div style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${C.border}`}}>
              {reportes.map((r,i)=><div key={i} style={{fontSize:15,color:C.accent,marginBottom:4}}>💡 {r}</div>)}
            </div>
          )}
        </div>

        {/* Tarjeta de aprendizaje automática */}
        <div style={{background:"#1A1916",borderRadius:18,padding:"18px 20px"}}>
          <div style={{fontSize:13,fontWeight:800,letterSpacing:".08em",color:"rgba(255,255,255,.4)",marginBottom:12}}>APRENDIZAJE DE HOY</div>
          {aprendizaje.map((a,i)=>(
            <div key={i} style={{display:"flex",gap:10,marginBottom:i<aprendizaje.length-1?12:0,alignItems:"flex-start"}}>
              <div style={{color:"rgba(255,255,255,.3)",fontSize:16,marginTop:1,flexShrink:0}}>{i+1}.</div>
              <div style={{fontSize:17,color:"rgba(255,255,255,.85)",lineHeight:1.6,fontWeight:500}}>{a}</div>
            </div>
          ))}
        </div>

        <button className="btn btn-primary" style={{fontSize:17,padding:"14px"}} onClick={()=>setStep(2)}>Continuar →</button>
      </div>
    )},
    { q:"¿Cómo te fue hoy?", content:(
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {[["😄","Muy bien"],["😊","Bien"],["😐","Regular"],["😔","Difícil"],["😣","Muy difícil"]].map(([e,v])=>(
          <button key={v} className={`chip ${d.estadoGeneral===v?"sel":""}`} onClick={()=>{set("estadoGeneral",v);setTimeout(()=>setStep(3),240);}}>
            <span style={{fontSize:22}}>{e}</span>{v}
          </button>
        ))}
      </div>
    )},
    { q:"¿Qué fue lo mejor?", content:(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <textarea value={d.loMejor} onChange={e=>set("loMejor",e.target.value)} placeholder="El mejor momento del día..."/>
        <button className="btn btn-primary" style={{fontSize:17,padding:"14px"}} onClick={()=>setStep(4)}>Continuar →</button>
        <button className="btn btn-ghost" onClick={()=>setStep(4)}>Saltar</button>
      </div>
    )},
    { q:"¿Qué fue lo más difícil?", content:(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <textarea value={d.loMasDificil} onChange={e=>set("loMasDificil",e.target.value)} placeholder="El momento más difícil..."/>
        <button className="btn btn-primary" style={{fontSize:17,padding:"14px"}} onClick={()=>setStep(5)}>Continuar →</button>
        <button className="btn btn-ghost" onClick={()=>setStep(5)}>Saltar</button>
      </div>
    )},
    { q:"¿Qué quieres mañana?", content:(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <textarea value={d.mananaQuiero} onChange={e=>set("mananaQuiero",e.target.value)} placeholder="Intención para mañana..."/>
        <button className="btn btn-primary" style={{fontSize:17,padding:"14px"}} onClick={handleSave}>Cerrar el día</button>
        <button className="btn btn-ghost" onClick={handleSave}>Cerrar sin nota</button>
      </div>
    )},
  ];
  const cur = steps[step-1];

  return (
    <div className="scr">
      <ScrHeader title={`Cierre · ${step}/5`} onBack={step>1?()=>setStep(s=>s-1):onClose}
        right={<button className="btn btn-ghost" onClick={handleSave}>Guardar</button>}/>
      <div className="sb"><div className="fi" key={step}>
        <div style={{fontSize:21,fontWeight:700,marginBottom:20}}>{cur.q}</div>
        {cur.content}
      </div></div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   NTM SCR — cronómetro libre con tips inteligentes
═══════════════════════════════════════════ */
function NTMScr({ day, updateDay, state, save, onClose, showToast }) {
  const [fase, setFase] = useState("pre");
  const [impulso, setImpulso] = useState("");
  const [musculo, setMusculo] = useState("");
  const [resultado, setResultado] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [tipIdx, setTipIdx] = useState(0);
  // Evidencia de bajada
  const [evidencia, setEvidencia] = useState([]);
  const [checkPendiente, setCheckPendiente] = useState(false);
  const ultimoCheckMin = useRef(0);
  const intervalRef = useRef(null);
  const tipRef = useRef(null);
  const startRef = useRef(null);

  const estadoDetectado = (() => {
    const cis = day.checkIns||[];
    if(cis.length>0) return cis[cis.length-1].emocion||"";
    return impulso;
  })();
  const tips = getTips(estadoDetectado);

  useEffect(() => {
    if (running) {
      startRef.current = Date.now() - elapsed*1000;
      intervalRef.current = setInterval(()=>{
        const s = Math.floor((Date.now()-startRef.current)/1000);
        setElapsed(s);
        // Cada 60s preguntar si bajó
        const m = Math.floor(s/60);
        if(m>0 && m!==ultimoCheckMin.current) {
          ultimoCheckMin.current = m;
          setCheckPendiente(true);
        }
      },1000);
      tipRef.current = setInterval(()=>setTipIdx(i=>(i+1)%tips.length), 10000);
    } else {
      clearInterval(intervalRef.current);
      clearInterval(tipRef.current);
    }
    return () => { clearInterval(intervalRef.current); clearInterval(tipRef.current); };
  }, [running, tips]);

  const mins = Math.floor(elapsed/60);
  const secs = elapsed%60;

  const responderCheck = (nivel) => {
    setEvidencia(prev=>[...prev,{min:mins,nivel}]);
    setCheckPendiente(false);
  };

  const guardar = () => {
    setRunning(false);
    const mg = Math.round(elapsed/60);
    const obedecio = resultado==="Fumé / consumí";
    updateDay(dd=>{
      const base = {
        ...dd,
        tolerancia_seg:(dd.tolerancia_seg||0)+elapsed,
        espacio_ganado:(dd.espacio_ganado||0)+mg,
        impulsos_vistos:(dd.impulsos_vistos||0)+1,
        impulsos_no_obedecidos:obedecio?(dd.impulsos_no_obedecidos||0):(dd.impulsos_no_obedecidos||0)+1,
        pausas:(dd.pausas||0)+1,
        evidencia_bajada:[...(dd.evidencia_bajada||[]),{timestamp:new Date().toISOString(),serie:evidencia,mins}],
      };
      // Si cedió, registrar el consumo de nicotina elegido
      if(obedecio && impulso) {
        const catMap={Nicotina:"nicotina",Mota:"mota",Alcohol:"alcohol",Celular:"conducta",Comida:"conducta",Otro:"conducta"};
        const tnMap={Nicotina:"Cigarro"};
        const ev={categoria:catMap[impulso]||"conducta",tipo_nicotina:tnMap[impulso]||"",
          tipo_conducta:"NTM-cedido",timestamp:new Date().toISOString(),automatismo:true};
        base.eventos=[...(dd.eventos||[]),ev];
      }
      return base;
    });
    if(musculo) save(p=>({...p,muscles:{...p.muscles,[musculo]:(p.muscles?.[musculo]||0)+5}}));
    if(elapsed>0) showToast(`${fmtSecs(elapsed)} de tolerancia`,"⏱️");
    onClose();
  };

  const salir = () => {
    setRunning(false);
    if(elapsed>0){
      updateDay(dd=>({...dd,tolerancia_seg:(dd.tolerancia_seg||0)+elapsed,espacio_ganado:(dd.espacio_ganado||0)+Math.round(elapsed/60)}));
      showToast(`${fmtSecs(elapsed)} guardados`,"⏱️");
    }
    onClose();
  };

  const DARK = { background:"rgba(255,255,255,.1)", border:"1px solid rgba(255,255,255,.18)", color:"#fff" };

  return (
    <div className="scr" style={{background:C.text}}>
      <div className="sh" style={{background:C.text,borderColor:"rgba(255,255,255,.1)"}}>
        <button className="btn" style={{...DARK,padding:"9px 16px",fontSize:16,borderRadius:12}} onClick={salir}>← Salir</button>
        <div style={{color:"rgba(255,255,255,.35)",fontSize:16,flex:1,textAlign:"center"}}>No Te Muevas Todavía</div>
        {fase==="corriendo"
          ? <button className="btn" style={{...DARK,padding:"9px 16px",fontSize:16,borderRadius:12}} onClick={()=>{setRunning(false);setFase("resultado");}}>Listo →</button>
          : <div style={{width:70}}/>}
      </div>

      <div className="sb" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20}}>

        {fase==="pre" && (
          <div className="fi" style={{width:"100%",textAlign:"center"}}>
            <div style={{fontSize:64,marginBottom:16}}>⏱️</div>
            <div className="pf" style={{fontSize:30,fontWeight:700,color:"#fff",marginBottom:12}}>No Te Muevas Todavía</div>
            <div style={{fontSize:18,color:"rgba(255,255,255,.5)",lineHeight:1.85,marginBottom:32,maxWidth:300,margin:"0 auto 32px"}}>
              El cronómetro va a correr mientras sostienes el impulso.<br/>No lo pares — ese es el espacio que ganas.
            </div>
            <button className="btn" style={{background:"#fff",color:C.text,padding:"18px 48px",borderRadius:100,fontSize:19,maxWidth:300,margin:"0 auto"}}
              onClick={()=>setFase("impulso")}>
              Empezar →
            </button>
          </div>
        )}

        {fase==="impulso" && (
          <div className="fi" style={{width:"100%"}}>
            <div style={{fontSize:19,color:"rgba(255,255,255,.6)",marginBottom:20,textAlign:"center"}}>¿Qué quieres evitar?</div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {[["🚬","Nicotina"],["🌿","Mota"],["🍺","Alcohol"],["📱","Celular"],["🍕","Comida"],["💭","Otro"]].map(([e,l])=>(
                <button key={l} className="chip" style={DARK}
                  onClick={()=>{setImpulso(l);setTipIdx(0);setTimeout(()=>setFase("musculo"),220);}}>
                  <span style={{fontSize:22}}>{e}</span>{l}
                </button>
              ))}
            </div>
          </div>
        )}

        {fase==="musculo" && (
          <div className="fi" style={{width:"100%"}}>
            <div style={{fontSize:19,color:"rgba(255,255,255,.6)",marginBottom:20,textAlign:"center"}}>¿Qué músculo entrenamos?</div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {[["🌿","Silencio","silencio"],["🌊","Vacío","vacio"],["🎯","Incertidumbre","incertidumbre"],["⚡","Activación","activacion"]].map(([e,l,v])=>(
                <button key={v} className="chip" style={DARK}
                  onClick={()=>{setMusculo(v);setTimeout(()=>{setFase("corriendo");setRunning(true);},220);}}>
                  <span style={{fontSize:22}}>{e}</span>{l}
                </button>
              ))}
            </div>
          </div>
        )}

        {fase==="corriendo" && (
          <div className="fi" style={{textAlign:"center",width:"100%",display:"flex",flexDirection:"column",alignItems:"center",gap:16}}>

            {/* Cronómetro */}
            <div style={{fontSize:112,fontWeight:700,color:"#fff",fontFamily:"'Playfair Display',serif",lineHeight:1,letterSpacing:"-.02em"}}>
              {String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}
            </div>

            {/* CHECK MINUTO — pregunta si bajó */}
            {checkPendiente && (
              <div className="fi" style={{background:"rgba(255,255,255,.1)",borderRadius:18,padding:"16px 20px",width:"100%",maxWidth:320}}>
                <div style={{fontSize:16,color:"rgba(255,255,255,.65)",marginBottom:12,textAlign:"center"}}>
                  Minuto {mins} — ¿Cómo está el impulso?
                </div>
                <div style={{display:"flex",gap:8,justifyContent:"center"}}>
                  {[["⬇️","Bajó","#2D7A1A"],["➡️","Igual","#C8941A"],["⬆️","Subió","#7C1A1A"]].map(([e,l,col])=>(
                    <button key={l} onClick={()=>responderCheck(l)}
                      style={{flex:1,background:"rgba(255,255,255,.12)",border:"1px solid rgba(255,255,255,.2)",
                        borderRadius:12,padding:"10px 6px",cursor:"pointer",color:"#fff",
                        fontFamily:"'DM Sans',sans-serif",fontWeight:700,fontSize:15}}>
                      <div style={{fontSize:20,marginBottom:4}}>{e}</div>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Evidencia acumulada */}
            {evidencia.length>0 && !checkPendiente && (
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                {evidencia.map((ev,i)=>(
                  <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                    <div style={{fontSize:14,color:"rgba(255,255,255,.3)"}}>m{ev.min}</div>
                    <div style={{fontSize:18}}>{ev.nivel==="Bajó"?"⬇️":ev.nivel==="Igual"?"➡️":"⬆️"}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Tip */}
            {!checkPendiente && (
              <div className="tip-pill" style={{maxWidth:340,padding:"16px 20px"}}>
                <div className="pf" style={{color:"rgba(255,255,255,.9)",fontSize:22,fontStyle:"italic",lineHeight:1.65,textAlign:"center"}}>
                  {TIMER_PHRASES[tipIdx%TIMER_PHRASES.length]}
                </div>
              </div>
            )}

            <div style={{display:"flex",gap:12}}>
              {running
                ? <button className="btn" style={{...DARK,padding:"14px 22px",borderRadius:14}} onClick={()=>setRunning(false)}>⏸ Pausar</button>
                : <button className="btn" style={{...DARK,padding:"14px 22px",borderRadius:14}} onClick={()=>setRunning(true)}>▶ Reanudar</button>}
              <button className="btn" style={{background:"#fff",color:C.text,padding:"14px 28px",borderRadius:14,fontSize:18}}
                onClick={()=>{setRunning(false);setFase("resultado");}}>
                Listo →
              </button>
            </div>
          </div>
        )}

        {fase==="resultado" && (
          <div className="fi" style={{width:"100%"}}>
            <div style={{background:"rgba(255,255,255,.08)",borderRadius:20,padding:20,textAlign:"center",marginBottom:16}}>
              <div style={{fontSize:15,color:"rgba(255,255,255,.4)",marginBottom:4}}>Tiempo sostenido</div>
              <div className="pf" style={{fontSize:60,fontWeight:700,color:"#fff"}}>
                {String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}
              </div>
              {/* Mostrar evidencia de bajada */}
              {evidencia.length>0 && (
                <div style={{marginTop:12,paddingTop:12,borderTop:"1px solid rgba(255,255,255,.1)"}}>
                  <div style={{fontSize:14,color:"rgba(255,255,255,.4)",marginBottom:8}}>Evolución del impulso</div>
                  <div style={{display:"flex",justifyContent:"center",gap:12,flexWrap:"wrap"}}>
                    {evidencia.map((ev,i)=>(
                      <div key={i} style={{textAlign:"center"}}>
                        <div style={{fontSize:13,color:"rgba(255,255,255,.3)"}}>min {ev.min}</div>
                        <div style={{fontSize:22}}>{ev.nivel==="Bajó"?"⬇️":ev.nivel==="Igual"?"➡️":"⬆️"}</div>
                        <div style={{fontSize:13,color:ev.nivel==="Bajó"?"#6BCA6B":ev.nivel==="Igual"?"#E8C46A":"#E86A6A"}}>{ev.nivel}</div>
                      </div>
                    ))}
                  </div>
                  {evidencia.filter(e=>e.nivel==="Bajó").length>0 && (
                    <div style={{marginTop:10,fontSize:15,color:"rgba(255,255,255,.6)",fontStyle:"italic"}}>
                      El malestar bajó solo. Sin hacer nada.
                    </div>
                  )}
                </div>
              )}
            </div>
            <div style={{fontSize:19,color:"rgba(255,255,255,.8)",fontWeight:700,marginBottom:14,textAlign:"center"}}>¿Qué pasó?</div>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:18}}>
              {["El impulso pasó solo","Lo pausé y elegí después","Fumé / consumí","Salí antes de tiempo"].map(v=>(
                <button key={v} className="chip"
                  style={{background:resultado===v?"#fff":"rgba(255,255,255,.09)",
                    border:"1px solid rgba(255,255,255,.18)",color:resultado===v?C.text:"#fff"}}
                  onClick={()=>setResultado(v)}>{v}</button>
              ))}
            </div>
            {resultado&&(
              <button className="btn" style={{background:"#fff",color:C.text,padding:"16px",width:"100%",fontSize:18,borderRadius:14}}
                onClick={guardar}>
                Guardar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function VectorScr({ day, updateDay, onClose, showToast }) {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
  const [d, setD] = useState({ disparador:"", emocion:"", intensidad:5, impulso:"", vector:"", respuesta:"" });
  const [showVecInfo, setShowVecInfo] = useState(false); // pantalla de info profunda del vector
  const intervalRef = useRef(null);
  const tipRef = useRef(null);
  const startRef = useRef(null);

  const tips = getTips(d.disparador + " " + d.emocion);

  useEffect(() => {
    if (running) {
      startRef.current = Date.now()-elapsed*1000;
      intervalRef.current = setInterval(()=>setElapsed(Math.floor((Date.now()-startRef.current)/1000)),1000);
      tipRef.current = setInterval(()=>setTipIdx(i=>(i+1)%tips.length),10000);
    } else { clearInterval(intervalRef.current); clearInterval(tipRef.current); }
    return ()=>{ clearInterval(intervalRef.current); clearInterval(tipRef.current); };
  },[running,tips]);

  const mins=Math.floor(elapsed/60), secs=elapsed%60;
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const next=(updates={})=>{setD(p=>({...p,...updates}));setStep(s=>s+1);};

  const guardar=()=>{
    setRunning(false);
    const mg=Math.round(elapsed/60);
    const ve={...d,timestamp:new Date().toISOString(),duracion_seg:elapsed,espacio_ganado_min:mg};
    updateDay(dd=>({
      ...dd,
      vectorEvents:[...(dd.vectorEvents||[]),ve],
      tolerancia_seg:(dd.tolerancia_seg||0)+elapsed,
      espacio_ganado:(dd.espacio_ganado||0)+mg,
      impulsos_vistos:(dd.impulsos_vistos||0)+1,
      impulsos_no_obedecidos:["Esperé","Lo observé","Elegí otra cosa","Lo dejé pasar"].includes(d.respuesta)
        ?(dd.impulsos_no_obedecidos||0)+1:(dd.impulsos_no_obedecidos||0),
      pausas:(dd.pausas||0)+1,
    }));
    if(elapsed>0) showToast(`${fmtSecs(elapsed)} de espacio ganado`,"🎯");
    else showToast("Vector registrado","🎯");
    onClose();
  };

  const DISPARADORES=["Terminé algo","Estoy esperando","Estoy solo","Me aburrí","Me incomodé","Tengo ansiedad","Es un hábito","Estrés","Otro"];
  const EMOCIONES=[["😌","Tranquilo"],["😊","Bien"],["😰","Ansioso"],["😤","Frustrado"],["😶","Vacío"],["😴","Cansado"],["😐","Neutro"]];
  const IMPULSOS=[["🚬","Nicotina"],["📱","Celular"],["🌐","Redes"],["💬","WhatsApp"],["🍺","Alcohol"],["🌿","Mota"],["🍕","Comida"],["💭","Fantasear"]];
  const RESPUESTAS=["Lo seguí","Esperé","Lo observé","Elegí otra cosa","Lo dejé pasar","Lo silencié"];

  // Barra de tiempo visible en pasos 1-6
  const TimerBar = () => step>=1 ? (
    <div style={{background:C.text,padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
      <div style={{color:"rgba(255,255,255,.4)",fontSize:15}}>⏱️ Cronómetro</div>
      <div className="pf" style={{color:"#fff",fontSize:24,fontWeight:700}}>
        {String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}
      </div>
      <div className="tip-pill" style={{padding:"5px 10px",maxWidth:160}}>
        <div style={{color:"rgba(255,255,255,.65)",fontSize:13,fontStyle:"italic"}}>{tips[tipIdx%tips.length]}</div>
      </div>
    </div>
  ) : null;

  return (
    <div className="scr" style={{background:C.bg}}>
      <div className="sh">
        <button className="btn btn-ghost" style={{padding:"8px 14px"}} onClick={()=>{setRunning(false);onClose();}}>← Salir</button>
        <div className="pf" style={{flex:1,textAlign:"center",fontSize:18,fontWeight:700}}>
          {step===0?"Vector":`Vector · ${step}/6`}
        </div>
        {step>=1
          ? <button className="btn btn-ghost" style={{padding:"8px 14px"}} onClick={guardar}>Guardar</button>
          : <div style={{width:70}}/>}
      </div>
      <TimerBar/>
      <div className="sb">

        {step===0 && (
          <div className="fi" style={{textAlign:"center",paddingTop:24}}>
            <div style={{fontSize:52,marginBottom:16}}>🎯</div>
            <div className="pf" style={{fontSize:26,fontWeight:700,marginBottom:12}}>¿Hacia dónde va tu mente?</div>
            <div style={{fontSize:17,color:C.textMid,lineHeight:1.85,marginBottom:32,maxWidth:300,margin:"0 auto 32px"}}>
              El cronómetro corre mientras respondes. Ese tiempo es espacio que ganas.
            </div>
            <button className="btn btn-primary" style={{maxWidth:280,margin:"0 auto",borderRadius:100,padding:"18px 40px",fontSize:19}}
              onClick={()=>{setRunning(true);setStep(1);}}>
              ⏱️ Iniciar
            </button>
          </div>
        )}

        {step===1 && (
          <div className="fi">
            <div style={{fontSize:21,fontWeight:700,marginBottom:20}}>¿Qué pasó?</div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {DISPARADORES.map(v=><button key={v} className={`chip ${d.disparador===v?"sel":""}`} onClick={()=>next({disparador:v})}>{v}</button>)}
            </div>
          </div>
        )}

        {step===2 && (
          <div className="fi">
            <div style={{fontSize:21,fontWeight:700,marginBottom:20}}>¿Qué emoción apareció?</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
              {EMOCIONES.map(([e,l])=>(
                <button key={l} className={`chip ${d.emocion===l?"sel":""}`} style={{width:"auto"}} onClick={()=>next({emocion:l})}>
                  <span style={{fontSize:21}}>{e}</span>{l}
                </button>
              ))}
            </div>
          </div>
        )}

        {step===3 && (
          <div className="fi">
            <div style={{fontSize:21,fontWeight:700,marginBottom:8}}>Intensidad de {d.emocion}</div>
            <div style={{fontSize:16,color:C.textMid,marginBottom:24}}>0 = nada · 10 = máxima</div>
            <div style={{textAlign:"center",marginBottom:24}}>
              <div className="pf" style={{fontSize:80,fontWeight:700,color:C.warn}}>{d.intensidad}</div>
              <div style={{fontSize:16,color:C.textMid,marginTop:4}}>
                {d.intensidad<=2?"Apenas perceptible":d.intensidad<=4?"Leve":d.intensidad<=6?"Moderada":d.intensidad<=8?"Alta":"Muy alta"}
              </div>
            </div>
            <input type="range" min={0} max={10} step={1} value={d.intensidad}
              onChange={e=>set("intensidad",Number(e.target.value))}
              style={{width:"100%",height:8,borderRadius:100,accentColor:C.warn,cursor:"pointer",marginBottom:24}}/>
            <button className="btn btn-primary" style={{fontSize:18,padding:"15px"}} onClick={()=>next()}>Continuar →</button>
          </div>
        )}

        {step===4 && (
          <div className="fi">
            <div style={{fontSize:21,fontWeight:700,marginBottom:20}}>¿Qué quiso hacer tu cerebro?</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
              {IMPULSOS.map(([e,l])=>(
                <button key={l} className={`chip ${d.impulso===l?"sel":""}`} style={{width:"auto"}} onClick={()=>next({impulso:l})}>
                  <span style={{fontSize:20}}>{e}</span>{l}
                </button>
              ))}
            </div>
          </div>
        )}

        {step===5 && !showVecInfo && (
          <div className="fi">
            <div style={{fontSize:21,fontWeight:700,marginBottom:6}}>¿Hacia donde iba tu mente?</div>
            <div style={{fontSize:16,color:C.textMid,marginBottom:18}}>Elige el vector que mejor lo describe</div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {Object.entries(VECTORES).map(([key,vi])=>(
                <button key={key} className="vec-card"
                  style={{background:d.vector===key?vi.color:vi.pale,borderColor:vi.color}}
                  onClick={()=>{setD(p=>({...p,vector:key}));setShowVecInfo(true);}}>
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:4}}>
                    <span style={{fontSize:30}}>{vi.emoji}</span>
                    <div>
                      <div style={{fontSize:19,fontWeight:700,color:d.vector===key?"#fff":vi.color}}>{vi.nombre}</div>
                      <div style={{fontSize:15,fontStyle:"italic",color:d.vector===key?"rgba(255,255,255,.65)":C.textMid}}>"{vi.frase}"</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pantalla de info profunda del vector */}
        {step===5 && showVecInfo && d.vector && VECTORES[d.vector] && VECTOR_INFO_DEEP[d.vector] && (()=>{
          const vi=VECTORES[d.vector];
          const info=VECTOR_INFO_DEEP[d.vector];
          return(
            <div className="fi">
              <div style={{background:vi.pale,borderRadius:16,padding:"16px 18px",marginBottom:14,display:"flex",alignItems:"center",gap:12}}>
                <div style={{fontSize:34}}>{vi.emoji}</div>
                <div>
                  <div style={{fontSize:20,fontWeight:800,color:vi.color}}>{vi.nombre}</div>
                  <div style={{fontSize:15,color:vi.color,opacity:.75,marginTop:2}}>{info.desc}</div>
                </div>
              </div>
              {[{l:"Como se siente",v:info.comoSiente},{l:"Como se ve",v:info.comoVe}].map(({l,v})=>(
                <div key={l} style={{background:C.surfaceAlt,borderRadius:14,padding:"14px 16px",marginBottom:12}}>
                  <div style={{fontSize:13,fontWeight:800,color:C.textMid,letterSpacing:".06em",marginBottom:5}}>{l.toUpperCase()}</div>
                  <div style={{fontSize:17,color:C.text,lineHeight:1.85}}>{v}</div>
                </div>
              ))}
              <div style={{background:vi.color,borderRadius:14,padding:"16px",marginBottom:14}}>
                <div style={{fontSize:13,fontWeight:800,color:"rgba(255,255,255,.4)",letterSpacing:".06em",marginBottom:10}}>EJERCICIO: {info.ejercicio.toUpperCase()}</div>
                {info.opciones.map((o,i)=>(
                  <button key={i} onClick={()=>{setShowVecInfo(false);next({});}}
                    style={{width:"100%",background:"rgba(255,255,255,.12)",border:"1px solid rgba(255,255,255,.2)",
                      borderRadius:12,padding:"12px 14px",cursor:"pointer",textAlign:"left",marginBottom:8,
                      display:"flex",alignItems:"center",gap:10}}>
                    <div style={{color:"rgba(255,255,255,.4)",fontSize:15,flexShrink:0}}>{i+1}.</div>
                    <div style={{fontSize:17,color:"#fff",lineHeight:1.5}}>{o}</div>
                  </button>
                ))}
              </div>
              <button onClick={()=>{setShowVecInfo(false);next({});}}
                style={{width:"100%",background:"transparent",border:`2px solid ${vi.color}40`,
                  borderRadius:14,padding:"12px",cursor:"pointer",fontSize:17,fontWeight:700,
                  color:vi.color,fontFamily:"'DM Sans',sans-serif"}}>
                Continuar sin elegir opcion
              </button>
            </div>
          );
        })()}


        {step===6 && (
          <div className="fi">
            <div style={{background:C.accentPale,borderRadius:16,padding:20,textAlign:"center",marginBottom:20}}>
              <div style={{fontSize:15,color:C.textMid,marginBottom:4}}>Espacio ganado</div>
              <div className="pf" style={{fontSize:52,fontWeight:700,color:C.accent}}>
                {String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}
              </div>
              {d.vector && VECTORES[d.vector] && (
                <div style={{marginTop:8,fontSize:17,fontWeight:700,color:VECTORES[d.vector].color}}>
                  {VECTORES[d.vector].emoji} {VECTORES[d.vector].nombre}
                </div>
              )}
            </div>
            <div style={{fontSize:21,fontWeight:700,marginBottom:16}}>¿Qué hiciste?</div>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
              {RESPUESTAS.map(v=>(
                <button key={v} className={`chip ${d.respuesta===v?"sel":""}`} onClick={()=>set("respuesta",v)}>{v}</button>
              ))}
            </div>
            <button className="btn btn-primary" style={{fontSize:18,padding:"16px",opacity:d.respuesta?1:.4}}
              disabled={!d.respuesta} onClick={guardar}>
              Guardar Vector
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   REGISTRO COMPLETO SCR
═══════════════════════════════════════════ */
function RegScr({ day, updateDay, onClose, showToast }) {
  const [step, setStep] = useState(1);
  const [d, setD] = useState({ categoria:"", tipo_nicotina:"", deteccion:"", tipo_conducta:"", buscaba:"", emocion:"", lugar:"", vector:"", nota:"", disfruto:"", sentido_post:"" });
  const auto=(u)=>{setD(p=>({...p,...u}));setTimeout(()=>setStep(s=>s+1),240);};
  const back=()=>setStep(s=>Math.max(1,s-1));

  const allSteps=[
    {id:"s",  q:"¿Qué consumiste?"},
    {id:"det",q:"¿Cuándo te diste cuenta?"},
    {id:"tn", q:"¿Qué tipo?"},
    {id:"c",  q:"¿Cómo fue?"},
    {id:"b",  q:"¿Qué buscabas?"},
    {id:"vec",q:"¿Hacia dónde iba tu mente?"},
    {id:"e",  q:"¿Cómo te sentías?"},
    {id:"l",  q:"¿Dónde estabas?"},
    {id:"dis",q:"¿Lo disfrutaste?"},
    {id:"post",q:"¿Cómo te sentiste después?"},
    {id:"n",  q:"Nota (opcional)"},
  ];
  const activeSteps=allSteps.filter(st=>{
    if(st.id==="tn")  return d.categoria==="nicotina";
    if(st.id==="c")   return d.categoria!=="";
    if(st.id==="dis"||st.id==="post") return d.categoria==="nicotina"||d.categoria==="alcohol";
    return true;
  });
  const cur=activeSteps[step-1]||activeSteps[activeSteps.length-1];

  const handleSave=()=>{
    const ev={...d,timestamp:new Date().toISOString(),automatismo:d.tipo_conducta==="Automático"};
    updateDay(dd=>{
      const newEvs=[...(dd.eventos||[]),ev];
      const nics=newEvs.filter(e=>e.categoria==="nicotina");
      let esp=dd.espacio_ganado||0;
      if(nics.length>=2){const g=Math.floor((new Date(nics[nics.length-1].timestamp)-new Date(nics[nics.length-2].timestamp))/60000);if(g>0&&g<300)esp=Math.max(esp,g);}
      return{...dd,eventos:newEvs,espacio_ganado:esp,impulsos_vistos:(dd.impulsos_vistos||0)+1};
    });
    showToast("Evento registrado","📝");onClose();
  };

  const renderC=()=>{
    if(cur.id==="s") return(
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {[["🚬","Nicotina","nicotina"],["🍺","Alcohol","alcohol"],["🌿","Mota","mota"],["📱","Conducta","conducta"],["🎯","Otro","otro"]].map(([e,l,v])=>(
          <button key={v} className={`chip ${d.categoria===v?"sel":""}`} onClick={()=>auto({categoria:v})}>
            <span style={{fontSize:22}}>{e}</span>{l}
          </button>
        ))}
      </div>
    );
    if(cur.id==="det") return(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <div style={{background:"#EBF0F7",borderRadius:16,padding:"14px 16px",marginBottom:4}}>
          <div style={{fontSize:15,color:"#1A3A5C",fontWeight:700,marginBottom:4}}>La métrica más importante</div>
          <div style={{fontSize:16,color:"#1A3A5C",lineHeight:1.8}}>Detectar antes de consumir es el mayor indicador de progreso — más que cuántos cigarros fumaste.</div>
        </div>
        {[
          {v:"Antes",   e:"🟢", desc:"Me di cuenta antes de hacerlo",      color:"#2D7A1A", pale:"#EBF5E3"},
          {v:"Durante", e:"🟡", desc:"Me di cuenta mientras lo hacía",      color:"#C8941A", pale:"#FEF9EC"},
          {v:"Después", e:"🔴", desc:"Me di cuenta cuando ya había terminado",color:"#7C1A1A", pale:"#F7EBEB"},
        ].map(({v,e,desc,color,pale})=>(
          <button key={v} className={`chip ${d.deteccion===v?"sel":""}`}
            style={{width:"100%",padding:"16px 18px",borderRadius:16,
              background:d.deteccion===v?color:pale,
              border:`2px solid ${color}40`,justifyContent:"flex-start",gap:14}}
            onClick={()=>auto({deteccion:v})}>
            <span style={{fontSize:26}}>{e}</span>
            <div style={{textAlign:"left"}}>
              <div style={{fontSize:18,fontWeight:800,color:d.deteccion===v?"#fff":color}}>{v}</div>
              <div style={{fontSize:15,color:d.deteccion===v?"rgba(255,255,255,.7)":C.textMid,marginTop:2}}>{desc}</div>
            </div>
          </button>
        ))}
      </div>
    );
    if(cur.id==="tn") return(
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {[["🚬","Cigarro","Cigarro"],["🔵","IQOS","IQOS"],["💨","Vape","Vape"],["🚬","Puro","Puro"]].map(([e,l,v])=>(
          <button key={v} className={`chip ${d.tipo_nicotina===v?"sel":""}`} onClick={()=>auto({tipo_nicotina:v})}>
            <span style={{fontSize:22}}>{e}</span>{l}
          </button>
        ))}
      </div>
    );
    if(cur.id==="c") return(
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {[["🔄","Automático — sin pensar","Automático"],["✅","Consciente — lo elegí","Consciente"],["🎯","Lo detecté antes","Con detección"]].map(([e,l,v])=>(
          <button key={v} className={`chip ${d.tipo_conducta===v?"sel":""}`} onClick={()=>auto({tipo_conducta:v})}>
            <span style={{fontSize:22}}>{e}</span>{l}
          </button>
        ))}
      </div>
    );
    if(cur.id==="b") return(
      <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
        {["Moverse","Relajarse","Premio","Pausa","Vacío","Ansiedad","Hábito","Estrés","Soledad","Aburrimiento","Celebrar"].map(v=>(
          <button key={v} className={`chip ${d.buscaba===v?"sel":""}`} style={{width:"auto"}} onClick={()=>auto({buscaba:v})}>{v}</button>
        ))}
      </div>
    );
    if(cur.id==="vec") return(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {Object.entries(VECTORES).map(([key,vi])=>(
          <button key={key} className="vec-card" style={{background:d.vector===key?vi.color:vi.pale,borderColor:vi.color}} onClick={()=>auto({vector:key})}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:26}}>{vi.emoji}</span>
              <div>
                <div style={{fontSize:18,fontWeight:700,color:d.vector===key?"#fff":vi.color}}>{vi.nombre}</div>
                <div style={{fontSize:15,fontStyle:"italic",color:d.vector===key?"rgba(255,255,255,.65)":C.textMid}}>"{vi.frase}"</div>
              </div>
            </div>
          </button>
        ))}
        <button className="btn btn-ghost" onClick={()=>auto({vector:""})}>Saltar</button>
      </div>
    );
    if(cur.id==="e") return(
      <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
        {[["😊","Contento"],["😰","Ansioso"],["😴","Cansado"],["😐","Neutro"],["😤","Frustrado"],["😶","Vacío"],["😌","Tranquilo"]].map(([e,l])=>(
          <button key={l} className={`chip ${d.emocion===l?"sel":""}`} style={{width:"auto"}} onClick={()=>auto({emocion:l})}>
            <span style={{fontSize:21}}>{e}</span>{l}
          </button>
        ))}
      </div>
    );
    if(cur.id==="l") return(
      <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
        {[["🏠","Casa"],["🏥","Consultorio"],["🚗","Auto"],["🌳","Exterior"],["🍽️","Restaurante"],["💼","Trabajo"]].map(([e,l])=>(
          <button key={l} className={`chip ${d.lugar===l?"sel":""}`} style={{width:"auto"}} onClick={()=>auto({lugar:l})}>
            <span style={{fontSize:21}}>{e}</span>{l}
          </button>
        ))}
      </div>
    );
    if(cur.id==="dis") return(
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {[["😊","Sí, lo disfruté","Sí"],["😐","A medias","A medias"],["😔","No lo disfruté","No"]].map(([e,l,v])=>(
          <button key={v} className={`chip ${d.disfruto===v?"sel":""}`} onClick={()=>auto({disfruto:v})}>
            <span style={{fontSize:22}}>{e}</span>{l}
          </button>
        ))}
      </div>
    );
    if(cur.id==="post") return(
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {[["😊","Bien","Bien"],["😐","Neutro / igual","Neutro"],["😔","Mal / arrepentido","Mal"]].map(([e,l,v])=>(
          <button key={v} className={`chip ${d.sentido_post===v?"sel":""}`} onClick={()=>auto({sentido_post:v})}>
            <span style={{fontSize:22}}>{e}</span>{l}
          </button>
        ))}
      </div>
    );
    if(cur.id==="n") return(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <textarea value={d.nota} onChange={e=>setD(p=>({...p,nota:e.target.value}))} placeholder="Nota opcional..."/>
        <button className="btn btn-primary" style={{fontSize:18,padding:"15px"}} onClick={handleSave}>Guardar registro</button>
      </div>
    );
    return null;
  };

  return(
    <div className="scr">
      <ScrHeader title={`Registro · ${step}/${activeSteps.length}`} onBack={step>1?back:onClose}
        right={<button className="btn btn-ghost" style={{padding:"8px 14px"}} onClick={handleSave}>Guardar</button>}/>
      <div className="sb"><div className="fi" key={step}>
        <div style={{fontSize:21,fontWeight:700,marginBottom:20}}>{cur.q}</div>
        {renderC()}
      </div></div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   CHECK-IN SCR
═══════════════════════════════════════════ */
function CheckInScr({ day, updateDay, onClose, showToast }) {
  const [step, setStep] = useState(1);
  const [tipo, setTipo] = useState("");
  const [emocion, setEmocion] = useState("");
  const [intensidad, setIntensidad] = useState(5);

  const EA=[{e:"😌",l:"Tranquilo"},{e:"😊",l:"Contento"},{e:"😄",l:"Feliz"},{e:"🤩",l:"Emocionado"},{e:"😌",l:"En flujo"}];
  const EI=[{e:"😰",l:"Ansioso"},{e:"😤",l:"Frustrado"},{e:"😴",l:"Cansado"},{e:"😶",l:"Vacío"},{e:"😐",l:"Neutro"},{e:"😔",l:"Triste"}];

  const save=()=>{
    updateDay(dd=>({...dd,checkIns:[...(dd.checkIns||[]),{tipo,emocion,intensidad,timestamp:new Date().toISOString()}]}));
    showToast("Check-in guardado","🌡️");onClose();
  };

  return(
    <div className="scr">
      <ScrHeader title={`¿Cómo estoy? · ${step}/3`} onBack={step>1?()=>setStep(s=>s-1):onClose}/>
      <div className="sb"><div className="fi" key={step}>
        {step===1 && (<>
          <div style={{fontSize:21,fontWeight:700,marginBottom:20}}>¿Qué tipo de emoción?</div>
          {[["agradable","😊","Agradable","Tranquilo, contento..."],["incomoda","😰","Incómoda","Ansioso, frustrado..."]].map(([v,e,l,sub])=>(
            <button key={v} className={`chip ${tipo===v?"sel":""}`} style={{marginBottom:10,width:"100%",padding:"18px"}}
              onClick={()=>{setTipo(v);setTimeout(()=>setStep(2),220);}}>
              <span style={{fontSize:26}}>{e}</span>
              <div style={{textAlign:"left"}}>
                <div style={{fontWeight:700,fontSize:18}}>{l}</div>
                <div style={{fontSize:15,color:tipo===v?"rgba(255,255,255,.6)":C.textMid}}>{sub}</div>
              </div>
            </button>
          ))}
        </>)}
        {step===2 && (<>
          <div style={{fontSize:21,fontWeight:700,marginBottom:20}}>¿Cuál se acerca más?</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
            {(tipo==="agradable"?EA:EI).map(({e,l})=>(
              <button key={l} className={`chip ${emocion===l?"sel":""}`} style={{width:"auto"}}
                onClick={()=>{setEmocion(l);setTimeout(()=>setStep(3),220);}}>
                <span style={{fontSize:21}}>{e}</span>{l}
              </button>
            ))}
          </div>
        </>)}
        {step===3 && (<>
          <div style={{fontSize:21,fontWeight:700,marginBottom:24}}>Intensidad de {emocion}</div>
          <div style={{textAlign:"center",marginBottom:24}}>
            <div className="pf" style={{fontSize:80,fontWeight:700,color:tipo==="agradable"?C.teal:C.warn}}>{intensidad}</div>
            <div style={{fontSize:16,color:C.textMid,marginTop:4}}>
              {intensidad<=2?"Apenas perceptible":intensidad<=4?"Leve":intensidad<=6?"Moderada":intensidad<=8?"Alta":"Muy alta"}
            </div>
          </div>
          <input type="range" min={0} max={10} step={1} value={intensidad}
            onChange={e=>setIntensidad(Number(e.target.value))}
            style={{width:"100%",height:8,borderRadius:100,accentColor:tipo==="agradable"?C.teal:C.warn,cursor:"pointer",marginBottom:24}}/>
          <div style={{background:tipo==="agradable"?C.tealPale:C.warnPale,borderRadius:14,padding:16,marginBottom:20}}>
            <div style={{fontSize:18,fontWeight:700,color:tipo==="agradable"?C.teal:C.warn}}>{emocion} · {intensidad}/10</div>
            <div style={{fontSize:15,color:C.textMid,marginTop:4}}>{new Date().toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit"})}</div>
          </div>
          <button className="btn btn-primary" style={{fontSize:18,padding:"15px"}} onClick={save}>Guardar check-in</button>
        </>)}
      </div></div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   AMENAZA SCR
═══════════════════════════════════════════ */
function AmenazaScr({ day, updateDay, onClose, showToast }) {
  const [selA, setSelA] = useState(null);
  const [fase, setFase] = useState("lista"); // lista | intro | profunda
  const [liked, setLiked] = useState(() => day.amenaza_feedback||{});

  const guardar = (amenaza) => {
    updateDay(dd=>({
      ...dd,
      amenazas:[...(dd.amenazas||[]),{...amenaza,timestamp:new Date().toISOString()}],
      impulsos_vistos:(dd.impulsos_vistos||0)+1,
    }));
    showToast(`${amenaza.l} registrada`, amenaza.e);
  };

  const handleLike = (key, dir) => {
    const next = {...liked, [key]:dir};
    setLiked(next);
    updateDay(dd=>({...dd, amenaza_feedback:{...(dd.amenaza_feedback||{}), [key]:dir}}));
  };

  const ultimaAmenaza = (day.amenazas||[]).slice(-1)[0]||null;
  const info = selA ? AMENAZA_INFO[selA.key] : null;
  const yo   = selA ? AMENAZA_YO[selA.key]   : null;

  return (
    <div className="scr">
      <div className="sh">
        <button className="btn btn-ghost" style={{padding:"8px 14px"}}
          onClick={fase==="lista"?onClose:fase==="intro"?()=>{setSelA(null);setFase("lista");}:()=>setFase("intro")}>
          {fase==="lista"?"✕":"← Atrás"}
        </button>
        <div className="pf" style={{flex:1,textAlign:"center",fontSize:18,fontWeight:700}}>
          {fase==="lista"?"Amenaza detectada":fase==="intro"?selA?.l:"Profundizar"}
        </div>
        <div style={{width:70}}/>
      </div>

      <div className="sb">

        {/* ── LISTA ── */}
        {fase==="lista" && (
          <div className="fi">
            <div style={{background:"#F7EBF0",borderRadius:14,padding:"14px 16px",marginBottom:14}}>
              <div style={{fontSize:18,fontWeight:700,color:"#7C2D42",marginBottom:4}}>¿Qué amenaza apareció?</div>
              <div style={{fontSize:16,color:"#7C2D42",lineHeight:1.6,opacity:.85}}>Tu cerebro no evita problemas. Evita emociones futuras.</div>
            </div>
            {ultimaAmenaza&&(
              <div style={{background:C.surfaceAlt,borderRadius:12,padding:"10px 14px",marginBottom:12,fontSize:16,color:C.textMid}}>
                Última: {ultimaAmenaza.e} {ultimaAmenaza.l} · {timeAgoExtended(ultimaAmenaza.timestamp)}
              </div>
            )}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {AMENAZAS.map(a=>{
                const feedb=liked[a.key];
                return(
                  <button key={a.key}
                    onClick={()=>{guardar(a);setSelA(a);setFase("intro");}}
                    style={{background:"#F7EBF0",
                      border:`2px solid ${feedb==="up"?"#2D7A1A":feedb==="down"?"#8B4513":"#7C2D4215"}`,
                      borderRadius:16,padding:"16px 10px",cursor:"pointer",
                      display:"flex",flexDirection:"column",alignItems:"center",gap:6,position:"relative"}}
                    onPointerDown={e=>e.currentTarget.style.transform="scale(.94)"}
                    onPointerUp={e=>e.currentTarget.style.transform=""}
                    onPointerLeave={e=>e.currentTarget.style.transform=""}>
                    <div style={{fontSize:32}}>{a.e}</div>
                    <div style={{fontSize:16,fontWeight:800,color:"#7C2D42",lineHeight:1.2,textAlign:"center"}}>{a.l}</div>
                    {feedb&&<div style={{position:"absolute",top:6,right:8,fontSize:15}}>{feedb==="up"?"👍":"👎"}</div>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── INTRO: registrada + ¿profundizar? ── */}
        {fase==="intro" && selA && info && (
          <div className="fi">
            <div style={{background:"#F7EBF0",borderRadius:18,padding:"18px 20px",marginBottom:16,
              display:"flex",alignItems:"center",gap:14}}>
              <div style={{fontSize:40}}>{selA.e}</div>
              <div>
                <div style={{fontSize:22,fontWeight:800,color:"#7C2D42"}}>{info.titulo}</div>
                <div style={{fontSize:16,color:"#7C2D42",opacity:.7,marginTop:2}}>Registrada ✓</div>
              </div>
            </div>
            <div style={{background:"#1A1916",borderRadius:16,padding:"16px 18px",marginBottom:14}}>
              <div style={{fontSize:18,color:"rgba(255,255,255,.75)",lineHeight:1.85}}>{info.quees}</div>
            </div>
            <button onClick={()=>setFase("profunda")}
              style={{width:"100%",background:"#7C2D42",border:"none",borderRadius:16,
                padding:"18px",cursor:"pointer",marginBottom:10,
                display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
              <span style={{fontSize:22}}>🔍</span>
              <span style={{fontSize:19,fontWeight:800,color:"#fff"}}>Profundizar</span>
            </button>
            <div style={{display:"flex",gap:10,marginBottom:14}}>
              <button onClick={()=>{handleLike(selA.key,"up");onClose();}}
                style={{flex:1,background:C.accentPale,border:`2px solid ${C.accent}30`,
                  borderRadius:14,padding:"14px",cursor:"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                <span style={{fontSize:22}}>👍</span>
                <span style={{fontSize:17,fontWeight:800,color:C.accent}}>Me sirvió</span>
              </button>
              <button onClick={()=>{handleLike(selA.key,"down");onClose();}}
                style={{flex:1,background:"#FDF0E8",border:"2px solid #8B451330",
                  borderRadius:14,padding:"14px",cursor:"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                <span style={{fontSize:22}}>👎</span>
                <span style={{fontSize:17,fontWeight:800,color:"#8B4513"}}>No tanto</span>
              </button>
            </div>
            <button onClick={onClose}
              style={{width:"100%",background:"transparent",border:"2px solid #E8E6E0",
                borderRadius:14,padding:"12px",cursor:"pointer",
                fontSize:17,fontWeight:700,color:"#6B6860",fontFamily:"'DM Sans',sans-serif"}}>
              Cerrar
            </button>
          </div>
        )}

        {/* ── PROFUNDA: toda la introspección ── */}
        {fase==="profunda" && selA && info && yo && (
          <div className="fi">
            {/* Header */}
            <div style={{background:"#7C2D42",borderRadius:18,padding:"18px 20px",marginBottom:16,
              display:"flex",alignItems:"center",gap:14}}>
              <div style={{fontSize:40}}>{selA.e}</div>
              <div>
                <div style={{fontSize:22,fontWeight:800,color:"#fff"}}>{info.titulo}</div>
                <div style={{fontSize:16,color:"rgba(255,255,255,.65)",marginTop:2}}>Introspección profunda</div>
              </div>
            </div>

            {/* Qué es */}
            <div style={{background:C.surfaceAlt,borderRadius:16,padding:"16px 18px",marginBottom:12}}>
              <div style={{fontSize:14,fontWeight:800,color:C.textMid,letterSpacing:".07em",marginBottom:8}}>QUÉ ESTÁ PASANDO</div>
              <div style={{fontSize:18,color:C.text,lineHeight:1.8}}>{info.quees}</div>
            </div>

            {/* Cómo se siente */}
            <div style={{background:"#FDF0E8",borderRadius:16,padding:"16px 18px",marginBottom:12}}>
              <div style={{fontSize:14,fontWeight:800,color:"#8B4513",letterSpacing:".07em",marginBottom:8}}>CÓMO SE SIENTE EN EL CUERPO</div>
              <div style={{fontSize:18,color:"#8B4513",lineHeight:1.8}}>{info.comoSiente}</div>
            </div>

            {/* Cómo lo ve */}
            <div style={{background:C.surfaceAlt,borderRadius:16,padding:"16px 18px",marginBottom:12}}>
              <div style={{fontSize:14,fontWeight:800,color:C.textMid,letterSpacing:".07em",marginBottom:8}}>CÓMO LO VE TU MENTE</div>
              <div style={{fontSize:18,color:C.text,lineHeight:1.8}}>{info.comoVe}</div>
            </div>

            {/* Parte afectada */}
            <div style={{background:"#F0EBF7",borderRadius:16,padding:"16px 18px",marginBottom:12}}>
              <div style={{fontSize:14,fontWeight:800,color:"#3D1A5C",letterSpacing:".07em",marginBottom:8}}>QUÉ PARTE DE TI ESTÁ EN JUEGO</div>
              <div style={{fontSize:18,color:"#3D1A5C",lineHeight:1.8}}>{yo.parteAfectada}</div>
            </div>

            {/* Partes del yo */}
            {[
              {l:"Yo adulto",  v:yo.yoAdulto,  bg:"#EBF5E3", color:"#2D5016"},
              {l:"Yo niño",    v:yo.yoNino,    bg:"#EBF0F7", color:"#1A3A5C"},
              {l:"Yo de pareja",v:yo.yoPareja, bg:"#F7EBF0", color:"#7C2D42"},
            ].map(({l,v,bg,color})=>(
              <div key={l} style={{background:bg,borderRadius:16,padding:"16px 18px",marginBottom:12}}>
                <div style={{fontSize:14,fontWeight:800,color,letterSpacing:".07em",marginBottom:8}}>{l.toUpperCase()}</div>
                <div style={{fontSize:18,color,lineHeight:1.8}}>{v}</div>
              </div>
            ))}

            {/* Cómo resolver */}
            <div style={{background:"#1A1916",borderRadius:16,padding:"18px",marginBottom:14}}>
              <div style={{fontSize:14,fontWeight:800,color:"rgba(255,255,255,.45)",letterSpacing:".07em",marginBottom:12}}>CÓMO RESOLVERLO</div>
              {info.resolver.map((r,i)=>(
                <div key={i} style={{display:"flex",gap:12,marginBottom:10,alignItems:"flex-start"}}>
                  <div style={{color:"rgba(255,255,255,.35)",fontSize:17,flexShrink:0,marginTop:1}}>{i+1}.</div>
                  <div style={{fontSize:18,color:"#fff",lineHeight:1.85}}>{r}</div>
                </div>
              ))}
            </div>

            {/* Likes */}
            <div style={{display:"flex",gap:10,marginBottom:14}}>
              <button onClick={()=>{handleLike(selA.key,"up");onClose();}}
                style={{flex:1,background:C.accentPale,border:`2px solid ${C.accent}30`,
                  borderRadius:14,padding:"16px",cursor:"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                <span style={{fontSize:24}}>👍</span>
                <span style={{fontSize:18,fontWeight:800,color:C.accent}}>Me sirvió</span>
              </button>
              <button onClick={()=>{handleLike(selA.key,"down");onClose();}}
                style={{flex:1,background:"#FDF0E8",border:"2px solid #8B451330",
                  borderRadius:14,padding:"16px",cursor:"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                <span style={{fontSize:24}}>👎</span>
                <span style={{fontSize:18,fontWeight:800,color:"#8B4513"}}>No tanto</span>
              </button>
            </div>
            <button onClick={onClose}
              style={{width:"100%",background:"transparent",border:"2px solid #E8E6E0",
                borderRadius:14,padding:"14px",cursor:"pointer",
                fontSize:17,fontWeight:700,color:"#6B6860",fontFamily:"'DM Sans',sans-serif"}}>
              Cerrar
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

function NoResolverScr({ day, updateDay, onClose, showToast, openScr }) {
  const [fase, setFase] = useState("que"); // que | esperar | listo
  const [queTema, setQueTema] = useState(null);
  const [puedeEsperar, setPuedeEsperar] = useState(null);

  const guardar = () => {
    updateDay(dd => ({
      ...dd,
      no_resolver: [...(dd.no_resolver||[]), {
        tema: queTema?.l||"Otro",
        puedeEsperar,
        timestamp: new Date().toISOString(),
      }],
      impulsos_no_obedecidos: (dd.impulsos_no_obedecidos||0)+1,
    }));
  };

  return (
    <div className="scr" style={{background:"#EBF0F7"}}>
      <div className="sh" style={{background:"#EBF0F7",borderColor:"#1A3A5C20"}}>
        <button className="btn btn-ghost" style={{borderColor:"#1A3A5C30",color:"#1A3A5C"}} onClick={onClose}>← Salir</button>
        <div style={{flex:1,textAlign:"center",fontSize:18,fontWeight:800,color:"#1A3A5C"}}>No voy a resolver esto ahora</div>
        <div style={{width:70}}/>
      </div>

      <div className="sb" style={{display:"flex",flexDirection:"column",gap:16}}>

        {fase==="que" && (
          <div className="fi">
            <div style={{background:"#1A3A5C",borderRadius:18,padding:"18px 20px",marginBottom:16}}>
              <div className="pf" style={{fontSize:24,fontWeight:700,color:"#fff",marginBottom:8}}>🛑 Para.</div>
              <div style={{fontSize:17,color:"rgba(255,255,255,.75)",lineHeight:1.85}}>
                Esto que sientes como urgente, probablemente puede esperar 30 minutos. ¿Qué estás intentando resolver?
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {QUE_RESOLVER.map(t=>(
                <button key={t.k} onClick={()=>{setQueTema(t);setFase("esperar");}}
                  style={{background:"rgba(255,255,255,.8)",border:"2px solid #1A3A5C20",
                    borderRadius:16,padding:"16px 18px",cursor:"pointer",textAlign:"left",
                    display:"flex",alignItems:"center",gap:14}}>
                  <span style={{fontSize:28}}>{t.e}</span>
                  <span style={{fontSize:18,fontWeight:700,color:"#1A3A5C"}}>{t.l}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {fase==="esperar" && (
          <div className="fi">
            <div style={{background:"#1A3A5C",borderRadius:18,padding:"18px 20px",marginBottom:16}}>
              <div style={{fontSize:17,color:"rgba(255,255,255,.6)",marginBottom:6}}>{queTema?.e} {queTema?.l}</div>
              <div className="pf" style={{fontSize:24,fontWeight:700,color:"#fff"}}>¿Puede esperar 30 minutos?</div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <button onClick={()=>{setPuedeEsperar(true);setFase("listo");guardar();}}
                style={{background:"#EBF5E3",border:"2px solid #2D7A1A40",borderRadius:16,
                  padding:"20px",cursor:"pointer",textAlign:"center"}}>
                <div style={{fontSize:30,marginBottom:6}}>✅</div>
                <div style={{fontSize:19,fontWeight:800,color:"#2D7A1A"}}>Sí, puede esperar</div>
                <div style={{fontSize:15,color:"#2D7A1A",marginTop:4,opacity:.8}}>Voy a iniciar el cronómetro</div>
              </button>
              <button onClick={()=>{setPuedeEsperar(false);guardar();showToast("Registrado","🛑");onClose();}}
                style={{background:"rgba(255,255,255,.6)",border:"2px solid #1A3A5C20",borderRadius:16,
                  padding:"16px",cursor:"pointer",textAlign:"center"}}>
                <div style={{fontSize:19,fontWeight:700,color:"#1A3A5C"}}>No, es urgente de verdad</div>
              </button>
            </div>
          </div>
        )}

        {fase==="listo" && (
          <div className="fi" style={{textAlign:"center"}}>
            <div style={{fontSize:52,marginBottom:16}}>🛑</div>
            <div className="pf" style={{fontSize:26,fontWeight:700,color:"#1A3A5C",marginBottom:8}}>
              {queTema?.e} {queTema?.l}
            </div>
            <div style={{fontSize:18,color:"#1A3A5C",lineHeight:1.85,marginBottom:24,opacity:.8}}>
              No lo vas a resolver ahora.<br/>El cronómetro empieza. Aguanta 30 minutos.
            </div>
            <button onClick={()=>{onClose();openScr("ntm");}}
              style={{background:"#1A3A5C",border:"none",borderRadius:16,padding:"18px 32px",
                cursor:"pointer",color:"#fff",fontSize:19,fontWeight:800,fontFamily:"'DM Sans',sans-serif",
                marginBottom:12,width:"100%"}}>
              ⏱️ Iniciar cronómetro
            </button>
            <button onClick={onClose}
              style={{background:"transparent",border:"none",cursor:"pointer",
                color:"#1A3A5C",fontSize:17,fontWeight:600,fontFamily:"'DM Sans',sans-serif",opacity:.6}}>
              Cerrar sin cronómetro
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════
   REGISTRAR SCR — hub central de registro
   4 opciones: Cómo estoy · Impulso · Amenaza · Vector
═══════════════════════════════════════════ */
function RegistrarScr({ day, updateDay, onClose, showToast, lugarActivo, openScr }) {
  const [vista, setVista] = useState("menu");
  // Consumo
  const [cPaso, setCPaso] = useState(1);
  const [cSust, setCSust] = useState(null);
  const [cEmo,  setCEmo]  = useState("");
  // Impulso
  const [iPaso, setIPaso] = useState(1);
  const [iQue,  setIQue]  = useState(null);
  const [iEmo,  setIEmo]  = useState("");
  const [iQPas, setIQPas] = useState("");
  const [iCelebra, setICelebra] = useState(false);
  const [iSentPost, setISentPost] = useState("");
  // Sentencia
  const [sentEvento, setSentEvento] = useState("");
  const [sentTexto,  setSentTexto]  = useState("");
  const [sentEsHecho,setSentEsHecho]= useState(null);
  // Realidad vs Historia
  const [rvhPaso,   setRvhPaso]   = useState(1);
  const [rvhReal,   setRvhReal]   = useState("");
  const [rvhEmo,    setRvhEmo]    = useState("");
  const [rvhHist,   setRvhHist]   = useState("");
  const [rvhEvid,   setRvhEvid]   = useState("");
  // Retirar expediente
  const [expAQuien, setExpAQuien] = useState(null);
  // Dolor sano
  const [dolorTema, setDolorTema] = useState(null);
  const [dolorAcc,  setDolorAcc]  = useState(null);
  // VECTOR — clasificación mental
  const [vPaso,      setVPaso]      = useState(1);
  const [vCat,       setVCat]       = useState(null);
  const [vTarjeta,   setVTarjeta]   = useState(null);
  const [vOpcion,    setVOpcion]    = useState(null);
  const [vSubOpcion, setVSubOpcion] = useState(null);
  const [vNecesidad, setVNecesidad] = useState(null);
  const [vEmoGrupo,  setVEmoGrupo]  = useState(null);
  const [vEmoFina,   setVEmoFina]   = useState(null);
  const [vIntensidad,setVIntensidad]= useState(5);
  const [vOrigenImp, setVOrigenImp] = useState(null);
  // Distorsión
  const [distSel,    setDistSel]    = useState(null);
  // Cirujano
  const [cirPaso,    setCirPaso]    = useState(0);
  const [cirResps,   setCirResps]   = useState([]);
  // Asunto
  const [asunto,    setAsunto]    = useState(null);
  const [asuntoEmo, setAsuntoEmo] = useState("");
  // Nota
  const [nota, setNota] = useState("");

  const lugar = lugarActivo?.nombre||"";
  const TOLERADOS = ["Lo dejé pasar","Lo observé","Esperé","Elegí otra cosa"];

  const SUST_C = [
    {e:"🚬",l:"Cigarro",  cat:"nicotina",tn:"Cigarro"},
    {e:"💨",l:"IQOS",     cat:"nicotina",tn:"IQOS"},
    {e:"🌬️",l:"Vape",   cat:"nicotina",tn:"Vape"},
    {e:"🍺",l:"Alcohol",  cat:"alcohol"},
    {e:"🌿",l:"Mota",     cat:"mota"},
    {e:"📱",l:"Celular",  cat:"conducta"},
    {e:"💭",l:"Fantasía", cat:"conducta"},
    {e:"🍕",l:"Comida",   cat:"conducta"},
  ];
  const IMPULSOS = [
    {e:"🚬",l:"Fumar"},       {e:"📱",l:"Revisar celular"},
    {e:"💬",l:"WhatsApp"},    {e:"💭",l:"Fantasear"},
    {e:"🔄",l:"Rumiar"},      {e:"🍺",l:"Tomar alcohol"},
    {e:"🌿",l:"Mota"},        {e:"🍕",l:"Comer"},
    {e:"❤️",l:"Buscar a alguien"},{e:"🏃",l:"Escapar"},
  ];
  const EMOCIONES_R = ["Ansiedad","Vacío","Incertidumbre","Cansancio","Culpa","Vergüenza","Ilusión","Bienestar","Frustración","Tristeza"];
  const QUE_PASO = [
    {e:"✅",l:"Lo dejé pasar"},{e:"👁️",l:"Lo observé"},
    {e:"⏱️",l:"Esperé"},       {e:"🔄",l:"Elegí otra cosa"},
    {e:"😔",l:"Lo obedecí"},
  ];

  const guardarConsumo = () => {
    updateDay(dd=>{
      const ev={categoria:cSust.cat,tipo_nicotina:cSust.tn||"",tipo_conducta:"Consciente",
        timestamp:new Date().toISOString(),emocion:cEmo,lugar,automatismo:false};
      const newEvs=[...(dd.eventos||[]),ev];
      const nics=newEvs.filter(e=>e.categoria==="nicotina");
      let esp=dd.espacio_ganado||0;
      if(nics.length>=2){const g=Math.floor((new Date(nics.at(-1).timestamp)-new Date(nics.at(-2).timestamp))/60000);if(g>0&&g<300)esp=Math.max(esp,g);}
      return{...dd,eventos:newEvs,espacio_ganado:esp,impulsos_vistos:(dd.impulsos_vistos||0)+1};
    });
    showToast(`${cSust.l} registrado ✓`,cSust.e);
    onClose();
  };

  const guardarImpulso = () => {
    const obedecio=iQPas==="Lo obedecí";
    const tolero=TOLERADOS.includes(iQPas);
    updateDay(dd=>{
      const base = {
        ...dd,
        eventos:[...(dd.eventos||[]),{categoria:"impulso",impulso:iQue?.l,emocion:iEmo,resultado:iQPas,timestamp:new Date().toISOString(),lugar}],
        impulsos_vistos:(dd.impulsos_vistos||0)+1,
        impulsos_no_obedecidos:obedecio?(dd.impulsos_no_obedecidos||0):(dd.impulsos_no_obedecidos||0)+1,
        tolerancia_observacion:(dd.tolerancia_observacion||0)+(tolero?1:0),
      };
      // Si obedeció, registrar también el consumo de la sustancia
      if(obedecio && iQue) {
        const catMap={"Fumar":"nicotina","Tomar alcohol":"alcohol","Mota":"mota","Revisar celular":"conducta","WhatsApp":"conducta","Fantasear":"conducta","Rumiar":"conducta","Comer":"conducta"};
        const tnMap={"Fumar":"Cigarro"};
        const cat=catMap[iQue.l];
        if(cat) {
          base.eventos=[...base.eventos,{
            categoria:cat,tipo_nicotina:tnMap[iQue.l]||"",tipo_conducta:"Impulso cedido",
            timestamp:new Date().toISOString(),lugar,automatismo:false,emocion:iEmo,
          }];
        }
      }
      return base;
    });
    if(tolero){setICelebra(true);return;}
    showToast(obedecio?`${iQue?.l} registrado — contador actualizado`:`${iQue?.l} sostenido ✓`,iQue?.e||"⚡");
    onClose();
  };

  const guardarCelebracion = () => {
    if(iSentPost) updateDay(dd=>({...dd,checkIns:[...(dd.checkIns||[]),{tipo:["Bien","Tranquilo","Satisfecho","Aliviado"].includes(iSentPost)?"agradable":"incomoda",emocion:iSentPost,intensidad:6,timestamp:new Date().toISOString(),genero:`después de observar ${iQue?.l}`}]}));
    showToast(`${iQue?.l} observado ✓`,iQue?.e||"⚡");
    onClose();
  };

  const guardarSentencia = () => {
    const evitada=sentEsHecho===false;
    updateDay(dd=>({...dd,
      eventos:[...(dd.eventos||[]),{categoria:"sentencia",evento:sentEvento,sentencia:sentTexto,esHecho:sentEsHecho,timestamp:new Date().toISOString(),lugar}],
      sentencias_evitadas:(dd.sentencias_evitadas||0)+(evitada?1:0),
    }));
    showToast(evitada?"Sentencia evitada ✓ +1":"Sentencia registrada ✓","⚖️");
    onClose();
  };

  const guardarRvH = () => {
    updateDay(dd=>({...dd,
      eventos:[...(dd.eventos||[]),{categoria:"realidad_historia",hecho:rvhReal,emocion:rvhEmo,historia:rvhHist,evidencia:rvhEvid,timestamp:new Date().toISOString(),lugar}],
    }));
    showToast("Realidad vs Historia ✓","🔍");
    onClose();
  };

  const guardarExpediente = () => {
    updateDay(dd=>({...dd,
      eventos:[...(dd.eventos||[]),{categoria:"expediente",aquien:expAQuien?.l,timestamp:new Date().toISOString(),lugar}],
      sentencias_evitadas:(dd.sentencias_evitadas||0)+1,
    }));
    showToast(`Expediente retirado de ${expAQuien?.l} ✓ +1`,"📁");
    onClose();
  };

  const guardarDolorSano = () => {
    updateDay(dd=>({...dd,
      eventos:[...(dd.eventos||[]),{categoria:"dolor_sano",tema:dolorTema?.l,requiereAccion:dolorAcc,timestamp:new Date().toISOString(),lugar}],
    }));
    showToast(`${dolorTema?.l} · Dolor sano registrado ✓`,"💙");
    onClose();
  };

  const guardarAsunto = () => {
    updateDay(dd=>({...dd,
      asuntos_abiertos_list:[...(dd.asuntos_abiertos_list||[]),{tema:asunto.l,e:asunto.e,emocion:asuntoEmo,timestamp:new Date().toISOString(),lugar}],
      asuntos_abiertos:(dd.asuntos_abiertos||0)+1,
    }));
    showToast(`${asunto.l} registrado ✓`,asunto.e);
    onClose();
  };

  const guardarNota = () => {
    if(!nota.trim())return;
    updateDay(dd=>({...dd,notas:[...(dd.notas||[]),{texto:nota,timestamp:new Date().toISOString(),lugar}]}));
    showToast("Nota guardada ✓","📝");
    onClose();
  };

  const goBack = () => {
    if(iCelebra){onClose();return;}
    if(vista==="vector"){if(vPaso>1){setVPaso(p=>p-1);return;}setVista("menu");return;}
    if(vista==="cirujano"){if(cirPaso>0){setCirPaso(p=>p-1);setCirResps(r=>r.slice(0,-1));return;}setVista("menu");return;}
    if(vista==="menu"){onClose();return;}
    if(vista==="consumo"&&cPaso===2){setCPaso(1);return;}
    if(vista==="impulso"&&iPaso>1&&!iCelebra){setIPaso(p=>p-1);return;}
    if(vista==="sentencia"&&sentTexto){setSentTexto("");setSentEvento("");return;}
    if(vista==="rvh"&&rvhPaso>1){setRvhPaso(p=>p-1);return;}
    setVista("menu");
  };

  const TITULO={menu:"Registrar",consumo:"Consumo",impulso:"Impulso",amenaza:"Amenaza",
    asunto:"Asunto abierto",nota:"Nota",sentencia:"Sentencia",rvh:"Realidad vs Historia",
    expediente:"Retirar Expediente",dolor:"Dolor Sano",vector:"¿Dónde ocurre esto?",
    distorsion:"Detector de Distorsión",cirujano:"Modo Cirujano"};

  const guardarVector = () => {
    updateDay(dd=>({...dd,
      eventos:[...(dd.eventos||[]),{
        categoria:"vector_mental",
        categoria_mental:vCat,
        tarjeta:vTarjeta?.t||"",
        opcion:vOpcion,
        sub_opcion:vSubOpcion,
        necesidad:vNecesidad?.l||"",
        emo_grupo:vEmoGrupo,
        emocion:vEmoFina?.l||"",
        intensidad:vIntensidad,
        origen_impulso:vOrigenImp||"",
        timestamp:new Date().toISOString(),
        lugar,
      }],
    }));
    const catLabel = VECTOR_CATS[vCat]?.l||vCat;
    showToast(`${catLabel} clasificado ✓`,"🧠");
    onClose();
  };

  return(
    <div className="scr">
      <div className="sh">
        <button className="btn btn-ghost" style={{padding:"8px 14px"}} onClick={goBack}>
          {vista==="menu"?"✕":"← Atrás"}
        </button>
        <div className="pf" style={{flex:1,textAlign:"center",fontSize:18,fontWeight:700}}>
          {TITULO[vista]||"Registrar"}
        </div>
        {lugarActivo&&<div style={{fontSize:14,color:C.textMid,flexShrink:0,paddingRight:8}}>
          {lugarActivo.emoji} {lugarActivo.nombre}
        </div>}
      </div>

      <div className="sb">

        {/* ══ MENÚ ══ */}
        {vista==="menu"&&(
          <div className="fi" style={{display:"flex",flexDirection:"column",gap:10}}>
            {[
              {v:"consumo",   e:"🚬",l:"Consumo",            d:"¿Qué consumiste?",                    bg:"#FDF5EE",col:"#C87030",br:"rgba(200,112,48,.2)"},
              {v:"impulso",   e:"⚡",l:"Impulso",             d:"¿Qué quería hacer tu cerebro?",       bg:"#EEF4FF",col:"#2D4FCC",br:"rgba(45,79,204,.2)"},
              {v:"sentencia", e:"⚖️",l:"Sentencia",          d:"¿Convertiste emoción en veredicto?",  bg:"#FDF0E8",col:"#8B4513",br:"rgba(139,69,19,.2)"},
              {v:"rvh",       e:"🔍",l:"Realidad vs Historia",d:"Hecho → Emoción → Historia → Evidencia",bg:"#EBF5E3",col:"#2D7A1A",br:"rgba(45,122,26,.2)"},
              {v:"vector",    e:"🧠",l:"¿Dónde ocurre esto?",  d:"Clasifica el contenido de tu mente",    bg:"#F0F0FF",col:"#3D1A8C",br:"rgba(61,26,140,.2)"},
              {v:"distorsion",e:"🔍",l:"Detector de distorsión",d:"¿Qué está haciendo tu cerebro?",          bg:"#FFF8E8",col:"#B8920A",br:"rgba(184,146,10,.2)"},
              {v:"cirujano",  e:"🏥",l:"Modo Cirujano",          d:"Diagnóstico directo. Sin rodeos.",         bg:"#F0F7F4",col:"#1A5C4A",br:"rgba(26,92,74,.2)"},
              {v:"expediente",e:"📁",l:"Retirar Expediente",  d:"Recupera tu valor de donde lo entregaste",bg:"#F0EBF7",col:"#3D1A5C",br:"rgba(61,26,92,.2)"},
              {v:"dolor",     e:"💙",l:"Dolor Sano",          d:"Esto duele. Y no necesita resolverse.", bg:"#EBF0F7",col:"#1A3A5C",br:"rgba(26,58,92,.2)"},
              {fn:()=>openScr("sos"),e:"🆘",l:"Intervenir ahora",d:"SOS · Cronómetro · Presente",      bg:"#FDF0F0",col:"#C0392B",br:"rgba(192,57,43,.2)"},
              {v:"asunto",    e:"📋",l:"Asunto abierto",      d:"¿Qué sigue pendiente?",               bg:"#F5F3EF",col:"#5C5C62",br:"#D8D6D2"},
              {v:"nota",      e:"📝",l:"Nota libre",           d:"Escribe lo que necesites",            bg:"#F5F3EF",col:"#5C5C62",br:"#D8D6D2"},
            ].map(item=>(
              <button key={item.l} onClick={()=>item.fn?item.fn():setVista(item.v)}
                style={{width:"100%",padding:"16px 18px",borderRadius:18,border:`1.5px solid ${item.br}`,
                  background:item.bg,cursor:"pointer",textAlign:"left",
                  display:"flex",alignItems:"center",gap:14,boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                <div style={{fontSize:32,flexShrink:0}}>{item.e}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:19,fontWeight:800,color:item.col}}>{item.l}</div>
                  <div style={{fontSize:14,color:C.textMid,marginTop:2}}>{item.d}</div>
                </div>
                <div style={{fontSize:20,color:C.textLight}}>›</div>
              </button>
            ))}
          </div>
        )}

        {/* ══ CONSUMO ══ */}
        {vista==="consumo"&&cPaso===1&&(
          <div className="fi">
            <div style={{fontSize:21,fontWeight:800,marginBottom:16}}>¿Qué consumiste?</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              {SUST_C.map(s=>{const col=COLOR_CAT(s.cat);return(
                <button key={s.l} onClick={()=>{setCSust(s);setCPaso(2);}}
                  style={{padding:"16px 8px",borderRadius:16,background:col.bg,border:`1.5px solid ${col.border}`,
                    cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                  <span style={{fontSize:30}}>{s.e}</span>
                  <span style={{fontSize:15,fontWeight:800,color:col.text,textAlign:"center"}}>{s.l}</span>
                </button>
              );})}
            </div>
          </div>
        )}
        {vista==="consumo"&&cPaso===2&&cSust&&(
          <div className="fi">
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
              <span style={{fontSize:36}}>{cSust.e}</span>
              <div><div style={{fontSize:21,fontWeight:800}}>{cSust.l}</div>
              <div style={{fontSize:16,color:C.textMid}}>¿Qué predominaba?</div></div>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:9,marginBottom:20}}>
              {EMOCIONES_R.map(em=>(
                <button key={em} onClick={()=>setCEmo(cEmo===em?"":em)}
                  style={{padding:"10px 16px",borderRadius:50,fontSize:16,fontWeight:700,cursor:"pointer",
                    background:cEmo===em?"#18181A":"#F5F3EF",color:cEmo===em?"#fff":"#18181A",
                    border:`1.5px solid ${cEmo===em?"#18181A":"#E8E6E2"}`}}>
                  {em}
                </button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={guardarConsumo}>Guardar ✓</button>
          </div>
        )}

        {/* ══ IMPULSO ══ */}
        {vista==="impulso"&&iPaso===1&&!iCelebra&&(
          <div className="fi">
            <div style={{fontSize:21,fontWeight:800,marginBottom:16}}>¿Qué quería hacer tu cerebro?</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {IMPULSOS.map(imp=>(
                <button key={imp.l} onClick={()=>{
                  setIQue(imp);
                  // Fantasear y Rumiar abren el árbol de clasificación mental
                  if(imp.l==="Fantasear"||imp.l==="Rumiar"){
                    setVOrigenImp(imp.l);
                    setVPaso(1);
                    setVista("vector");
                  } else {
                    setIPaso(2);
                  }
                }}
                  style={{padding:"14px 12px",borderRadius:16,background:"#fff",border:"1.5px solid #E8E6E2",
                    cursor:"pointer",display:"flex",alignItems:"center",gap:10,boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                  <span style={{fontSize:26}}>{imp.e}</span>
                  <span style={{fontSize:17,fontWeight:700,color:"#18181A"}}>{imp.l}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {vista==="impulso"&&iPaso===2&&!iCelebra&&(
          <div className="fi">
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <span style={{fontSize:30}}>{iQue?.e}</span>
              <div style={{fontSize:20,fontWeight:800}}>{iQue?.l}</div>
            </div>
            <div style={{fontSize:17,fontWeight:700,color:"#5C5C62",marginBottom:12}}>¿Qué predominaba?</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:9,marginBottom:18}}>
              {EMOCIONES_R.map(em=>(
                <button key={em} onClick={()=>setIEmo(iEmo===em?"":em)}
                  style={{padding:"10px 16px",borderRadius:50,fontSize:16,fontWeight:700,cursor:"pointer",
                    background:iEmo===em?"#18181A":"#F5F3EF",color:iEmo===em?"#fff":"#18181A",
                    border:`1.5px solid ${iEmo===em?"#18181A":"#E8E6E2"}`}}>
                  {em}
                </button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={()=>setIPaso(3)}>Siguiente →</button>
          </div>
        )}
        {vista==="impulso"&&iPaso===3&&!iCelebra&&(
          <div className="fi">
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <span style={{fontSize:30}}>{iQue?.e}</span>
              <div>
                <div style={{fontSize:18,fontWeight:800}}>{iQue?.l} · {iEmo||"sin emoción"}</div>
                <div style={{fontSize:16,color:C.textMid}}>¿Qué pasó?</div>
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:18}}>
              {QUE_PASO.map(p=>(
                <button key={p.l} onClick={()=>setIQPas(iQPas===p.l?"":p.l)}
                  style={{padding:"15px 18px",borderRadius:16,
                    background:iQPas===p.l?"#18181A":"#fff",
                    border:`1.5px solid ${iQPas===p.l?"#18181A":"#E8E6E2"}`,
                    display:"flex",alignItems:"center",gap:12,cursor:"pointer",boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                  <span style={{fontSize:24}}>{p.e}</span>
                  <span style={{fontSize:18,fontWeight:700,color:iQPas===p.l?"#fff":"#18181A"}}>{p.l}</span>
                </button>
              ))}
            </div>
            {iQPas&&<button className="btn btn-primary" onClick={guardarImpulso}>Guardar ✓</button>}
          </div>
        )}
        {vista==="impulso"&&iCelebra&&(
          <div className="fi" style={{textAlign:"center",paddingTop:8}}>
            <div style={{fontSize:56,marginBottom:12}}>✅</div>
            <div className="pf" style={{fontSize:24,fontWeight:700,color:"#18181A",marginBottom:8,lineHeight:1.3}}>Lo sostuviste.</div>
            <div style={{background:"#EBF5E3",borderRadius:14,padding:"14px 16px",marginBottom:14,textAlign:"left"}}>
              <div style={{fontSize:17,color:"#2D7A1A",lineHeight:1.8}}>
                <strong>{iQue?.l}</strong> quería que lo obedecieras.<br/>
                No lo hiciste. Eso es una decisión, no un cronómetro.
              </div>
            </div>
            <div style={{fontSize:17,fontWeight:700,color:"#5C5C62",marginBottom:12}}>¿Cómo te sientes?</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",marginBottom:16}}>
              {["Bien","Tranquilo","Aliviado","Satisfecho","Igual","Raro","Tenso"].map(s=>(
                <button key={s} onClick={()=>setISentPost(iSentPost===s?"":s)}
                  style={{padding:"9px 16px",borderRadius:50,fontSize:16,fontWeight:700,cursor:"pointer",
                    background:iSentPost===s?"#18181A":"#F5F3EF",
                    color:iSentPost===s?"#fff":"#18181A",
                    border:`1px solid ${iSentPost===s?"#18181A":"#E8E6E2"}`}}>
                  {s}
                </button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={guardarCelebracion}>Cerrar ✓</button>
          </div>
        )}

        {/* ══ SENTENCIA ══ */}
        {vista==="sentencia"&&(
          <div className="fi">
            <div style={{background:"#FDF0E8",borderRadius:14,padding:"14px 16px",marginBottom:16}}>
              <div style={{fontSize:17,fontWeight:700,color:"#8B4513",marginBottom:4}}>¿Convertiste una emoción en veredicto?</div>
              <div style={{fontSize:15,color:"#8B4513",lineHeight:1.85,opacity:.85}}>
                Ejemplo: Paciente difícil → "Soy mal cirujano."<br/>
                Amigo frío → "No importo."
              </div>
            </div>
            <div style={{fontSize:16,fontWeight:700,color:"#5C5C62",marginBottom:10}}>¿Qué ocurrió?</div>
            <input type="text" value={sentEvento} onChange={e=>setSentEvento(e.target.value)}
              placeholder="Ej: paciente se molestó, no respondió..." style={{marginBottom:14}}/>
            <div style={{fontSize:16,fontWeight:700,color:"#5C5C62",marginBottom:10}}>¿Cuál fue la sentencia?</div>
            <input type="text" value={sentTexto} onChange={e=>setSentTexto(e.target.value)}
              placeholder="Ej: Soy malo en lo que hago / No valgo..." style={{marginBottom:16}}/>
            {sentTexto&&(
              <>
                <div style={{fontSize:16,fontWeight:700,color:"#5C5C62",marginBottom:12}}>¿Es un hecho o un veredicto?</div>
                <div style={{display:"flex",gap:10,marginBottom:18}}>
                  <button onClick={()=>setSentEsHecho(true)}
                    style={{flex:1,padding:"16px",borderRadius:14,cursor:"pointer",
                      background:sentEsHecho===true?"#C0392B":"#fff",
                      border:`2px solid ${sentEsHecho===true?"#C0392B":"#E8E6E2"}`,
                      fontFamily:"inherit",fontWeight:800,fontSize:17,
                      color:sentEsHecho===true?"#fff":"#18181A"}}>
                    Hecho real
                  </button>
                  <button onClick={()=>setSentEsHecho(false)}
                    style={{flex:1,padding:"16px",borderRadius:14,cursor:"pointer",
                      background:sentEsHecho===false?"#2D7A1A":"#fff",
                      border:`2px solid ${sentEsHecho===false?"#2D7A1A":"#E8E6E2"}`,
                      fontFamily:"inherit",fontWeight:800,fontSize:17,
                      color:sentEsHecho===false?"#fff":"#18181A"}}>
                    Veredicto ⚡
                  </button>
                </div>
                {sentEsHecho===false&&(
                  <div style={{background:"#EBF5E3",borderRadius:14,padding:"12px 16px",marginBottom:14}}>
                    <div className="pf" style={{fontSize:17,color:"#2D7A1A",fontStyle:"italic",lineHeight:1.8}}>
                      "La opinión de este evento es información. No es sentencia sobre quién eres."
                    </div>
                  </div>
                )}
                {sentEsHecho!==null&&<button className="btn btn-primary" onClick={guardarSentencia}>
                  {sentEsHecho===false?"Evité la sentencia ✓ +1":"Registrar"}
                </button>}
              </>
            )}
          </div>
        )}

        {/* ══ REALIDAD vs HISTORIA — 4 pasos ══ */}
        {vista==="rvh"&&(
          <div className="fi">
            <div style={{background:"#EBF5E3",borderRadius:14,padding:"12px 16px",marginBottom:14}}>
              <div style={{fontSize:15,color:"#2D7A1A",lineHeight:1.85}}>
                Evento → Emoción → Historia que armó tu mente → Evidencia real.
              </div>
            </div>
            {/* Barra de progreso */}
            <div style={{display:"flex",gap:6,marginBottom:16}}>
              {["Hecho","Emoción","Historia","Evidencia"].map((l,i)=>(
                <div key={l} style={{flex:1,textAlign:"center"}}>
                  <div style={{height:4,borderRadius:2,marginBottom:4,
                    background:rvhPaso>i?"#2D7A1A":"#E8E6E2"}}/>
                  <div style={{fontSize:12,color:rvhPaso>i?"#2D7A1A":C.textLight,fontWeight:700}}>{l}</div>
                </div>
              ))}
            </div>
            {rvhPaso===1&&(
              <>
                <div style={{fontSize:18,fontWeight:800,marginBottom:10}}>¿Qué pasó objetivamente?</div>
                <div style={{fontSize:15,color:C.textMid,marginBottom:10,lineHeight:1.8}}>
                  Solo hechos. No interpretaciones.<br/>
                  Ej: "No respondió." "Vi su coche." "Se molestó."
                </div>
                <textarea value={rvhReal} onChange={e=>setRvhReal(e.target.value)} placeholder="El hecho observable..." style={{marginBottom:14}}/>
                {rvhReal.trim()&&<button className="btn btn-primary" onClick={()=>setRvhPaso(2)}>Siguiente →</button>}
              </>
            )}
            {rvhPaso===2&&(
              <>
                <div style={{fontSize:18,fontWeight:800,marginBottom:10}}>¿Qué sentiste?</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:18}}>
                  {["Ansiedad","Tristeza","Enojo","Celos","Miedo","Soledad","Vergüenza","Incertidumbre","Decepción","Deseo"].map(em=>(
                    <button key={em} onClick={()=>setRvhEmo(rvhEmo===em?"":em)}
                      style={{padding:"9px 14px",borderRadius:50,fontSize:15,fontWeight:700,cursor:"pointer",
                        background:rvhEmo===em?"#18181A":"#F5F3EF",color:rvhEmo===em?"#fff":"#18181A",
                        border:`1px solid ${rvhEmo===em?"#18181A":"#E8E6E2"}`}}>
                      {em}
                    </button>
                  ))}
                </div>
                {rvhEmo&&<button className="btn btn-primary" onClick={()=>setRvhPaso(3)}>Siguiente →</button>}
              </>
            )}
            {rvhPaso===3&&(
              <>
                <div style={{fontSize:18,fontWeight:800,marginBottom:6}}>¿Qué historia armó tu mente?</div>
                <div style={{fontSize:15,color:C.textMid,marginBottom:10,lineHeight:1.8}}>
                  Ej: "La dominante es feliz." "Ya se me pasó el tren." "Mi paciente me va a demandar."
                </div>
                <textarea value={rvhHist} onChange={e=>setRvhHist(e.target.value)} placeholder="La historia que contó mi cabeza..." style={{marginBottom:14}}/>
                {rvhHist.trim()&&<button className="btn btn-primary" onClick={()=>setRvhPaso(4)}>Siguiente →</button>}
              </>
            )}
            {rvhPaso===4&&(
              <>
                <div style={{fontSize:18,fontWeight:800,marginBottom:6}}>¿Qué evidencia real tienes?</div>
                <div style={{fontSize:15,color:C.textMid,marginBottom:10,lineHeight:1.8}}>
                  Si no tienes evidencia real, esa historia es una predicción, no un hecho.
                </div>
                <textarea value={rvhEvid} onChange={e=>setRvhEvid(e.target.value)} placeholder="Evidencia real o escribir: ninguna..." style={{marginBottom:12}}/>
                <div style={{background:"#18181A",borderRadius:14,padding:"14px",marginBottom:14,textAlign:"center"}}>
                  <div className="pf" style={{fontSize:17,color:"rgba(255,255,255,.8)",fontStyle:"italic",lineHeight:1.8}}>
                    "Esto puede doler sin ser una emergencia."
                  </div>
                </div>
                <button className="btn btn-primary" onClick={guardarRvH}>Guardar ✓</button>
              </>
            )}
          </div>
        )}

        {/* ══ RETIRAR EXPEDIENTE ══ */}
        {vista==="expediente"&&(
          <div className="fi">
            <div style={{background:"#F0EBF7",borderRadius:14,padding:"14px 16px",marginBottom:14}}>
              <div style={{fontSize:17,fontWeight:700,color:"#3D1A5C",marginBottom:4}}>Retirar Expediente</div>
              <div style={{fontSize:15,color:"#3D1A5C",lineHeight:1.85,opacity:.85}}>
                ¿A quién le entregaste hoy el poder de definir tu valor?
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
              {[{e:"💔",l:"Ex"},{e:"👩",l:"La dominante"},{e:"👨‍⚕️",l:"Paciente"},
                {e:"🤝",l:"Amigo"},{e:"👨‍👩‍👧",l:"Familia"},{e:"💰",l:"Dinero"},
                {e:"⏳",l:"Edad"},{e:"🪞",l:"Imagen"},{e:"💼",l:"Trabajo"},{e:"🎯",l:"Otro"}
              ].map(p=>(
                <button key={p.l} onClick={()=>setExpAQuien(expAQuien?.l===p.l?null:p)}
                  style={{padding:"14px 12px",borderRadius:16,
                    background:expAQuien?.l===p.l?"#F0EBF7":"#fff",
                    border:`1.5px solid ${expAQuien?.l===p.l?"#3D1A5C":"#E8E6E2"}`,
                    display:"flex",alignItems:"center",gap:10,cursor:"pointer",
                    boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                  <span style={{fontSize:24}}>{p.e}</span>
                  <span style={{fontSize:16,fontWeight:700,color:expAQuien?.l===p.l?"#3D1A5C":"#18181A"}}>{p.l}</span>
                </button>
              ))}
            </div>
            {expAQuien&&(
              <>
                <div style={{background:"#18181A",borderRadius:14,padding:"14px 18px",marginBottom:14,textAlign:"center"}}>
                  <div className="pf" style={{fontSize:18,color:"rgba(255,255,255,.85)",fontStyle:"italic",lineHeight:1.8}}>
                    "La opinión de {expAQuien.l} es información. No es sentencia."
                  </div>
                </div>
                <button className="btn btn-primary" onClick={guardarExpediente}>
                  Recuperar expediente ✓ +1
                </button>
              </>
            )}
          </div>
        )}

        {/* ══ DOLOR SANO ══ */}
        {vista==="dolor"&&(
          <div className="fi">
            <div style={{background:"#EBF0F7",borderRadius:14,padding:"14px 16px",marginBottom:14}}>
              <div style={{fontSize:17,fontWeight:700,color:"#1A3A5C",marginBottom:4}}>Dolor Sano</div>
              <div style={{fontSize:15,color:"#1A3A5C",lineHeight:1.85,opacity:.85}}>
                No todo es ansiedad. A veces es extrañar, perder, despedirse.<br/>
                Este dolor no tiene que resolverse — solo reconocerse.
              </div>
            </div>
            <div style={{fontSize:16,fontWeight:700,color:"#5C5C62",marginBottom:12}}>¿Qué duele?</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:14}}>
              {[{e:"🐕",l:"Mika"},{e:"💔",l:"La expareja"},{e:"👩‍👦",l:"Mi mamá"},
                {e:"👨",l:"Mi papá"},{e:"🚼",l:"No tener hijos"},{e:"⏳",l:"El tiempo"},
                {e:"🤝",l:"Una amistad"},{e:"🏠",l:"Un lugar"},{e:"🎯",l:"Un sueño"},{e:"💙",l:"Otro"}
              ].map(t=>(
                <button key={t.l} onClick={()=>setDolorTema(dolorTema?.l===t.l?null:t)}
                  style={{padding:"14px 10px",borderRadius:14,
                    background:dolorTema?.l===t.l?"#EBF0F7":"#fff",
                    border:`1.5px solid ${dolorTema?.l===t.l?"#1A3A5C":"#E8E6E2"}`,
                    display:"flex",alignItems:"center",gap:10,cursor:"pointer",
                    boxShadow:"0 1px 4px rgba(0,0,0,.05)"}}>
                  <span style={{fontSize:24}}>{t.e}</span>
                  <span style={{fontSize:16,fontWeight:700,color:dolorTema?.l===t.l?"#1A3A5C":"#18181A"}}>{t.l}</span>
                </button>
              ))}
            </div>
            {dolorTema&&(
              <>
                <div style={{fontSize:16,fontWeight:700,color:"#5C5C62",marginBottom:12}}>¿Necesita acción ahora?</div>
                <div style={{display:"flex",gap:10,marginBottom:14}}>
                  {[{v:true,l:"Sí, una acción pequeña"},{v:false,l:"No. Solo duele."}].map(o=>(
                    <button key={String(o.v)} onClick={()=>setDolorAcc(o.v)}
                      style={{flex:1,padding:"15px",borderRadius:14,cursor:"pointer",
                        background:dolorAcc===o.v?"#1A3A5C":"#fff",
                        border:`2px solid ${dolorAcc===o.v?"#1A3A5C":"#E8E6E2"}`,
                        fontFamily:"inherit",fontSize:16,fontWeight:700,
                        color:dolorAcc===o.v?"#fff":"#18181A"}}>
                      {o.l}
                    </button>
                  ))}
                </div>
                {dolorAcc!==null&&(
                  <>
                    <div style={{background:"#18181A",borderRadius:14,padding:"14px",marginBottom:14,textAlign:"center"}}>
                      <div className="pf" style={{fontSize:17,color:"rgba(255,255,255,.8)",fontStyle:"italic",lineHeight:1.8}}>
                        {dolorAcc?"Una acción pequeña. Solo una.":"Esto duele. Y está bien."}
                      </div>
                    </div>
                    <button className="btn btn-primary" onClick={guardarDolorSano}>Registrar ✓</button>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* ══ VECTOR — árbol de clasificación mental ══ */}
        {vista==="vector"&&(
          <div className="fi">
            {/* Paso 1: categoría */}
            {vPaso===1&&(
              <>
                <div style={{background:"#F0F0FF",borderRadius:16,padding:"16px 18px",marginBottom:16}}>
                  <div style={{fontSize:17,fontWeight:800,color:"#3D1A8C",marginBottom:4}}>
                    {vOrigenImp?"Detectaste: "+vOrigenImp:"¿Dónde ocurre este pensamiento?"}
                  </div>
                  <div style={{fontSize:14,color:"#3D1A8C",opacity:.8,lineHeight:1.85}}>
                    Clasifica el contenido mental. Cada categoría tiene una intervención distinta.
                  </div>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  {Object.values(VECTOR_CATS).map(cat=>(
                    <button key={cat.key}
                      onClick={()=>{
                        setVCat(cat.key);
                        setVTarjeta(getVectorTarjeta(cat.key));
                        setVPaso(2);
                      }}
                      style={{padding:"16px 18px",borderRadius:18,background:"#fff",
                        border:"1.5px solid #E8E6E2",cursor:"pointer",textAlign:"left",
                        display:"flex",alignItems:"flex-start",gap:14,
                        boxShadow:"0 1px 6px rgba(0,0,0,.07)"}}>
                      <span style={{fontSize:30,flexShrink:0,marginTop:2}}>{cat.e}</span>
                      <div>
                        <div style={{fontSize:17,fontWeight:800,color:"#3D1A8C"}}>{cat.l}</div>
                        <div style={{fontSize:13,color:C.textMid,marginTop:3,lineHeight:1.7}}>{cat.ejemplos}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Paso 2: tarjeta del cerebro */}
            {vPaso===2&&vCat&&vTarjeta&&(()=>{
              const cat=VECTOR_CATS[vCat];
              return(
                <>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
                    <span style={{fontSize:28}}>{cat.e}</span>
                    <div style={{fontSize:17,fontWeight:800,color:"#3D1A8C"}}>{cat.l}</div>
                  </div>
                  <div style={{background:"#18181A",borderRadius:16,padding:"18px",marginBottom:16}}>
                    <div style={{fontSize:13,fontWeight:800,color:"rgba(255,255,255,.4)",
                      letterSpacing:".07em",textTransform:"uppercase",marginBottom:8}}>
                      {vTarjeta.t}
                    </div>
                    <div style={{fontSize:17,color:"rgba(255,255,255,.85)",lineHeight:1.85}}>
                      {vTarjeta.c}
                    </div>
                  </div>

                  {/* Pregunta específica por categoría */}
                  {cat.pregunta&&(
                    <>
                      <div style={{fontSize:16,fontWeight:800,color:"#18181A",marginBottom:12}}>
                        {cat.pregunta}
                      </div>
                      <div style={{display:"flex",flexDirection:"column",gap:9,marginBottom:18}}>
                        {cat.opciones.map(op=>(
                          <button key={op} onClick={()=>{setVOpcion(op);setVPaso(3);}}
                            style={{padding:"16px 18px",borderRadius:16,background:"#fff",
                              border:"1.5px solid #E8E6E2",cursor:"pointer",textAlign:"left",
                              fontSize:16,fontWeight:700,color:"#18181A",
                              boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                            {op}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Categorías sin pregunta (futuro imaginario) */}
                  {!cat.pregunta&&(
                    <button className="btn btn-primary" style={{background:"#3D1A8C"}}
                      onClick={()=>setVPaso(4)}>
                      {cat.accion_label||"Continuar"} →
                    </button>
                  )}
                </>
              );
            })()}

            {/* Paso 3: cierre según opción + tarjeta no-resoluble */}
            {vPaso===3&&vCat&&vOpcion&&(()=>{
              const cat=VECTOR_CATS[vCat];
              let cierre="";
              let showTimer=false;
              let noResTarjeta=null;

              if(vCat==="futuro_real"){
                if(vOpcion==="Sí puedo hacer algo") cierre=cat.cierre_si;
                else { cierre=cat.cierre_no; showTimer=true; }
              } else if(vCat==="pasado"){
                if(vOpcion==="Entender") cierre=cat.cierre_entender;
                else cierre=cat.cierre_cambiar;
              } else if(vCat==="presente"){
                if(vOpcion==="Sí") cierre=cat.cierre_si;
                else if(vOpcion==="No"){noResTarjeta=getVectorNoResTarjeta();showTimer=true;}
                else cierre=cat.cierre_nose;
              }

              return(
                <>
                  {(cierre||noResTarjeta)&&(
                    <div style={{marginBottom:16}}>
                      {noResTarjeta&&(
                        <div style={{background:"#18181A",borderRadius:16,padding:"18px",marginBottom:12}}>
                          <div style={{fontSize:13,fontWeight:800,color:"rgba(255,255,255,.4)",
                            letterSpacing:".07em",textTransform:"uppercase",marginBottom:8}}>
                            {noResTarjeta.t}
                          </div>
                          <div style={{fontSize:17,color:"rgba(255,255,255,.85)",lineHeight:1.85}}>
                            {noResTarjeta.c}
                          </div>
                        </div>
                      )}
                      {cierre&&(
                        <div style={{background:"#EBF5E3",borderRadius:14,padding:"14px 16px"}}>
                          <div style={{fontSize:16,color:"#2D7A1A",lineHeight:1.85}}>{cierre}</div>
                        </div>
                      )}
                    </div>
                  )}
                  {showTimer&&(
                    <button className="btn btn-sec" style={{marginBottom:12}}
                      onClick={()=>openScr("sos")}>
                      ⏱️ Cronómetro 3 minutos
                    </button>
                  )}
                  <button className="btn btn-primary" style={{background:"#3D1A8C",marginBottom:12}}
                    onClick={()=>setVPaso(4)}>
                    Continuar →
                  </button>
                </>
              );
            })()}

            {/* Paso 4: ¿Qué necesitaba la fantasía? */}
            {vPaso===4&&(
              <>
                <div style={{fontSize:16,fontWeight:800,color:"#18181A",marginBottom:6}}>
                  ¿Qué estaba intentando obtener?
                </div>
                <div style={{fontSize:14,color:C.textMid,marginBottom:12,lineHeight:1.8}}>
                  La fantasía no es el problema — es el intento del cerebro de producir algo que siente que le falta.
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
                  {NECESIDAD_OPCIONES.map(n=>(
                    <button key={n.l} onClick={()=>setVNecesidad(vNecesidad?.l===n.l?null:n)}
                      style={{padding:"13px 10px",borderRadius:14,
                        background:vNecesidad?.l===n.l?"#F0F0FF":"#fff",
                        border:`1.5px solid ${vNecesidad?.l===n.l?"#3D1A8C":"#E8E6E2"}`,
                        display:"flex",alignItems:"center",gap:8,cursor:"pointer",
                        boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                      <span style={{fontSize:22}}>{n.e}</span>
                      <span style={{fontSize:15,fontWeight:700,color:vNecesidad?.l===n.l?"#3D1A8C":"#18181A"}}>{n.l}</span>
                    </button>
                  ))}
                </div>
                <button className="btn btn-primary" style={{background:"#3D1A8C"}}
                  onClick={()=>setVPaso(5)}>
                  Siguiente →
                </button>
              </>
            )}

            {/* Paso 5: emoción — grupo + fina + intensidad */}
            {vPaso===5&&(
              <>
                <div style={{fontSize:16,fontWeight:800,color:"#18181A",marginBottom:12}}>
                  ¿Qué emoción apareció?
                </div>
                {!vEmoGrupo&&(
                  <div style={{display:"flex",flexDirection:"column",gap:9,marginBottom:16}}>
                    {[
                      {g:"amenaza",    l:"Amenaza / Miedo",   e:"⚠️"},
                      {g:"perdida",    l:"Pérdida / Tristeza", e:"💔"},
                      {g:"injusticia", l:"Injusticia / Enojo", e:"⚖️"},
                      {g:"vacio",      l:"Vacío / Soledad",    e:"🌊"},
                      {g:"autoimagen", l:"Autoimagen",         e:"🪞"},
                    ].map(gr=>(
                      <button key={gr.g} onClick={()=>setVEmoGrupo(gr.g)}
                        style={{padding:"15px 18px",borderRadius:16,background:"#fff",
                          border:"1.5px solid #E8E6E2",cursor:"pointer",
                          display:"flex",alignItems:"center",gap:12,
                          boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                        <span style={{fontSize:26}}>{gr.e}</span>
                        <span style={{fontSize:16,fontWeight:700,color:"#18181A"}}>{gr.l}</span>
                      </button>
                    ))}
                  </div>
                )}
                {vEmoGrupo&&!vEmoFina&&(
                  <>
                    <div style={{display:"flex",flexWrap:"wrap",gap:9,marginBottom:16}}>
                      {(EMOCIONES_FINAS[vEmoGrupo]||[]).map(em=>(
                        <button key={em.l} onClick={()=>setVEmoFina(em)}
                          style={{padding:"11px 16px",borderRadius:50,
                            background:"#F5F3EF",border:"1px solid #E8E6E2",
                            display:"flex",alignItems:"center",gap:7,cursor:"pointer",
                            fontSize:15,fontWeight:700,color:"#18181A"}}>
                          <span style={{fontSize:22}}>{em.e}</span> {em.l}
                        </button>
                      ))}
                    </div>
                    <button onClick={()=>setVEmoGrupo(null)}
                      style={{background:"none",border:"none",cursor:"pointer",
                        fontSize:14,color:C.textMid,fontWeight:700}}>
                      ← Cambiar grupo
                    </button>
                  </>
                )}
                {vEmoGrupo&&vEmoFina&&(
                  <>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
                      <span style={{fontSize:26}}>{vEmoFina.e}</span>
                      <div style={{fontSize:17,fontWeight:800,color:"#18181A"}}>{vEmoFina.l}</div>
                    </div>
                    <div style={{fontSize:14,fontWeight:700,color:"#5C5C62",marginBottom:8}}>
                      Intensidad: {vIntensidad}/10
                    </div>
                    <input type="range" min={1} max={10} value={vIntensidad}
                      onChange={e=>setVIntensidad(Number(e.target.value))}
                      style={{width:"100%",marginBottom:18,accentColor:"#3D1A8C"}}/>
                    <button className="btn btn-primary" style={{background:"#3D1A8C"}}
                      onClick={guardarVector}>
                      Guardar clasificación ✓
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* ══ DETECTOR DE DISTORSIÓN ══ */}
        {vista==="distorsion"&&(
          <div className="fi">
            <div style={{background:"#FFF8E8",borderRadius:14,padding:"14px 16px",marginBottom:16}}>
              <div style={{fontSize:17,fontWeight:800,color:"#B8920A",marginBottom:4}}>¿Qué está haciendo tu cerebro?</div>
              <div style={{fontSize:14,color:"#B8920A",lineHeight:1.85,opacity:.85}}>
                No registres el contenido. Registra el mecanismo.
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:9,marginBottom:16}}>
              {DISTORSIONES.map(d=>(
                <button key={d.l} onClick={()=>setDistSel(distSel?.l===d.l?null:d)}
                  style={{padding:"14px 16px",borderRadius:16,
                    background:distSel?.l===d.l?"#FFF8E8":"#fff",
                    border:`1.5px solid ${distSel?.l===d.l?"#B8920A":"#E8E6E2"}`,
                    display:"flex",alignItems:"center",gap:12,cursor:"pointer",
                    boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                  <span style={{fontSize:26,flexShrink:0}}>{d.e}</span>
                  <div>
                    <div style={{fontSize:16,fontWeight:800,color:distSel?.l===d.l?"#B8920A":"#18181A"}}>{d.l}</div>
                    <div style={{fontSize:13,color:C.textMid,marginTop:2}}>{d.d}</div>
                  </div>
                </button>
              ))}
            </div>
            {distSel&&(
              <>
                <div style={{background:"#18181A",borderRadius:14,padding:"16px",marginBottom:14,textAlign:"center"}}>
                  <div className="pf" style={{fontSize:17,color:"rgba(255,255,255,.8)",fontStyle:"italic",lineHeight:1.85}}>
                    "{PREGUNTAS_INCOMODAS[new Date().getHours()%PREGUNTAS_INCOMODAS.length]}"
                  </div>
                </div>
                <button className="btn btn-primary" style={{background:"#B8920A"}}
                  onClick={()=>{
                    updateDay(dd=>({...dd,eventos:[...(dd.eventos||[]),{
                      categoria:"distorsion",distorsion:distSel.l,timestamp:new Date().toISOString(),lugar
                    }]}));
                    showToast(`${distSel.l} detectada ✓`,"🔍");
                    onClose();
                  }}>
                  Registrar ✓
                </button>
              </>
            )}
          </div>
        )}

        {/* ══ MODO CIRUJANO ══ */}
        {vista==="cirujano"&&(
          <div className="fi">
            {cirPaso===0&&(
              <>
                <div style={{background:"#F0F7F4",borderRadius:16,padding:"16px 18px",marginBottom:16}}>
                  <div style={{fontSize:17,fontWeight:800,color:"#1A5C4A",marginBottom:4}}>Modo Cirujano</div>
                  <div style={{fontSize:14,color:"#1A5C4A",lineHeight:1.85,opacity:.85}}>
                    Sin psicología. Sin justificaciones. Solo diagnóstico directo.
                  </div>
                </div>
                <button className="btn btn-primary" style={{background:"#1A5C4A"}} onClick={()=>setCirPaso(1)}>
                  Empezar diagnóstico →
                </button>
              </>
            )}
            {cirPaso>0&&cirPaso<=MODO_CIRUJANO_PREGS.length&&(
              <div>
                <div style={{display:"flex",gap:6,marginBottom:14}}>
                  {MODO_CIRUJANO_PREGS.map((_,i)=>(
                    <div key={i} style={{flex:1,height:4,borderRadius:2,
                      background:cirPaso>i?"#1A5C4A":"#E8E6E2"}}/>
                  ))}
                </div>
                <div style={{fontSize:20,fontWeight:800,color:"#1A5C4A",marginBottom:16,lineHeight:1.4}}>
                  {MODO_CIRUJANO_PREGS[cirPaso-1]}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:9,marginBottom:16}}>
                  {cirPaso===3?
                    ["Sí","No","No lo sé"].map(op=>(
                      <button key={op} onClick={()=>{ setCirResps(r=>[...r,op]); setCirPaso(p=>p+1); }}
                        style={{padding:"16px",borderRadius:14,background:"#fff",border:"1.5px solid #E8E6E2",
                          cursor:"pointer",fontSize:17,fontWeight:800,color:"#18181A",fontFamily:"inherit",
                          boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                        {op}
                      </button>
                    ))
                  :
                    ["Sí","No"].map(op=>(
                      <button key={op} onClick={()=>{ setCirResps(r=>[...r,op]); setCirPaso(p=>p+1); }}
                        style={{padding:"16px",borderRadius:14,background:"#fff",border:"1.5px solid #E8E6E2",
                          cursor:"pointer",fontSize:17,fontWeight:800,color:"#18181A",fontFamily:"inherit",
                          boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                        {op}
                      </button>
                    ))
                  }
                </div>
              </div>
            )}
            {cirPaso>MODO_CIRUJANO_PREGS.length&&(()=>{
              const [, , resSolv, ] = cirResps;
              const puedeResolver = resSolv==="Sí";
              return(
                <div>
                  <div style={{background:"#F0F7F4",borderRadius:16,padding:"16px",marginBottom:14}}>
                    <div style={{fontSize:13,fontWeight:800,color:"#1A5C4A",letterSpacing:".07em",marginBottom:8}}>DIAGNÓSTICO</div>
                    {MODO_CIRUJANO_PREGS.map((p,i)=>(
                      <div key={i} style={{display:"flex",gap:10,marginBottom:8}}>
                        <div style={{fontSize:13,color:C.textMid,flex:1}}>{p}</div>
                        <div style={{fontSize:14,fontWeight:800,color:"#1A5C4A"}}>{cirResps[i]||"—"}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{background:"#18181A",borderRadius:14,padding:"16px",marginBottom:14}}>
                    <div className="pf" style={{fontSize:17,color:"rgba(255,255,255,.85)",fontStyle:"italic",lineHeight:1.85}}>
                      {puedeResolver
                        ?"Sal de la mente. Entra a la acción. Un paso. Solo uno."
                        :"No se puede resolver. Solo tolerar. El cronómetro puede ayudarte."}
                    </div>
                  </div>
                  <button className="btn btn-primary" style={{background:"#1A5C4A",marginBottom:10}}
                    onClick={()=>{
                      updateDay(dd=>({...dd,eventos:[...(dd.eventos||[]),{
                        categoria:"cirujano",respuestas:cirResps,resoluble:puedeResolver,
                        timestamp:new Date().toISOString(),lugar
                      }]}));
                      showToast("Diagnóstico completado ✓","🏥");
                      onClose();
                    }}>
                    Guardar diagnóstico ✓
                  </button>
                  {!puedeResolver&&(
                    <button className="btn btn-sec" onClick={()=>openScr("sos")}>
                      ⏱️ Abrir cronómetro
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ══ AMENAZA ══ */}
        {vista==="amenaza"&&(
          <div className="fi">
            <div style={{background:"#FDF0F0",borderRadius:14,padding:"12px 16px",marginBottom:14}}>
              <div style={{fontSize:17,fontWeight:700,color:"#C0392B",marginBottom:3}}>¿Qué amenaza apareció?</div>
              <div style={{fontSize:15,color:"#C0392B",opacity:.8,lineHeight:1.8}}>Tu cerebro no evita problemas. Evita emociones futuras.</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
              {AMENAZAS.map(a=>(
                <button key={a.key} onClick={()=>{openScr("amenaza");onClose();}}
                  style={{background:"#FDF0F0",border:"1.5px solid rgba(192,57,43,.15)",
                    borderRadius:16,padding:"16px 10px",cursor:"pointer",
                    display:"flex",flexDirection:"column",alignItems:"center",gap:6}}
                  onPointerDown={e=>e.currentTarget.style.transform="scale(.94)"}
                  onPointerUp={e=>e.currentTarget.style.transform=""}
                  onPointerLeave={e=>e.currentTarget.style.transform=""}>
                  <div style={{fontSize:30}}>{a.e}</div>
                  <div style={{fontSize:15,fontWeight:800,color:"#C0392B",textAlign:"center"}}>{a.l}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ══ ASUNTO ABIERTO ══ */}
        {vista==="asunto"&&(
          <div className="fi">
            <div style={{fontSize:21,fontWeight:800,marginBottom:6}}>¿Qué sigue abierto?</div>
            <div style={{fontSize:16,color:C.textMid,marginBottom:14,lineHeight:1.8}}>Registrarlo reduce la carga mental. No tienes que resolverlo ahora.</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
              {ASUNTOS_ABIERTOS.map(a=>(
                <button key={a.l} onClick={()=>setAsunto(asunto?.l===a.l?null:a)}
                  style={{padding:"14px 12px",borderRadius:16,
                    background:asunto?.l===a.l?"#F0EBF7":"#fff",
                    border:`1.5px solid ${asunto?.l===a.l?"#3D1A5C":"#E8E6E2"}`,
                    display:"flex",alignItems:"center",gap:10,cursor:"pointer",boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                  <span style={{fontSize:26}}>{a.e}</span>
                  <span style={{fontSize:17,fontWeight:700,color:asunto?.l===a.l?"#3D1A5C":"#18181A"}}>{a.l}</span>
                </button>
              ))}
            </div>
            {asunto&&(
              <>
                <div style={{fontSize:16,fontWeight:700,color:"#5C5C62",marginBottom:10}}>¿Emoción al pensar en ello?</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:16}}>
                  {["Ansiedad","Culpa","Tristeza","Preocupación","Neutro"].map(em=>(
                    <button key={em} onClick={()=>setAsuntoEmo(asuntoEmo===em?"":em)}
                      style={{padding:"9px 14px",borderRadius:50,fontSize:15,fontWeight:700,cursor:"pointer",
                        background:asuntoEmo===em?"#3D1A5C":"#F5F3EF",color:asuntoEmo===em?"#fff":"#18181A",
                        border:`1px solid ${asuntoEmo===em?"#3D1A5C":"#E8E6E2"}`}}>
                      {em}
                    </button>
                  ))}
                </div>
                <button className="btn btn-primary" onClick={guardarAsunto}>Guardar asunto ✓</button>
              </>
            )}
          </div>
        )}

        {/* ══ NOTA ══ */}
        {vista==="nota"&&(
          <div className="fi">
            <div style={{fontSize:21,fontWeight:800,marginBottom:14}}>Nota libre</div>
            <textarea value={nota} onChange={e=>setNota(e.target.value)}
              placeholder="Escribe lo que necesites..." style={{minHeight:140,marginBottom:14}} autoFocus/>
            <button className="btn btn-primary" onClick={guardarNota} disabled={!nota.trim()}>Guardar nota ✓</button>
          </div>
        )}

      </div>
    </div>
  );
}

function SOSScr({ day, updateDay, onClose, showToast, openScr }) {
  const [fase, setFase] = useState("inicio");
  const [sosSel, setSosSel] = useState(null);
  const [sosInv, setSosInv] = useState(null);
  const [accionN2, setAccionN2] = useState(null);
  const [consumoN3, setConsumoN3] = useState(null);
  const [precedidoN3, setPrecedidoN3] = useState(null);
  const [sentimientoN3, setSentimientoN3] = useState(null);
  const [elapsed, setElapsed] = useState(90);
  const [tipIdx, setTipIdx] = useState(0);
  // Presente states
  const [zona, setZona] = useState(null);
  const [queVe, setQueVe] = useState("");
  const [queEsc, setQueEsc] = useState("");
  const [queAb, setQueAb] = useState("");
  // No resolver states
  const [temaNR, setTemaNR] = useState(null);
  const timerRef = useRef(null);
  const stack = useRef([]);

  const goFase = (f, pushCurrent=true) => {
    if(pushCurrent) stack.current.push(fase);
    setFase(f);
  };
  const goBack = () => {
    if(stack.current.length > 0) setFase(stack.current.pop());
    else onClose();
  };

  // Timer para nivel 1
  useEffect(()=>{
    if(fase==="timer"){
      setElapsed(90);
      setTipIdx(0);
      timerRef.current = setInterval(()=>{
        setElapsed(e=>{
          if(e<=1){ clearInterval(timerRef.current); setFase("done"); return 0; }
          return e-1;
        });
        setTipIdx(i=>(i+1)%TIMER_PHRASES.length);
      },1000);
    } else {
      clearInterval(timerRef.current);
    }
    return ()=>clearInterval(timerRef.current);
  },[fase]);

  const addEvtSOS = (data) => {
    updateDay(dd=>{
      const newEvts = [...(dd.eventos||[]),{...data,timestamp:new Date().toISOString(),categoria:"sos"}];
      // Si nivel 3, también actualizar contador de sustancia
      let extra = {};
      if(data.nivel===3 && data.consumo) {
        const catMap = {cigarro:"nicotina",iqos:"nicotina",mota:"mota",alcohol:"alcohol",redes:"conducta",comida:"conducta",fantasia:"conducta"};
        const tnMap  = {cigarro:"Cigarro",iqos:"IQOS"};
        const cat = catMap[data.consumo]||"conducta";
        const tn  = tnMap[data.consumo]||"";
        const ev2 = {categoria:cat,tipo_nicotina:tn,tipo_conducta:"SOS-cedido",
          timestamp:new Date().toISOString(),automatismo:true,sos:true};
        newEvts.push(ev2);
      }
      return {...dd, eventos:newEvts, impulsos_vistos:(dd.impulsos_vistos||0)+1};
    });
  };

  const pct = Math.round((elapsed/90)*100);

  const TITLE = {inicio:"🆘 SOS",n1sel:"⚡ Activado",n1inv:"Intervención",n2:"🔴 Al borde",n3:"💔 Cediste",n3b:"Qué pasó",timer:"Aguanta",done:"Lo toleraste"};

  return(
    <div className="scr" style={{background:fase==="timer"?"#18181A":"#F5F3EF"}}>
      <div className="sh" style={{background:fase==="timer"?"rgba(24,24,26,.97)":"rgba(245,243,239,.97)",borderColor:fase==="timer"?"rgba(255,255,255,.1)":"#E8E6E2"}}>
        <button className="nbtn" style={fase==="timer"?{background:"rgba(255,255,255,.1)",borderColor:"rgba(255,255,255,.15)",color:"#fff"}:{}}
          onClick={goBack}>←</button>
        <div style={{flex:1,textAlign:"center",fontSize:17,fontWeight:700,color:fase==="timer"?"rgba(255,255,255,.6)":"#5C5C62"}}>
          {TITLE[fase]||"SOS"}
        </div>
        <button className="nbtn" style={fase==="timer"?{background:"rgba(255,255,255,.1)",borderColor:"rgba(255,255,255,.15)",color:"#fff"}:{}}
          onClick={onClose}>✕</button>
      </div>

      <div className="sb" style={fase==="timer"?{background:"#18181A",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20}:{}}>

        {/* ── INICIO ── */}
        {fase==="inicio"&&(
          <div className="fi">
            <div className="sos-card" style={{marginBottom:16}}>
              <div className="sos-intro">
                Esto no es una orden. Es un estado activado.<br/>
                No tienes que resolver tu vida ahorita.<br/>
                Solo no obedecer el primer impulso.
              </div>
            </div>
            <div style={{fontSize:22,fontWeight:400,color:"#18181A",padding:"0 0 14px",lineHeight:1.3}}>
              ¿Dónde estás ahorita?
            </div>
            {[
              {v:1,e:"⚡",t:"Activado",          s:"Ansiedad, loop, craving — difícil pero manejable",     bg:"#EEF4FF",col:"#2D4FCC"},
              {v:2,e:"🔴",t:"Al borde",           s:"Estás a punto de ceder o ya cediste mentalmente",       bg:"#FDF0F0",col:"#C0392B"},
              {v:3,e:"💔",t:"Ya cedí",            s:"Cediste. Sin juicio. Conviértelo en dato.",             bg:"#FDF5EE",col:"#C87030"},
              {v:4,e:"🧘",t:"Volver al presente", s:"Anclarte al cuerpo y al momento",                      bg:"#EBF5E3",col:"#2D7A1A"},
              {v:5,e:"🛑",t:"No resolver esto ahora",s:"Ponerlo en pausa conscientemente",                  bg:"#F0EBF7",col:"#3D1A5C"},
            ].map(n=>(
              <button key={n.v}
                onClick={()=>{
                  if(n.v===1) goFase("n1sel");
                  else if(n.v===2){setAccionN2(SOS_ACCIONES_N2[Math.floor(Math.random()*SOS_ACCIONES_N2.length)]);goFase("n2");}
                  else if(n.v===3) goFase("n3");
                  else if(n.v===4) goFase("presente");
                  else goFase("noresolver");
                }}
                style={{width:"100%",marginBottom:10,padding:"14px 16px",borderRadius:16,
                  background:n.bg,border:`1.5px solid ${n.col}25`,
                  display:"flex",alignItems:"center",gap:14,cursor:"pointer",textAlign:"left",
                  boxShadow:"0 1px 6px rgba(0,0,0,.07)"}}
                onPointerDown={e=>e.currentTarget.style.transform="scale(.98)"}
                onPointerUp={e=>e.currentTarget.style.transform=""}
                onPointerLeave={e=>e.currentTarget.style.transform=""}>
                <span style={{fontSize:28,flexShrink:0}}>{n.e}</span>
                <div>
                  <div style={{fontSize:18,fontWeight:800,color:n.col}}>{n.t}</div>
                  <div style={{fontSize:14,color:"#5C5C62",marginTop:2}}>{n.s}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ── N1: ELEGIR ESTADO ── */}
        {fase==="n1sel"&&(
          <div className="fi">
            <div style={{fontSize:22,fontWeight:400,color:"#18181A",marginBottom:16,lineHeight:1.3}}>
              ¿Qué está dominando?
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
              {SOS_ESTADOS.map(o=>(
                <button key={o.v}
                  onClick={()=>{ setSosSel(o.v); setSosInv(getSosInv(o.v)); goFase("n1inv"); }}
                  style={{padding:"14px 12px",borderRadius:14,background:"#fff",
                    border:"1.5px solid #E8E6E2",cursor:"pointer",textAlign:"left",
                    fontSize:17,fontWeight:700,color:"#18181A",
                    boxShadow:"0 1px 6px rgba(0,0,0,.07),0 0 0 1px rgba(0,0,0,.03)"}}
                  onPointerDown={e=>e.currentTarget.style.background="#F0EEE8"}
                  onPointerUp={e=>e.currentTarget.style.background="#fff"}
                  onPointerLeave={e=>e.currentTarget.style.background="#fff"}>
                  {o.l}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── N1: INTERVENCIÓN ── */}
        {fase==="n1inv"&&sosInv&&(
          <div className="fi">
            <div className="sos-inv-card">
              <div className="sos-inv-title">{sosInv.t}</div>
              <div className="sos-inv-body">{sosInv.c}</div>
              <div className="sos-inv-accion">{sosInv.a}</div>
              <div className="sos-inv-frase">"{sosInv.f}"</div>
            </div>
            {/* Qué tan cerca */}
            <div style={{fontSize:16,fontWeight:800,color:"#5C5C62",marginBottom:10}}>
              ¿Qué tan cerca estás de actuar?
            </div>
            <div style={{display:"flex",gap:8,marginBottom:14}}>
              {[["😌","Puedo manejarlo","lejos"],["😬","Me cuesta","medio"],["🔴","Al borde","cerca"]].map(p=>(
                <button key={p[2]}
                  onClick={()=>{
                    if(p[2]==="cerca"){setAccionN2(SOS_ACCIONES_N2[Math.floor(Math.random()*SOS_ACCIONES_N2.length)]);goFase("n2");}
                    else goFase("timer");
                  }}
                  style={{flex:1,padding:"12px 6px",borderRadius:14,background:"#fff",
                    border:"1.5px solid #E8E6E2",cursor:"pointer",
                    display:"flex",flexDirection:"column",alignItems:"center",gap:5,
                    boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}
                  onPointerDown={e=>e.currentTarget.style.background="#F0EEE8"}
                  onPointerUp={e=>e.currentTarget.style.background="#fff"}
                  onPointerLeave={e=>e.currentTarget.style.background="#fff"}>
                  <span style={{fontSize:24}}>{p[0]}</span>
                  <span style={{fontSize:14,fontWeight:700,color:"#18181A",textAlign:"center",lineHeight:1.3}}>{p[1]}</span>
                </button>
              ))}
            </div>
            <button className="btn btn-sec" onClick={()=>{addEvtSOS({type:"sos",estado:sosSel,nivel:1,resultado:"mejoro"});onClose();}}>
              Ya estoy mejor
            </button>
          </div>
        )}

        {/* ── N2: ACCIÓN FÍSICA ── */}
        {fase==="n2"&&accionN2&&(
          <div className="fi">
            <div style={{background:"rgba(192,57,43,.07)",border:"1px solid rgba(192,57,43,.2)",
              borderRadius:16,padding:"18px",marginBottom:14}}>
              <div style={{fontSize:17,fontWeight:600,color:"#C0392B",lineHeight:1.6,marginBottom:10}}>
                El cerebro necesita cambio físico ahora. No mental.
              </div>
              <div style={{fontSize:36,marginBottom:10}}>{accionN2.e}</div>
              <div style={{fontSize:21,fontWeight:800,color:"#C0392B",marginBottom:8}}>{accionN2.t}</div>
              <div style={{fontSize:17,color:"#18181A",lineHeight:1.85}}>{accionN2.i}</div>
            </div>
            <button className="btn btn-red" style={{marginBottom:10}}
              onClick={()=>{addEvtSOS({type:"sos",estado:sosSel||"nivel2",nivel:2,accion:accionN2.t,resultado:"tolerado"});setFase("done");}}>
              ✓ Lo hice — ya bajó
            </button>
            <button className="btn btn-sec" style={{marginBottom:10}}
              onClick={()=>goFase("n3")}>
              No funcionó — ya cedí
            </button>
            <button className="btn btn-sec"
              onClick={()=>{ setAccionN2(SOS_ACCIONES_N2[Math.floor(Math.random()*SOS_ACCIONES_N2.length)]); }}>
              Otra acción
            </button>
          </div>
        )}

        {/* ── N3: YA CEDÍ ── */}
        {fase==="n3"&&(
          <div className="fi">
            <div style={{fontSize:30,fontWeight:400,color:"#18181A",marginBottom:8,lineHeight:1.3}}>
              Cediste. Eso es información, no fracaso.
            </div>
            <div style={{background:"rgba(200,112,48,.08)",border:"1px solid rgba(200,112,48,.2)",
              borderRadius:14,padding:"12px 14px",marginBottom:16,
              fontSize:16,color:"#C87030",fontWeight:600,lineHeight:1.8}}>
              Registrar qué pasó es parte del proceso. No hay juicio aquí.
            </div>
            <div style={{fontSize:16,fontWeight:800,color:"#5C5C62",marginBottom:12}}>¿Qué consumiste?</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
              {[["🚬","Cigarro","cigarro"],["💨","IQOS","iqos"],["🌿","Mota","mota"],["🍺","Alcohol","alcohol"],["📱","Redes","redes"],["🍕","Comida","comida"],["💭","Fantasía","fantasia"],["❔","Otro","otro"]].map(([e,l,v])=>(
                <button key={v}
                  onClick={()=>{ setConsumoN3(v); goFase("n3b"); }}
                  style={{padding:"14px 10px",borderRadius:14,background:"#fff",
                    border:"1.5px solid #E8E6E2",cursor:"pointer",
                    display:"flex",alignItems:"center",gap:10,
                    boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}
                  onPointerDown={e=>e.currentTarget.style.background="#F0EEE8"}
                  onPointerUp={e=>e.currentTarget.style.background="#fff"}
                  onPointerLeave={e=>e.currentTarget.style.background="#fff"}>
                  <span style={{fontSize:24}}>{e}</span>
                  <span style={{fontSize:17,fontWeight:700,color:"#18181A"}}>{l}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── N3b: QUÉ LO PRECEDIÓ ── */}
        {fase==="n3b"&&(
          <div className="fi">
            <div style={{fontSize:16,fontWeight:800,color:"#5C5C62",marginBottom:12}}>¿Qué lo precedió?</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:16}}>
              {["😤 Estrés","🌀 Loop","🫥 Vacío","🏝️ Soledad","😰 Ansiedad","😬 Nerviosismo","💤 Cansancio","💬 Discusión","⚠️ Problemas","🎉 Felicidad","🔁 Hábito","— No sé"].map(t=>(
                <button key={t}
                  className={"qchip"+(precedidoN3===t?" sel":"")}
                  onClick={()=>setPrecedidoN3(t===precedidoN3?null:t)}>
                  {t}
                </button>
              ))}
            </div>
            <div style={{fontSize:16,fontWeight:800,color:"#5C5C62",marginBottom:10}}>¿Cómo te sientes ahora?</div>
            <div style={{display:"flex",gap:7,marginBottom:18}}>
              {[["😔","Culpa"],["😤","Frustración"],["😌","Alivio"],["😶","Nada"],["😰","Ansiedad"]].map(s=>(
                <button key={s[1]}
                  onClick={()=>setSentimientoN3(s[1]===sentimientoN3?null:s[1])}
                  style={{flex:1,padding:"10px 4px",borderRadius:12,
                    background:sentimientoN3===s[1]?"rgba(91,127,255,.09)":"#fff",
                    border:`1.5px solid ${sentimientoN3===s[1]?"#5B7FFF":"#E8E6E2"}`,
                    cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:4,
                    boxShadow:"0 1px 4px rgba(0,0,0,.05)"}}>
                  <span style={{fontSize:22}}>{s[0]}</span>
                  <span style={{fontSize:12,fontWeight:700,color:sentimientoN3===s[1]?"#5B7FFF":"#18181A",textAlign:"center"}}>{s[1]}</span>
                </button>
              ))}
            </div>
            <button className="btn btn-primary"
              onClick={()=>{
                addEvtSOS({type:"sos",nivel:3,consumo:consumoN3,precedido:precedidoN3,sentimiento:sentimientoN3,resultado:"cedido"});
                showToast("Registrado","📊");
                goFase("done",false);
              }}>
              Guardar y seguir
            </button>
          </div>
        )}

        {/* ── TIMER 90s ── */}
        {fase==="timer"&&(
          <>
            <div style={{textAlign:"center",color:"rgba(255,255,255,.5)",fontSize:15,fontWeight:600}}>
              No hacer nada por 90 segundos.
            </div>
            {/* Círculo */}
            <div style={{position:"relative",width:160,height:160}}>
              <svg width="160" height="160" style={{transform:"rotate(-90deg)"}}>
                <circle cx="80" cy="80" r="72" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="4"/>
                <circle cx="80" cy="80" r="72" fill="none" stroke="#C0392B" strokeWidth="4"
                  strokeDasharray="452.4" strokeDashoffset={452.4*(1-pct/100)}
                  style={{transition:"stroke-dashoffset 1s linear"}}/>
              </svg>
              <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
                <div style={{fontSize:48,fontWeight:800,color:"#fff",fontVariantNumeric:"tabular-nums"}}>{elapsed}</div>
                <div style={{fontSize:14,color:"rgba(255,255,255,.4)",fontWeight:600}}>seg</div>
              </div>
            </div>
            {/* Frase */}
            <div style={{textAlign:"center",maxWidth:280,padding:"0 16px"}}>
              <div style={{fontSize:19,color:"rgba(255,255,255,.75)",fontWeight:500,lineHeight:1.6,fontStyle:"italic"}}>
                {TIMER_PHRASES[tipIdx%TIMER_PHRASES.length]}
              </div>
            </div>
            <button className="btn" style={{background:"#fff",color:"#18181A",padding:"14px 32px",borderRadius:14,fontSize:18,fontWeight:800,marginTop:8}}
              onClick={()=>{addEvtSOS({type:"sos",estado:sosSel,nivel:1,resultado:"tolerado"});setFase("done");}}>
              ✓ Listo
            </button>
            <button style={{background:"none",border:"none",cursor:"pointer",fontSize:16,color:"rgba(255,255,255,.4)",fontWeight:600}}
              onClick={()=>{setAccionN2(SOS_ACCIONES_N2[Math.floor(Math.random()*SOS_ACCIONES_N2.length)]);goFase("n2");}}>
              Subió al nivel 2
            </button>
          </>
        )}

        {/* ── VOLVER AL PRESENTE ── */}
        {fase==="presente"&&(
          <div className="fi">
            <div style={{background:"#EBF5E3",borderRadius:16,padding:"16px 18px",marginBottom:14}}>
              <div style={{fontSize:17,fontWeight:700,color:"#2D7A1A",marginBottom:4}}>Volver al presente</div>
              <div style={{fontSize:16,color:"#2D7A1A",lineHeight:1.85,opacity:.85}}>No necesitas resolver nada. Solo observar.</div>
            </div>
            <div className="lbl" style={{marginBottom:8}}>¿Dónde sientes la activación?</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}}>
              {["Pecho","Garganta","Abdomen","Mandíbula","Cabeza","Manos","Espalda"].map(z=>(
                <button key={z} onClick={()=>setZona(zona===z?null:z)}
                  style={{padding:"9px 16px",borderRadius:50,fontSize:16,fontWeight:700,cursor:"pointer",
                    background:zona===z?"#2D7A1A":"#F5F3EF",color:zona===z?"#fff":"#18181A",
                    border:`1px solid ${zona===z?"#2D7A1A":"#E8E6E2"}`}}>
                  {z}
                </button>
              ))}
            </div>
            <div className="lbl" style={{marginBottom:6}}>¿Qué ves ahorita?</div>
            <input type="text" value={queVe} onChange={e=>setQueVe(e.target.value)}
              placeholder="lo que hay frente a ti" style={{marginBottom:10}}/>
            <div className="lbl" style={{marginBottom:6}}>¿Qué escuchas?</div>
            <input type="text" value={queEsc} onChange={e=>setQueEsc(e.target.value)}
              placeholder="sonidos del ambiente" style={{marginBottom:10}}/>
            <div className="lbl" style={{marginBottom:6}}>¿Qué puedes dejar abierto 30 min?</div>
            <input type="text" value={queAb} onChange={e=>setQueAb(e.target.value)}
              placeholder="(opcional)" style={{marginBottom:16}}/>
            <div style={{background:"#18181A",borderRadius:14,padding:"14px 18px",marginBottom:16,textAlign:"center"}}>
              <div className="pf" style={{fontSize:19,color:"rgba(255,255,255,.85)",fontStyle:"italic",lineHeight:1.8}}>
                "Estoy aquí. No tengo que resolver todo ahora."
              </div>
            </div>
            <div style={{display:"flex",gap:10}}>
              {["Bajó","Sigue","No sé"].map(r=>(
                <button key={r} onClick={()=>{
                  addEvtSOS({type:"presencia",zona,queVe,queEsc,queAb,resultado:r,nivel:0});
                  showToast("Volviste ✓","🧘");
                  setFase("done");
                }}
                  style={{flex:1,padding:"14px",borderRadius:14,background:"#fff",
                    border:"1.5px solid #E8E6E2",cursor:"pointer",fontSize:16,fontWeight:800,color:"#18181A",
                    boxShadow:"0 1px 4px rgba(0,0,0,.06)"}}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── NO RESOLVER ESTO AHORA ── */}
        {fase==="noresolver"&&(
          <div className="fi">
            <div style={{background:"#F0EBF7",borderRadius:16,padding:"16px 18px",marginBottom:14}}>
              <div style={{fontSize:17,fontWeight:700,color:"#3D1A5C",marginBottom:4}}>No voy a resolver esto ahora</div>
              <div style={{fontSize:16,color:"#3D1A5C",lineHeight:1.85,opacity:.85}}>
                Reconocerlo conscientemente reduce la carga. Lo que no nombramos nos controla más.
              </div>
            </div>
            <div style={{fontSize:18,fontWeight:700,color:"#5C5C62",marginBottom:12}}>¿Qué estás intentando resolver?</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:16}}>
              {[{e:"🐕",l:"Mika"},{e:"💼",l:"Trabajo"},{e:"👨‍👩‍👧",l:"Familia"},
                {e:"❤️",l:"Relación"},{e:"🩺",l:"Salud"},{e:"💰",l:"Dinero"},
                {e:"🚗",l:"Coche"},{e:"📚",l:"Curso"},{e:"📋",l:"Pendiente"},{e:"🎯",l:"Otro"}
              ].map(t=>(
                <button key={t.l} onClick={()=>setTemaNR(temaNR?.l===t.l?null:t)}
                  style={{padding:"14px 10px",borderRadius:14,
                    background:temaNR?.l===t.l?"#F0EBF7":"#fff",
                    border:`1.5px solid ${temaNR?.l===t.l?"#3D1A5C":"#E8E6E2"}`,
                    display:"flex",alignItems:"center",gap:10,cursor:"pointer",
                    boxShadow:"0 1px 4px rgba(0,0,0,.05)"}}>
                  <span style={{fontSize:24}}>{t.e}</span>
                  <span style={{fontSize:17,fontWeight:700,color:temaNR?.l===t.l?"#3D1A5C":"#18181A"}}>{t.l}</span>
                </button>
              ))}
            </div>
            {temaNR&&(
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <button onClick={()=>{
                  addEvtSOS({type:"no_resolver",tema:temaNR.l,nivel:0,resultado:"con_cronometro"});
                  updateDay(dd=>({...dd,asuntos_abiertos:(dd.asuntos_abiertos||0)+1,
                    asuntos_abiertos_list:[...(dd.asuntos_abiertos_list||[]),{tema:temaNR.l,e:temaNR.e,timestamp:new Date().toISOString()}]}));
                  showToast(`${temaNR.l} en pausa ✓`,temaNR.e);
                  goFase("n1sel",false);
                }}
                  style={{padding:"16px",borderRadius:14,background:"#3D1A5C",border:"none",cursor:"pointer",
                    color:"#fff",fontSize:17,fontWeight:800,fontFamily:"inherit"}}>
                  ⏱️ Registrar y activar cronómetro
                </button>
                <button onClick={()=>{
                  addEvtSOS({type:"no_resolver",tema:temaNR.l,nivel:0,resultado:"queda_abierto"});
                  updateDay(dd=>({...dd,asuntos_abiertos:(dd.asuntos_abiertos||0)+1,
                    asuntos_abiertos_list:[...(dd.asuntos_abiertos_list||[]),{tema:temaNR.l,e:temaNR.e,timestamp:new Date().toISOString()}]}));
                  showToast(`${temaNR.l} en pausa ✓`,temaNR.e);
                  setFase("done");
                }}
                  style={{padding:"14px",borderRadius:14,background:"#fff",border:"1.5px solid #3D1A5C",
                    cursor:"pointer",color:"#3D1A5C",fontSize:17,fontWeight:700,fontFamily:"inherit"}}>
                  Registrar como asunto abierto
                </button>
                <button onClick={onClose}
                  style={{padding:"12px",borderRadius:14,background:"transparent",border:"1px solid #E8E6E2",
                    cursor:"pointer",color:"#5C5C62",fontSize:16,fontWeight:700,fontFamily:"inherit"}}>
                  Cerrar
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── DONE ── */}
        {fase==="done"&&(
          <div className="fi" style={{textAlign:"center",paddingTop:20}}>
            <div style={{fontSize:52,marginBottom:16}}>⏱️</div>
            <div className="pf" style={{fontSize:26,fontWeight:700,color:"#18181A",marginBottom:12,lineHeight:1.3}}>
              Lo toleraste.
            </div>
            <div style={{fontSize:18,color:"#5C5C62",lineHeight:1.8,marginBottom:28,fontStyle:"italic"}}>
              Eso es exactamente lo que necesitabas hacer.
            </div>
            <button className="btn btn-primary" onClick={onClose}>
              Volver al inicio
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

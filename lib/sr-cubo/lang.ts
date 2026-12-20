// Sr. Cubo in two languages (Marcos, 20 Dec: "Options is missing mi hablo espanhol", then "Actually have a menu grow at
// the beginning where player selects mi hablo o I'm a gringo"). The game is written in English; every word the game
// sets in pixels goes through `say` (font.ts, pixText), which gives the Spanish when the player chose it. Spanish as it
// is spoken in Costa Rica, with vos. The choice is kept on the phone; a first visit asks (menu.ts, `hello`).

export type Lang = "en" | "es";
const KEY = "sr-cubo-lang";

let kept: Lang | null = null;
try { const v = localStorage.getItem(KEY); kept = v === "es" || v === "en" ? v : null; } catch { /* (a private window keeps none) */ }
// (before a choice, English: the install screen, which comes before the language is asked, lands in English; Marcos,
// 20 Dec: "It landing is in English")
let cur: Lang = kept ?? "en";
const heard = new Set<() => void>();

export const lang = {
  get: () => cur,
  /** whether the player has chosen (a first visit hasn't) */
  chosen: () => kept !== null,
  set(l: Lang) {
    kept = l;
    try { localStorage.setItem(KEY, l); } catch { /* (for the visit, then) */ }
    if (l === cur) return;
    cur = l;
    for (const f of heard) f();
  },
  /** told when it changes */
  on(f: () => void) { heard.add(f); return () => { heard.delete(f); }; },
};

const ES: Record<string, string> = {
  // the title
  OPTIONS: "OPCIONES", MATCH: "EN VIVO", ASYNC: "POR TURNOS", SOLO: "SOLO",
  // play
  SCORE: "PUNTOS", CARGO: "CARGAR", SHIP: "ENVIAR", SKIP: "SALTAR", "◀ SLIDE": "◀ DESLIZÁ", MERGE: "UNIR", DONE: "LISTO",
  "GOOD LUCK": "¡SUERTE!", "YOU WIN": "GANASTE", "YOU LOSE": "PERDISTE", "THE BOT": "EL BOT",
  "NOTHING TO SEE YET": "NADA QUE VER TODAVÍA", "LOAD A CUBO FIRST": "CARGÁ UN CUBO PRIMERO",
  "THE ORDER ISN'T IN": "FALTA EL PEDIDO", "A CUBO OF EACH COLOUR UP THERE": "UN CUBO DE CADA COLOR DE AHÍ",
  "THE SHAPES AREN'T FILLED": "FALTAN LAS FORMAS", "EACH ITS COLOUR, EACH ITS SIZE": "CADA UNA SU COLOR Y SU TAMAÑO",
  // the tutorial
  "TAP NEAR AN EDGE": "TOCÁ CERCA DE UN BORDE", "THE LINE TAKES A STEP THAT WAY": "LA FILA DA UN PASO HACIA AHÍ",
  "THIS IS A CLACK": "ESO ES UN CLAC", "NICE! A STEP, A CLACK": "¡BIEN! UN PASO, UN CLAC",
  "NOW DRAG A LINE": "AHORA ARRASTRÁ UNA FILA", "IT FOLLOWS YOUR FINGER": "SIGUE TU DEDO",
  "SMOOTH. NICE!": "¡SUAVE! ¡BIEN!", "DRAG IT AS FAR AS YOU LIKE": "LLEVALA HASTA DONDE QUERÁS",
  "HOLD SR. CUBO": "SOSTENÉ APRETADO A SR. CUBO", "HE CUBES THE COLOUR ROUND HIM": "CUBEA EL COLOR A SU ALREDEDOR",
  "A BOX OF ONE COLOUR": "UNA CAJA DE UN SOLO COLOR", "CUBOS CAN BE RECTANGLES": "LOS CUBOS PUEDEN SER RECTÁNGULOS",
  "HOLD SR. CUBO AGAIN": "SOSTENÉ APRETADO A SR. CUBO OTRA VEZ", "A RECTANGLE!": "¡UN RECTÁNGULO!",
  "ANY BOX OF ONE COLOUR WORKS": "CUALQUIER CAJA DE UN COLOR SIRVE", "NOW MAKE IT BIGGER": "AHORA HACELO MÁS GRANDE",
  "HOLD THE CUBO, IT GROWS": "SOSTENÉ APRETADO EL CUBO Y CRECE", "BIGGER!": "¡MÁS GRANDE!",
  "YOU CUBED IT!": "¡LO CUBEASTE!", "BIGGER CUBOS, MORE POINTS": "CUBOS MÁS GRANDES, MÁS PUNTOS",
  "TURN CARGO ON": "ENCENDÉ CARGAR", "THE KEY DOWN LEFT": "LA TECLA ABAJO A LA IZQUIERDA",
  "TAP THE LIT CUBO": "TOCÁ EL CUBO ENCENDIDO", "PACK IT IN THE TRUCK": "METELO AL CAMIÓN",
  "PACKED. NICE!": "¡CARGADO! ¡BIEN!", "THE TRUCK TAKES IT AWAY": "EL CAMIÓN SE LO LLEVA",
  "SLIDE SHIP": "DESLIZÁ ENVIAR", "SEND THE TRUCK OFF": "MANDÁ EL CAMIÓN",
  "SHIPPED!": "¡ENVIADO!", "THAT'S THE GAME": "ASÍ SE JUEGA",
  // the pop-ups
  Paused: "Pausa", Score: "Puntos", Resume: "Seguir", Restart: "Reiniciar", Options: "Opciones", "Title screen": "Inicio",
  "What's new": "Novedades", "How to play": "Cómo jugar", Sound: "Sonido", Clacks: "Clacs", Music: "Música",
  Haptics: "Vibración", Taps: "Toques", Language: "Idioma", "Time's up": "¡Tiempo!", Best: "Récord", "Play again": "Otra vez",
  ON: "SÍ", OFF: "NO",
  // two players
  Match: "En vivo", Async: "Por turnos", "Your games": "Tus partidas", "A new game": "Una partida nueva",
  "Play someone here": "Jugá con alguien acá", "Play someone": "Jugá con alguien",
  "POINT AT THEIR CODE": "APUNTÁ A SU CÓDIGO", "NO CAMERA HERE: USE A PHOTO": "NO HAY CÁMARA: USÁ UNA FOTO",
  "HOLD YOUR CODE TO SHARE IT": "MANTENÉ TU CÓDIGO PARA COMPARTIRLO", "INSTALL": "INSTALAR", "INSTALL SR. CUBO": "INSTALAR SR. CUBO", App: "App",
  "ON YOUR HOME SCREEN, FULL SCREEN": "EN TU PANTALLA DE INICIO, A PANTALLA COMPLETA",
  How: "Cómo", "TAP SHARE DOWN BELOW": "TOCÁ COMPARTIR ABAJO", "ADD TO HOME SCREEN": "AGREGAR A INICIO",
  "OPEN SR. CUBO FROM THERE": "ABRÍ SR. CUBO DESDE AHÍ", "TAP THE MENU UP RIGHT": "TOCÁ EL MENÚ ARRIBA A LA DERECHA",
  "INSTALL APP": "INSTALAR APLICACIÓN", "OPEN SR. CUBO FROM YOUR APPS": "ABRÍ SR. CUBO DESDE TUS APPS",
  "PLAY HERE FOR NOW": "JUGÁ ACÁ POR AHORA", Bench: "Banco", "FLIP THE CUBO FOR THE CAMERA": "DALE VUELTA AL CUBO PARA LA CÁMARA", "NO CODE IN THAT PHOTO": "NO HAY CÓDIGO EN ESA FOTO",
  "SAVED AS A PICTURE": "GUARDADO COMO FOTO", "SENT!": "¡ENVIADO!", "COULDN'T MAKE THE PICTURE": "NO SALIÓ LA FOTO",
  "THAT'S YOUR OWN CODE": "ESE ES TU CÓDIGO", "CAN'T REACH THEM. TRY AGAIN": "NO LOS ENCUENTRO. PROBÁ DE NUEVO",
  "YOU WON": "GANASTE", "THEY WON": "GANARON", "THEIR TURN": "LES TOCA",
  You: "Vos", Them: "Ellos", "STILL TO PLAY": "FALTA QUE JUEGUEN", Rounds: "Rondas", "Next round": "Siguiente ronda",
  "YOU WIN THE GAME!": "¡GANASTE LA PARTIDA!", "THEY WIN THE GAME": "GANARON LA PARTIDA",
  "THE NEXT ONE'S READY": "LA SIGUIENTE ESTÁ LISTA", "YOUR TURN COMES WHEN THEY'VE PLAYED": "TE TOCA CUANDO HAYAN JUGADO",
};

/** The words in the player's language: the English the game is written in, or its Spanish. */
export function say(en: string): string {
  if (cur === "en") return en;
  const hit = ES[en];
  if (hit !== undefined) return hit;
  const truck = en.match(/^TRUCK (\d+)$/);
  if (truck) return `CAMIÓN ${truck[1]}`;
  return en;
}

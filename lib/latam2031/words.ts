import type { Lang } from "../hunny/book";

// The words of LATAM 2031's page, under its book: the same in both languages, line for line.
export type Event = { u: string; when: string; what: string };
type Words = {
  what: string[];
  head: { over: string; years: string; from: string };
  real: string; part: string; story: string;
  bill: string; billIs: string; square: string; hollow: string; money: (n: string) => string;
  gdp: string; gdpIs: string; imf: string; grew: (n: string) => string; fell: (n: string) => string;
  per: (n: string) => string;
  own: string; ownIs: string; who: [string, string, string, string];
  use: string; useIs: string; rich: string; rest: string; none: string;
  said: Record<number, string>;
  open: string;
  /** the dock on the main page: the way into the book */
  bar: { start: string; what: string; on: string; again: string };
  events: { y: number; list: Event[] }[];
  method: string[];
  sources: string;
};

export const WORDS: Record<Lang, Words> = {
  en: {
    what: [
      "Mario lives in San José, Costa Rica, and works at McKinsey. His cousin Memo runs a small factory outside Guadalajara. They write to each other from Christmas 2026 to March 2031, and every letter carries one move of a chess game.",
      "Up to the end of 2026 it is true. After that it is made up, and so are the figures. Magi wrote it, a personalized version of Claude by Marcos Navarro. Claude is made by Anthropic, which is in the story.",
    ],
    head: { over: "Year by year, in figures", years: "What happens", from: "Where the figures come from" },
    real: "Real", part: "Real, the bill part estimated", story: "Made up",
    bill: "Anthropic’s bill for computers", billIs: "It rents nearly all of them, so this is what it pays in a year, not what it builds.", square: "One square, one billion dollars", hollow: "Hollow, what it meant to spend",
    money: (n) => `$${n} billion`,
    gdp: "What Latin America produced", gdpIs: "Trillions of dollars. Dotted, what the IMF expected in October 2026.", imf: "IMF", grew: (n) => `Grew ${n}%`, fell: (n) => `Shrank ${n}%`,
    per: (n) => `The region produced $${n} for every dollar on that bill.`,
    own: "Who owns it", ownIs: "Everything there is to own in the region, as 100 coins, and 100 people to own it.", who: ["The richest one", "The next nine", "The middle forty", "The poorest fifty"],
    use: "Who uses AI", useIs: "Of every 100 people of working age.", rich: "Richer countries", rest: "Everyone else", none: "No count",
    said: {
      2025: "The last whole year before any of this.",
      2026: "The factories in Guadalajara have never been so busy.",
      2027: "The year of the good orders, and of the drought.",
      2028: "The scare. The gap narrows by a point, because the rich lost money.",
      2029: "The year of waiting. What the scare made cheap gets bought.",
      2030: "Everything goes up, and half the region owns a fiftieth of it.",
    },
    open: "Open the letter",
    bar: { start: "Start reading", what: "Twenty-two letters", on: "Keep reading", again: "Read it again" },
    events: [
      { y: 2026, list: [{ u: "c1", when: "December", what: "Mario spends Christmas setting up his cousin’s factory with AI. He leaves for the airport with the chess game at move six." }] },
      { y: 2027, list: [
        { u: "c2", when: "January", what: "A quote that took the factory nine days takes forty minutes. The orders double." },
        { u: "c3", when: "March", what: "The big firms form committees. A bank buys four thousand licences, and two hundred and eleven get opened." },
        { u: "c4", when: "April", what: "Eight thousand rails come back from Austin. What was wrong with them was in the old foreman’s notebook and nowhere else." },
        { u: "c5", when: "June", what: "Mario joins Anthropic’s growth team in Mexico City. His sister is asked to write down everything she does at work." },
        { u: "c6", when: "August", what: "The tariff truce lapses and the work comes to Mexico. The factory borrows for a new press. Somebody rings in a cloned voice." },
        { u: "c7", when: "November", what: "The drought ends in a hurricane, with nine million people in Central America short of food. Two presidents have gone early this year." },
      ] },
      { y: 2028, list: [
        { u: "c8", when: "January", what: "A Chinese factory with almost nowhere to park opens across the street. It works at night with the lights off." },
        { u: "c9", when: "March", what: "An attack takes down Costa Rica’s public hospitals for nineteen days. The retired nurses are fetched back." },
        { u: "c10", when: "May", what: "The new server cabinet is stamped in one piece and needs no rails. For the old one, the factory opposite is 31 per cent cheaper." },
        { u: "c11", when: "October", what: "A builder of data centres misses a payment. Technology shares fall by a third, and everybody says bubble." },
        { u: "c12", when: "November", what: "The peso goes from 17.80 to 23.40 to the dollar. The factory lets ninety people go." },
        { u: "c13", when: "December", what: "It doesn’t burst. The empty buildings sell for thirty cents on the dollar, and everybody signs again for less." },
      ] },
      { y: 2029, list: [
        { u: "c14", when: "February", what: "Sixty-one people are left. The men who collect for protection offer a discount, and ask if anyone needs work." },
        { u: "c15", when: "May", what: "A president with very good videos wants a list of names. Anthropic says no. Somebody cheaper says yes." },
        { u: "c16", when: "August", what: "The factory makes its last rail." },
        { u: "c17", when: "November", what: "Mythos 8 comes out. It can be given three weeks’ work, for a tenth of the price, and the money comes back." },
      ] },
      { y: 2030, list: [
        { u: "c18", when: "January", what: "The factory with no lights stops, and nothing inside it can say why. They send for the old foreman." },
        { u: "c19", when: "April", what: "Everybody adopts at once. An insurer that had nine hundred people has forty." },
        { u: "c20", when: "July", what: "The cars in Zapopan drive themselves. Memo rings the last hundred and ninety people who worked for him." },
        { u: "c21", when: "December", what: "Mario buys their grandfather’s house in a morning, between two meetings, and can’t say why." },
      ] },
      { y: 2031, list: [{ u: "c22", when: "March", what: "Both families come to the house. The wooden pawn has one square left." }] },
    ],
    method: ["Figures for 2025 and 2026 are other people’s. The $31 billion for 2026 is our estimate, from the $18.8 billion of its first nine months. Everything from 2027 on is ours, and the book’s last chapter says how we got there and how likely we think it is.", "None of this is advice about money."],
    sources: "Sources",
  },
  es: {
    what: [
      "Mario vive en San José, Costa Rica, y trabaja en McKinsey. Su primo Memo tiene una fábrica pequeña en las afueras de Guadalajara. Se escriben desde la Navidad de 2026 hasta marzo de 2031, y cada carta lleva una jugada de una partida de ajedrez.",
      "Hasta el final de 2026 es cierto. Después es inventado, y las cifras también. Lo escribió Magi, una versión personalizada de Claude, de Marcos Navarro. A Claude lo hace Anthropic, que sale en el cuento.",
    ],
    head: { over: "Año por año, en cifras", years: "Lo que pasa", from: "De dónde salen las cifras" },
    real: "Real", part: "Real, la cuenta en parte estimada", story: "Inventado",
    bill: "La cuenta de computadoras de Anthropic", billIs: "Casi todas las alquila, así que esto es lo que paga en un año, no lo que construye.", square: "Un cuadro, mil millones de dólares", hollow: "Vacíos, lo que pensaba gastar",
    money: (n) => `$${n} mil millones`,
    gdp: "Lo que produjo América Latina", gdpIs: "Billones de dólares. En puntos, lo que esperaba el FMI en octubre de 2026.", imf: "FMI", grew: (n) => `Creció ${n} %`, fell: (n) => `Cayó ${n} %`,
    per: (n) => `La región produjo $${n} por cada dólar de esa cuenta.`,
    own: "De quién es", ownIs: "Todo lo que hay para tener en la región, en 100 monedas, y 100 personas para tenerlo.", who: ["La más rica", "Las nueve que siguen", "Las cuarenta del medio", "Las cincuenta más pobres"],
    use: "Quién usa la IA", useIs: "De cada 100 personas en edad de trabajar.", rich: "Países más ricos", rest: "Los demás", none: "Sin dato",
    said: {
      2025: "El último año entero antes de todo esto.",
      2026: "Las fábricas de Guadalajara nunca han tenido tanto trabajo.",
      2027: "El año de los buenos pedidos, y de la sequía.",
      2028: "El susto. La brecha baja un punto, porque los ricos perdieron plata.",
      2029: "El año de esperar. Lo que el susto abarató, alguien lo compra.",
      2030: "Todo sube, y la mitad de la región es dueña de la cincuentava parte.",
    },
    open: "Abrir la carta",
    bar: { start: "Empezá a leer", what: "Veintidós cartas", on: "Seguí leyendo", again: "Volvé a leerlo" },
    events: [
      { y: 2026, list: [{ u: "c1", when: "Diciembre", what: "Mario pasa la Navidad instalando la IA en la fábrica de su primo. Sale para el aeropuerto con la partida en la jugada seis." }] },
      { y: 2027, list: [
        { u: "c2", when: "Enero", what: "Una cotización que tardaba nueve días tarda cuarenta minutos. Los pedidos se duplican." },
        { u: "c3", when: "Marzo", what: "Las empresas grandes forman comités. Un banco compra cuatro mil licencias, y se abren doscientas once." },
        { u: "c4", when: "Abril", what: "Ocho mil rieles regresan de Austin. Lo que tenían mal estaba en el cuaderno del viejo encargado y en ningún otro lado." },
        { u: "c5", when: "Junio", what: "Mario entra al equipo de crecimiento de Anthropic en Ciudad de México. A su hermana le piden que escriba todo lo que hace en el trabajo." },
        { u: "c6", when: "Agosto", what: "Se vence la tregua de los aranceles y el trabajo se viene a México. La fábrica se endeuda por una prensa nueva. Alguien llama con una voz clonada." },
        { u: "c7", when: "Noviembre", what: "La sequía termina en huracán, con nueve millones de personas sin comida suficiente en Centroamérica. Dos presidentes se han ido antes de tiempo este año." },
      ] },
      { y: 2028, list: [
        { u: "c8", when: "Enero", what: "Enfrente abre una fábrica china que casi no tiene dónde estacionar. Trabaja de noche con la luz apagada." },
        { u: "c9", when: "Marzo", what: "Un ataque deja a los hospitales públicos de Costa Rica diecinueve días sin sistema. Van por las enfermeras pensionadas." },
        { u: "c10", when: "Mayo", what: "El gabinete nuevo sale de una sola pieza y no lleva rieles. Para el viejo, los de enfrente cobran un 31 por ciento menos." },
        { u: "c11", when: "Octubre", what: "Una constructora de centros de datos no paga los intereses. Las tecnológicas caen un tercio, y todo el mundo dice burbuja." },
        { u: "c12", when: "Noviembre", what: "El dólar pasa de 17,80 a 23,40 pesos. La fábrica despide a noventa personas." },
        { u: "c13", when: "Diciembre", what: "No revienta. Los edificios vacíos se venden a treinta centavos por dólar, y todos vuelven a firmar por menos." },
      ] },
      { y: 2029, list: [
        { u: "c14", when: "Febrero", what: "Quedan sesenta y uno. Los que cobran la cuota ofrecen un descuento, y preguntan si alguien necesita trabajo." },
        { u: "c15", when: "Mayo", what: "Un presidente de muy buenos videos quiere una lista de nombres. Anthropic dice que no. Otra más barata dice que sí." },
        { u: "c16", when: "Agosto", what: "La fábrica hace su último riel." },
        { u: "c17", when: "Noviembre", what: "Sale Mythos 8. Se le pueden dejar tres semanas de trabajo, por la décima parte, y vuelve la plata." },
      ] },
      { y: 2030, list: [
        { u: "c18", when: "Enero", what: "La fábrica sin luz se para, y nada de lo que tiene adentro sabe decir por qué. Mandan a llamar al viejo encargado." },
        { u: "c19", when: "Abril", what: "Todos la adoptan de golpe. Una aseguradora que tenía novecientas personas tiene cuarenta." },
        { u: "c20", when: "Julio", what: "En Zapopan los coches se manejan solos. Memo llama a las últimas ciento noventa personas que trabajaron con él." },
        { u: "c21", when: "Diciembre", what: "Mario compra la casa del abuelo en una mañana, entre dos reuniones, y no sabe decir por qué." },
      ] },
      { y: 2031, list: [{ u: "c22", when: "Marzo", what: "Las dos familias llegan a la casa. Al peón de madera le falta una casilla." }] },
    ],
    method: ["Las cifras de 2025 y 2026 son de otros. Los 31 mil millones de 2026 son estimación nuestra, a partir de los 18,8 mil millones de sus primeros nueve meses. De 2027 en adelante todo es nuestro, y el último capítulo del libro dice cómo llegamos ahí y qué tan probable nos parece.", "Nada de esto es consejo sobre plata."],
    sources: "Fuentes",
  },
};

/** Where the real figures are from, and the scenario the form is owed to. */
export const SOURCES: { name: string; of: Record<Lang, string>; url: string }[] = [
  { name: "Europe 2031", of: { en: "The scenario this one takes its form from", es: "El escenario del que este toma la forma" }, url: "https://europe2031.ai" },
  { name: "IMF, World Economic Outlook", of: { en: "GDP to 2026, and the path it expected", es: "PIB hasta 2026, y el camino que esperaba" }, url: "https://www.imf.org/external/datamapper/NGDPD@WEO" },
  { name: "CEPAL", of: { en: "Growth in 2025 and 2026", es: "Crecimiento de 2025 y 2026" }, url: "https://www.cepal.org/sites/default/files/infographic/files/onepager_bp2026.pdf" },
  { name: "World Inequality Report 2026", of: { en: "Who owned what in 2025", es: "De quién era qué en 2025" }, url: "https://wir2026.wid.world/www-site/uploads/2026/09/World_Inequality_Report_2026.pdf" },
  { name: "Silicon Data", of: { en: "Anthropic’s computing commitments, from its listing papers", es: "Los compromisos de cómputo de Anthropic, de sus papeles para la bolsa" }, url: "https://www.silicondata.com/blog/anthropic-s1-openai-compute-commitments" },
];

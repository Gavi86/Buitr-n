// Racha creativa: 4 modos diarios, calendario del mes, racha, récord, comodín semanal y premios.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const bestStreak = (markOf, first, today) => { let best = 0, run = 0; for (let day = first; day <= today; day++) { run = markOf(day) ? run + 1 : 0; best = Math.max(best, run); } return best; };

const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const PAL = [
  { ground: { light: "#FF5A36", dark: "#2B0F08" }, well: { light: "#E8431F", dark: "#1C0A05" }, ink: { light: "#1A0B05", dark: "#FFE8DF" }, gray: { light: "#1A0B05C7", dark: "#FFE8DFC7" }, accent: { light: "#1A0B05", dark: "#FF6B47" }, muted: { light: "#1A0B05B0", dark: "#FFE8DF99" } },
  { ground: { light: "#2B3FFF", dark: "#0B1236" }, well: { light: "#1F2FCC", dark: "#050A22" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFD0", dark: "#FFFFFFC0" }, accent: { light: "#FFE14D", dark: "#FFE14D" }, muted: { light: "#FFFFFFBF", dark: "#FFFFFF9E" } },
  { ground: { light: "#03642B", dark: "#01421A" }, well: { light: "#015122", dark: "#003011" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFC7", dark: "#FFFFFFB8" }, accent: { light: "#EFDD71", dark: "#EFDD71" }, muted: { light: "#FFFFFFBF", dark: "#FFFFFF9E" } },
  { ground: { light: "#F1EBDD", dark: "#161513" }, well: { light: "#E4DCC8", dark: "#22201C" }, ink: { light: "#14120F", dark: "#F1EBDD" }, gray: { light: "#14120FB8", dark: "#F1EBDDB8" }, accent: { light: "#C42B14", dark: "#FF6B47" }, muted: { light: "#14120FA6", dark: "#F1EBDD99" } }];
const L = { maxWidth: "infinity", frameAlign: "leading" };
const MODES = ["Reto creativo", "Desmonta la campaña", "Marketing aplicado", "Un paso hacia creativo"], SHORT = ["Reto", "Campaña", "Marketing", "Paso"], ICON = ["lightning", "magnifying-glass", "lightbulb", "flag"];
const RW = [[7, "Abstract", "Abstract + retos duros"], [30, "Libro Kleon", "Roba como un artista"], [60, "Guantes moto", "Guantes para la moto"], [90, "Ruta en moto", "Ruta en moto o cena"]];
const PLUS = ["", "", "Defiéndela en una frase.", "Ponle título y claim.", "Prepárala para un cliente real."];
const BRANDS = ["Ikea", "Spotify", "Decathlon", "Duolingo", "Renfe", "Cola Cao", "Netflix", "Mahou", "Zara", "Correos", "Red Bull", "Airbnb", "Mercadona", "Nintendo", "Casio", "Vans"];
const PROBLEMS = ["Nadie de 18 a 25 años la siente cercana", "Sus ventas caen cada verano", "Se percibe cara frente a la competencia", "Lanza un producto nuevo sin presupuesto", "La compran, pero nadie la recomienda", "Quiere ser parte de un momento nuevo del día", "Todos la conocen, nadie la echaría de menos", "Debe ganarse a quien nunca la ha probado", "Pierde clientes fieles ante marcas low cost", "Necesita que hablen de ella sin pagar medios"];
const CONS = ["Sin usar ni una palabra", "Presupuesto: 0 €", "Solo puede ocurrir en una calle", "Una sola imagen, nada más", "Debe caber en una pegatina", "Pensada para durar 24 horas", "Solo con objetos de oficina", "Que un niño de 8 años la entienda"];
const HARD = ["Sin palabras y con 0 € de presupuesto", "Una sola imagen y que la gente la complete", "Cabe en una pegatina y dura 24 horas", "Solo en una calle y sin redes sociales", "Para niños de 8 años y con 0 €", "Con objetos de oficina y sin palabras", "Que el público ponga la mitad de la idea", "Sin pantallas y medible con 1 número"];
// Campañas reales: [nombre, agencia, año, qué hicieron, insight, por qué funciona]
const CAMPS = [["Dove · Retratos", "Ogilvy Brasil", 2013, "Un retratista dibuja a mujeres según cómo se describen.", "Nos vemos peor de lo que nos ven.", "El contraste entre dos retratos lo demuestra sin explicarlo."],
  ["Volvo · Epic Split", "Forsman & Bodenfors", 2013, "Van Damme hace un spagat entre dos camiones en marcha.", "Se cree lo que se demuestra.", "Una hazaña real convierte la estabilidad en espectáculo."],
  ["BK · Whopper mohoso", "INGO y David", 2020, "Muestra su Whopper pudriéndose durante 34 días.", "Sin conservantes: lo bueno caduca.", "Convierte algo feo en la prueba del producto."],
  ["Always · Like a girl", "Leo Burnett", 2014, "Pregunta qué es correr o lanzar «como una niña».", "Un insulto cotidiano se puede girar.", "Cambia el sentido de una frase que todos usan."],
  ["Old Spice · The Man", "Wieden+Kennedy", 2010, "Un hombre en toalla habla a las que compran el gel.", "Quien compra el gel no siempre lo usa.", "Habla a quien compra, con humor y ritmo de viral."],
  ["Oreo · Apagón", "360i", 2013, "Tuit en el apagón de la Super Bowl: «aún puedes mojar».", "Estar ahí cuando pasa, no planificar.", "Un equipo listo para reaccionar en minutos."],
  ["Coca-Cola · Nombres", "Ogilvy Sydney", 2011, "Cambia el logo por nombres propios en las latas.", "Tu nombre convierte una lata en regalo.", "Personalizar da a cada persona un motivo para compartir."],
  ["Spotify · Wrapped", "Spotify", 2016, "Resumen anual con tus propios datos de escucha.", "La gente comparte lo que dice quién es.", "Convierte datos de uso en contenido que el usuario publica."],
  ["Cadbury · Gorila", "Fallon London", 2007, "Un gorila toca la batería con Phil Collins. Sin producto.", "Vendes un estado de ánimo, no chocolate.", "Asocia la emoción a la marca sin enseñar el producto."],
  ["Red Bull · Stratos", "Red Bull Media House", 2012, "Felix Baumgartner salta desde la estratosfera, en directo.", "La marca produce hazañas: da alas.", "Un evento propio genera la cobertura que se pagaría."],
  ["Apple · iPhone", "TBWA\\Media Arts Lab", 2015, "Fotos de usuarios en vallas y anuncios de todo el mundo.", "La gente es la mejor prueba del producto.", "Las fotos son la demostración y la campaña a la vez."],
  ["Guinness · Surfer", "BBH London", 1999, "Surfistas esperan la ola perfecta; la cerveza también tarda.", "Lo bueno se hace esperar.", "Convierte la espera de la pinta en virtud."]];
// Conceptos: [nombre, explicación, ejemplo real, pregunta, aplicación a KOMMO]
const CONCEPTS = [["Insight", "Verdad humana no dicha que explica un comportamiento.", "Dove «Real Beauty Sketches» (Ogilvy, 2013).", "¿Qué verdad no dicha tienen quienes van a un evento de marca?", "Diseña la activación desde esa verdad, no desde el producto."],
  ["Posicionamiento", "El lugar que ocupas en la mente del cliente frente a otras opciones.", "Avis: «We try harder» (DDB, 1962).", "¿Qué dos palabras quieres que asocien a KOMMO?", "Escríbelas en una frase antes de tu próxima propuesta."],
  ["Storytelling", "Una historia se recuerda y se cuenta; un dato, no.", "Apple «1984» (Chiat/Day, 1984).", "¿Qué historia contó el último evento que montasteis?", "Cierra cada evento con un momento que se pueda contar."],
  ["Brand equity", "El valor que la marca añade al producto en la mente del cliente.", "Coca-Cola frente a una cola de marca blanca.", "¿Por qué una marca pagaría más por vuestro evento que por otro?", "Lista 3 señales de valor que dejáis en cada cliente."],
  ["Earned media", "Visibilidad que se gana con una idea, sin pagar espacio.", "Oreo «Dunk in the Dark» (360i, 2013).", "¿Qué momento de tus eventos merece salir en las noticias?", "Diseña un momento pensado para que otros lo compartan."],
  ["Top of mind", "La primera marca que te viene a la mente en una categoría.", "Kleenex: la marca que nombra la categoría.", "Si piden «agencia de eventos de marca», ¿dónde sale KOMMO?", "Elige un territorio en el que ser la primera en que piensen."],
  ["Territorios de marca", "Las áreas de cultura donde una marca tiene derecho a hablar.", "Patagonia: naturaleza y activismo.", "¿De qué territorios puede hablar KOMMO con autoridad?", "Elige 2 territorios y dales un formato de evento propio."],
  ["Marketing experiencial", "El cliente vive la marca en lugar de ver un anuncio.", "Red Bull Stratos (2012).", "¿Qué sentirá el asistente en los primeros 5 minutos?", "Diseña el primer minuto del evento como si fuera un anuncio."],
  ["Branded content", "Contenido que la marca crea y la gente elige ver.", "The Lego Movie (2014).", "¿Qué contenido saldría de tus eventos sin parecer publicidad?", "Planifica una pieza que sobreviva al evento."],
  ["Diferenciación", "Ser distinto en algo que al cliente le importa.", "Volvo: la seguridad como territorio.", "¿En qué eres distinta y a quién le importa de verdad?", "Convierte esa diferencia en el primer slide de tu dossier."],
  ["Propuesta única", "Una promesa concreta que solo tú puedes hacer.", "M&M's: «se derrite en la boca, no en la mano».", "¿Cuál es la promesa de KOMMO en una frase verificable?", "Pruébala con 3 clientes y quédate con la que repitan."],
  ["Prueba social", "Confiamos en lo que otros ya han elegido.", "Las reseñas de TripAdvisor o Amazon.", "¿Qué prueba tienen tus clientes para elegir KOMMO?", "Recoge 3 testimonios con resultados tras cada evento."]];
const STEPS = [["Portfolio", "Resume en 5 líneas problema, idea y resultado de un proyecto."], ["Portfolio", "Elige tu mejor pieza de KOMMO y escribe qué reto resolvió."], ["Portfolio", "Quita el proyecto que menos te represente y anota por qué."], ["Portfolio", "Analiza 3 portfolios que admires: ¿qué hacen mejor que tú?"], ["Portfolio", "Graba 30 s contando tu mejor idea como si fuera un pitch."],
  ["Contactos", "Escribe a un creativo que admires: una frase y una pregunta."], ["Contactos", "Comenta con criterio un proyecto de un estudio que te guste."], ["Contactos", "Pide a un cliente de KOMMO un testimonio de dos líneas."], ["Contactos", "Propón un café de 15 min a alguien de una agencia creativa."], ["Contactos", "Sigue a 5 directores creativos y deja un comentario útil."],
  ["Candidaturas", "Guarda 3 agencias o marcas a las que postular este mes."], ["Candidaturas", "Adapta tu CV a un puesto creativo: arriba, tus 3 mejores logros."], ["Candidaturas", "Escribe el primer párrafo de una carta sin tópicos."], ["Candidaturas", "Lee una oferta de creativo junior y anota qué te falta."]];
const LEARN = [
  ["SCAMPER: sustituye, combina, adapta, modifica, elimina o invierte un elemento.", "Las restricciones empujan la creatividad: lo que no puedes usar te obliga a inventar.", "Antes de buscar ideas, vuelve al problema: ¿a quién le duele y por qué?", "Escribe 10 ideas malas antes de la buena: la cantidad destapa la calidad.", "Una buena idea se explica en una frase. Si no cabe, aún no está lista.", "Cruza dos mundos que no se tocan y mira qué chispa salta.", "Pregunta «¿y si hiciéramos lo contrario?»: invertir es un atajo."],
  ["Un insight es una verdad humana que nadie dice en voz alta, no un dato del producto.", "Fórmula: la gente cree X, siente Y, y la marca resuelve esa tensión.", "Las mejores campañas demuestran el beneficio en vez de afirmarlo.", "Busca la tensión: ¿qué quería la gente y qué se lo impedía?", "Test: ¿funcionaría igual con otra marca? Si sí, falta insight.", "El humor y la emoción abren la puerta; el insight es lo que se queda.", "Escribe el insight en 12 palabras: te obliga a afilar la idea."],
  ["Marketing experiencial: el producto se prueba viviéndolo, no leyendo un anuncio.", "Un evento bien hecho genera contenido que otros comparten por ti.", "Define 1 número antes del evento: así sabrás si funcionó.", "Cada punto de contacto del evento es una oportunidad de recordar la marca.", "El «earned media» se gana: se cuenta lo que sorprende, no lo que informa.", "Piensa en antes, durante y después: el evento es solo el centro.", "Menos asistentes con más emoción suele rendir más que una sala llena y fría."],
  ["Un portfolio es mejor con 5 proyectos pensados que con 15 a medias.", "Cuenta cada proyecto en 3 pasos: problema, idea y resultado.", "Los contactos se cultivan dando algo útil antes de pedir nada.", "Una candidatura corta y específica gana a una larga y genérica.", "Enseña tu proceso, no solo el resultado: demuestra cómo piensas.", "Un mensaje breve se responde: una frase, una pregunta, un enlace.", "Publicar algo pequeño cada semana pesa más que un gran proyecto al año."]];

const taskOf = (m, day, lv) => {
  if (m === 0) return { h: BRANDS[day % 16], a: PROBLEMS[(day * 3 + 1) % 10], b: (lv > 1 ? HARD : CONS)[(day * 5 + 2) % 8], x: PLUS[lv - 1] };
  if (m === 1) { const c = CAMPS[day % 12]; return { h: c[0], meta: c[1] + " · " + c[2], a: c[3], b: c[4], w: c[5] }; }
  if (m === 2) { const c = CONCEPTS[day % 12]; return { h: c[0], a: c[1], ex: c[2], q: c[3], k: c[4] }; }
  const c = STEPS[day % 14]; return { h: c[0], a: c[1] };
};
// Estado derivado: racha, récord, comodín (1 por semana, solo si ayer faltó y hoy o mañana sigues) y nivel (por días totales).
const calc = ctx => {
  const S = ctx.state, log = S.log, today = dayOf(ctx.now, ctx.timeZone), keys = Object.keys(log).map(Number).sort((a, b) => a - b), wk = d => weekOf(d, 1)[0], wild = new Set(), used = new Set(), first = keys.length ? keys[0] : today;
  for (let d = first + 1; d < today; d++) if (!log[d] && log[d - 1] && (log[d + 1] || d + 1 === today) && !used.has(wk(d))) { used.add(wk(d)); wild.add(d); }
  const markOf = d => (log[d] || wild.has(d) ? true : d === today ? undefined : false), total = keys.filter(k => log[k]).length;
  return { today, m: S.mode, log, wild, mask: log[today] || 0, cur: streak(markOf, today), best: bestStreak(markOf, first, today), wildUsed: used.has(wk(today)), rev: S.rev === today, total, lv: 1 + [7, 21, 45, 75].filter(x => total >= x).length };
};
const nextReward = best => RW.find(r => best < r[0]);

widget = {
  layout: 2,
  initialState: { mode: 0, log: {}, rev: 0, view: 0, mo: 0, got: {}, t0: 0 },
  refreshMinutes: 720,
  timeline: ctx => midnights(ctx.now),
  actions: {
    done(ctx) { const s = ctx.state, d = dayOf(ctx.now, ctx.timeZone), v = (s.log[d] || 0) ^ (1 << s.mode); if (v) s.log[d] = v; else delete s.log[d]; if (s.mode === 1 && v) s.rev = d; s.t0 = 0; },
    next(ctx) { ctx.state.mode = (ctx.state.mode + 1) % 4; },
    setMode(ctx, a) { ctx.state.mode = a.m; ctx.state.view = 0; },
    view(ctx, a) { ctx.state.view = a.v; },
    month(ctx, a) { ctx.state.mo = Math.min(0, Math.max(-24, (ctx.state.mo || 0) + a.d)); },
    enjoy(ctx, a) { const g = ctx.state.got || (ctx.state.got = {}); if (g[a.n]) delete g[a.n]; else g[a.n] = 1; },
    timerOn(ctx) { ctx.state.t0 = ctx.now; },
    timerOff(ctx) { ctx.state.t0 = 0; },
    reveal(ctx) { ctx.state.rev = dayOf(ctx.now, ctx.timeZone); },
  },
  leftOut: { small: ["reveal", "setMode", "view", "month", "enjoy", "timerOn", "timerOff"], medium: ["reveal", "setMode", "view", "month", "enjoy", "timerOn", "timerOff"] },
  render(ctx) {
    const f = ctx.family, S = ctx.state, c = calc(ctx), { today, m, log, wild, mask, cur, best, wildUsed, total, lv } = c, P = system(PAL[m]), { t, second } = P;
    const done = !!(mask & (1 << m)), tk = taskOf(m, today, lv), p = partsOf(today), got = S.got || {}, big = f === "extraLarge" || f === "extraWide", hit = done ? RW.find(r => r[0] === cur) : null, nr = nextReward(best), mo = S.mo || 0;
    const root = { ...P.root, align: "leading", spacing: 0 }, gp = big ? 4 : 6, gap = () => Spacer({ minLength: gp });
    const on = (s, font, w, o = {}) => t(s, font, w, { color: P.ground, ...L, ...o }), blk = (...kids) => VStack({ align: "leading", spacing: 4, maxWidth: "infinity", padding: 12, background: P.accent, cornerRadius: 16 }, kids);
    const ck = (id, h, ...kids) => VStack({ align: "leading", spacing: 6, maxWidth: "infinity", height: h, frameAlign: "topLeading", id: "c" + m + (done ? "d" : "") + (c.rev ? "r" : "") + id, transition: "push:trailing", animation: { curve: "snappy" } }, kids);
    // Calendario del mes (con histórico: ‹ › para volver a meses anteriores)
    const mi = p.year * 12 + p.month - 1 + mo, my = Math.floor(mi / 12), mm = mi % 12 + 1, dim = partsOf(dayAt(my, mm + 1, 0)).n;
    const cells = [].concat(...monthGrid(my, mm, 1)); while (cells.length < 42) cells.push({ inMonth: false });
    const mcount = cells.filter(x => x.inMonth && log[x.day]).length, pct = Math.round(100 * mcount / (mo ? dim : p.n)), mlabel = sayDay(dayAt(my, mm, 1), ctx.locale, mo ? { month: "long", year: "numeric" } : { month: "long" });
    const cal = k => Dots({ data: cells.map(x => (!x.inMonth ? null : log[x.day] ? 1 : wild.has(x.day) ? 0.5 : 0)), columns: 7, gap: 0.3, color: P.accent, today: mo ? undefined : cells.findIndex(x => x.day === today), width: 8.8 * k, height: 7.5 * k, label: "Calendario de " + mlabel + ": " + mcount + " días cumplidos" });
    const navBtn = d => Button({ action: "month", args: { d } }, Icon(d < 0 ? "caret-left" : "caret-right", { font: 17, color: P.ink, width: 32, height: 32, label: d < 0 ? "Mes anterior" : "Mes siguiente", hidden: d > 0 && mo >= 0 }));
    const pend = RW.find(r => best >= r[0] && !got[r[0]]), focus = pend ? "Disfruta: " + pend[1] : nr ? (nr[0] - cur) + " d → " + nr[1] : "Todo disfrutado";
    const rchips = HStack({ spacing: 8, maxWidth: "infinity" }, RW.map(r => { const ok = best >= r[0], en = !!got[r[0]], act = ok && !en, ink = act ? P.ground : P.ink, inner = HStack({ spacing: 6, height: big ? 32 : 36, maxWidth: "infinity", cornerRadius: 12, background: act ? P.accent : { color: P.ink, opacity: ok ? 0.14 : 0.06 } }, Icon(en ? "check-circle" : ok ? "gift" : "lock", { font: 17, color: ok ? ink : P.gray, label: (en ? "Disfrutado: " : ok ? "Conseguido, toca al disfrutarlo: " : "Bloqueado: ") + r[2], ...(ok ? { style: "fill" } : {}) }), t(r[0], 15, "semibold", { color: ok ? ink : P.gray })); return ok ? Button({ action: "enjoy", args: { n: r[0] } }, inner) : inner; }));
    const stats = VStack({ align: "leading", spacing: 4, maxWidth: "infinity" },
      HStack({ align: "baseline", spacing: 6, maxWidth: "infinity" }, t(cur, 34, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6 }), second(cur === 1 ? "día de racha" : "días de racha", 15, L)),
      second("Récord " + best + " · Total " + total, 15, L), second("Nivel " + lv + " · Mes " + pct + "%", 15, L),
      HStack({ spacing: 6, maxWidth: "infinity" }, Icon(wildUsed ? "shield-slash" : "shield-check", { font: 17, color: wildUsed ? P.gray : P.accent, label: wildUsed ? "Comodín usado esta semana, vuelve el lunes" : "Comodín disponible" }), second(wildUsed ? "Comodín: vuelve lun" : "Comodín disponible", 15, L)));
    const racha = () => VStack({ align: "leading", spacing: gp, maxWidth: "infinity" }, HStack({ spacing: 4, height: 32, maxWidth: "infinity" }, navBtn(-1), t(mlabel[0].toUpperCase() + mlabel.slice(1), 15, "semibold", { textAlign: "center", maxWidth: "infinity" }), navBtn(1)),
      HStack({ spacing: 14, align: "top", maxWidth: "infinity" }, stats, cal(f === "extraWide" ? 13 : 9)), rchips, t(focus, 15, "semibold", L));
    const rlist = rh => VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, RW.map(r => { const ok = best >= r[0]; return HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, Icon(got[r[0]] ? "check-circle" : ok ? "gift" : "lock", { font: 17, color: ok ? P.accent : P.gray, label: ok ? "Conseguido" : "Bloqueado", ...(ok ? { style: "fill" } : {}) }), t(r[2], 15, ok ? "semibold" : "regular", { color: ok ? P.ink : P.gray, ...L }), second(r[0] + " días", 13, { fixedSize: true })); }));
    // Pestañas de modo: pulsar salta directo al modo. Un punto de "hecho" aparece junto al icono.
    const chips = HStack({ spacing: 8, maxWidth: "infinity" }, [0, 1, 2, 3].map(i => { const sel = i === m, dn = !!(mask & (1 << i)), col = sel ? P.ground : P.ink; return Button({ action: "setMode", args: { m: i } }, HStack({ spacing: 2, height: big ? 32 : 36, maxWidth: "infinity", cornerRadius: 12, background: sel ? P.ink : { color: P.ink, opacity: 0.14 } }, Icon(ICON[i], { font: 17, color: col, label: MODES[i] + (sel ? ", seleccionado" : "") + (dn ? ", hecho" : ""), ...(sel ? { style: "fill" } : {}) }), dn ? Icon("check", { font: 17, weight: "bold", color: col, effect: { value: mask } }) : null)); }));
    const doneBtn = (h, o = {}) => (done ? P.quiet("Deshacer", "done", undefined, { icon: "arrow-bend-up-left", height: h, maxWidth: "infinity", ...o }) : P.main("Hecho", "done", undefined, { icon: "check", height: h, maxWidth: "infinity", ...o }));
    const nextIcon = k => Button({ action: "next" }, Icon("arrows-clockwise", { label: "Cambiar modo", font: 17, color: P.ink, width: k, height: k, border: { color: { color: P.ink, opacity: 0.3 }, width: 1 }, cornerRadius: k / 2 }));
    const bh = f === "extraLarge" ? 36 : 40, bar = HStack({ spacing: 8, maxWidth: "infinity" }, doneBtn(bh), big ? null : S.view === 1 ? P.quiet("Hoy", "view", { v: 0 }, { icon: "arrow-left", height: bh, width: 100 }) : P.quiet("Racha", "view", { v: 1 }, { icon: "calendar-blank", height: bh, width: 100 }));
    // Entrenamiento de hoy
    const running = S.t0 > 0 && ctx.now < S.t0 + 600000;
    const timer = running ? Button({ action: "timerOff" }, HStack({ spacing: 6, height: 36, padding: { horizontal: 12 }, background: P.accent, clip: "capsule" }, Icon("stop", { font: 17, color: P.ground, label: "Parar el temporizador" }), Text({ timerInterval: [S.t0, S.t0 + 600000], countsDown: true, font: 17, weight: "semibold", color: P.ground, monospacedDigit: true, fixedSize: true }))) : P.quiet("10 min", "timerOn", undefined, { icon: "play", height: 36 });
    const n3 = Object.keys(log).filter(k => log[k] & 8).length, w3 = weekOf(today, 1).filter(d => log[d] & 8).length;
    const hoy = hgt => {
      if (done) return ck("", hgt, HStack({ align: "baseline", spacing: 6, maxWidth: "infinity" }, t(cur, 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6 }), second(cur === 1 ? "día de racha" : "días de racha", 15, L)),
        blk(HStack({ spacing: 6, maxWidth: "infinity" }, Icon(hit ? "gift" : "lock-open", { font: 17, color: P.ground, effect: { value: cur } }), on(hit ? "¡Premio! " + hit[2] : "Desbloqueado para aprender", 15, "semibold")), on(LEARN[m][today % 7], 20, "bold", { lineLimit: 4 })));
      if (m === 0) return ck("", hgt, HStack({ spacing: 8, align: "center", maxWidth: "infinity" }, t(tk.h, 34, "bold", { minScale: 0.6, ...L }), timer), VStack({ align: "leading", spacing: 4, maxWidth: "infinity" }, second("Problema", 15, L), t(tk.a, 15, "regular", { lineLimit: 2, ...L })),
        blk(on("Restricción · nivel " + lv, 15, "regular"), on(tk.b, 17, "bold", { lineLimit: 2 }), tk.x ? on(tk.x, 15, "regular") : null));
      if (m === 1) return ck("", hgt, t(tk.h, 28, "bold", { minScale: 0.6, ...L }), second(tk.meta, 13, L), t(tk.a, 15, "regular", { lineLimit: 2, ...L }),
        c.rev ? blk(on(tk.b, 17, "bold", { lineLimit: 2 }), on(tk.w, 15, "regular", { lineLimit: 2 })) : blk(on("¿Cuál es el insight?", 20, "bold"), on("Piénsalo y toca para comprobarlo", 15, "regular"), Button({ action: "reveal" }, HStack({ spacing: 6, height: 36, padding: { horizontal: 14 }, background: P.ground, clip: "capsule" }, Icon("eye", { font: 17, color: P.accent }), t("Revelar", 15, "semibold", { color: P.accent })))));
      if (m === 2) return c.rev ? ck("", hgt, t(tk.h, 28, "bold", { minScale: 0.6, ...L }), t(tk.q, 17, "semibold", { lineLimit: 3, ...L }), blk(on("Para KOMMO", 13, "regular"), on(tk.k, 20, "bold", { lineLimit: 3 })))
        : ck("", hgt, t(tk.h, 28, "bold", { minScale: 0.6, ...L }), second(tk.a, 15, { lineLimit: 2, ...L }), t("Ej.: " + tk.ex, 13, "regular", { color: P.accent, lineLimit: 2, ...L }), t(tk.q, 17, "semibold", { lineLimit: 3, ...L }), P.quiet("Aplicar a KOMMO", "reveal", undefined, { icon: "arrow-right", height: 36 }));
      return ck("", hgt, t(tk.h, 34, "bold", L), t(tk.a, 20, "semibold", { lineLimit: 3, ...L }), blk(on("Paso nº " + (n3 + 1), 28, "bold"), on(w3 + (w3 === 1 ? " paso" : " pasos") + " esta semana", 15, "regular")));
    };
    if (f === "small") return VStack({ ...root, spacing: 2 }, second(SHORT[m] + " " + (m + 1) + "/4", 15), HStack({ align: "baseline", spacing: 4, maxWidth: "infinity" }, t(cur, 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6 }), second(cur === 1 ? "día" : "días", 15)), Spacer({ minLength: 0 }),
      HStack({ spacing: 4, maxWidth: "infinity" }, done ? P.quiet("Deshacer", "done", undefined, { font: 13, height: 36, padding: { horizontal: 8 }, maxWidth: "infinity" }) : P.main("Hecho", "done", undefined, { height: 36, padding: { horizontal: 8 }, maxWidth: "infinity" }), nextIcon(32)));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "top" },
      VStack({ align: "leading", spacing: 4, width: 96 }, second("Racha", 15, L), t(cur, 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6, ...L }), second("Récord " + best, 15, L),
        Dots({ data: weekOf(today, 1).map(d => (log[d] ? 1 : wild.has(d) ? 0.5 : 0)), columns: 7, gap: 0.3, color: P.accent, today: p.weekday ? p.weekday - 1 : 6, width: 96, height: 11, label: "Esta semana" })),
      VStack({ align: "leading", spacing: 4, maxWidth: "infinity", maxHeight: "infinity" }, m === 3 ? t(tk.h + ": " + tk.a, 13, "semibold", { lineLimit: 4, ...L }) : second(MODES[m], 15, L), m === 3 ? null : t(tk.h, 17, "bold", { lineLimit: 2, ...L }), Spacer({ minLength: 0 }), HStack({ spacing: 8, maxWidth: "infinity" }, doneBtn(40), nextIcon(40))));
    if (f === "extraWide") return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, chips, gap(), hoy(226), gap(), bar),
      VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, racha(), gap(), rlist(22)));
    if (f === "extraLarge") return VStack(root, chips, gap(), hoy(222), gap(), racha(), gap(), bar);
    return VStack(root, chips, gap(), S.view === 1 ? racha() : hoy(226), gap(), bar);
  },
  lockScreen: {
    circular: ctx => { const c = calc(ctx), nr = nextReward(c.best) || RW[3]; return Gauge({ value: Math.min(c.cur, nr[0]), max: nr[0], valueLabel: String(c.cur), label: "Racha", style: "circularCapacity" }); },
    rectangular: ctx => { const c = calc(ctx), nr = nextReward(c.best) || RW[3], n = [0, 1, 2, 3].filter(i => c.mask & (1 << i)).length; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Racha " + c.cur + (c.cur === 1 ? " día" : " días"), { font: 15, weight: "semibold", lineLimit: 1 }), Text("Récord " + c.best + " · hoy " + n + "/4", { font: 15, lineLimit: 1 }), Progress({ value: Math.min(c.cur, nr[0]), total: nr[0] })); },
    inline: ctx => { const c = calc(ctx); return Text("Racha " + c.cur + " · récord " + c.best, { lineLimit: 1 }); },
  },
  extraWide: ctx => widget.render(ctx),
};

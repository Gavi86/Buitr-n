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

const system = ({ ground = "#000000", well = "#212125", ink = "#FFFFFF", gray = "#FFFFFFA6", accent = ink, muted = "#FFFFFF66" } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const BLACK = "#000000", WELL = "#212125", PAPER = "#F2EDE3";
const PAL = [{ accent: "#FF5A1F", tint: "#1E0B03" }, { accent: "#4D7CFF", tint: "#050B26" }, { accent: "#C6F135", tint: "#0D1404" }, { accent: "#FF4F93", tint: "#200715" }];
const L = { maxWidth: "infinity", frameAlign: "leading" };
const MODES = ["Reto creativo", "Desmonta la campaña", "Marketing aplicado", "Un paso hacia creativo"], SHORT = ["Reto", "Campaña", "Marketing", "Paso"], ICON = ["lightning", "magnifying-glass", "lightbulb", "flag"];
const RW = [[7, "Abstract", "Abstract + retos duros"], [30, "Libro Kleon", "Roba como un artista"], [60, "Guantes moto", "Guantes para la moto"], [90, "Ruta en moto", "Ruta en moto o cena"]];
const PLUS = ["", "", "Defiéndela en una frase.", "Ponle título y claim.", "Prepárala para un cliente real."];
const BRANDS = ["Ikea", "Spotify", "Decathlon", "Duolingo", "Renfe", "Cola Cao", "Netflix", "Mahou", "Zara", "Correos", "Red Bull", "Airbnb", "Mercadona", "Nintendo", "Casio", "Vans"];
const PROBLEMS = ["Nadie de 18 a 25 años la siente cercana", "Sus ventas caen cada verano", "Se percibe cara frente a la competencia", "Lanza un producto nuevo sin presupuesto", "La compran, pero nadie la recomienda", "Quiere ser parte de un momento nuevo del día", "Todos la conocen, nadie la echaría de menos", "Debe ganarse a quien nunca la ha probado", "Pierde clientes fieles ante marcas low cost", "Necesita que hablen de ella sin pagar medios"];
const CONS = ["Sin usar ni una palabra", "Presupuesto: 0 €", "Solo puede ocurrir en una calle", "Una sola imagen, nada más", "Debe caber en una pegatina", "Pensada para durar 24 horas", "Solo con objetos de oficina", "Que un niño de 8 años la entienda"];
const HARD = ["Sin palabras y a 0 €", "Una imagen que el público completa", "Cabe en una pegatina, 24 h", "En una calle y sin redes", "Para niños de 8 años y a 0 €", "Con objetos de oficina", "El público pone la mitad", "Sin pantallas y medible"];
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
// Conceptos: [nombre, explicación, ejemplo real, pregunta para pensar, ejercicio de 2 minutos]
const CONCEPTS = [["Insight", "Verdad humana no dicha tras un comportamiento.", "Dove «Real Beauty Sketches» (Ogilvy, 2013).", "¿Qué verdad no dicha hay tras algo que compras sin pensar?", "Escribe ese insight en 12 palabras."],
  ["Posicionamiento", "El lugar que ocupas en la mente del cliente.", "Avis: «We try harder» (DDB, 1962).", "¿Qué dos palabras asocias a tu marca favorita?", "Resume su posicionamiento en una sola frase."],
  ["Storytelling", "Una historia se recuerda y se cuenta; un dato, no.", "Apple «1984» (Chiat/Day, 1984).", "¿Qué anuncio recuerdas entero y qué historia contaba?", "Cuenta una marca que te guste en 3 frases."],
  ["Brand equity", "El valor que la marca suma al producto.", "Coca-Cola frente a una cola de marca blanca.", "¿Por qué pagarías más por una marca que por otra igual?", "Anota 3 señales de valor de esa marca."],
  ["Earned media", "Visibilidad que se gana con una idea, sin pagar espacio.", "Oreo «Dunk in the Dark» (360i, 2013).", "¿Qué acción de una marca has visto en las noticias?", "Imagina una acción pequeña que otros contarían gratis."],
  ["Top of mind", "La primera marca que te viene a la mente en una categoría.", "Kleenex: la marca que nombra la categoría.", "Si piensas en «zapatillas», ¿qué marca sale primero?", "Apunta qué hizo esa marca para ganarse ese lugar."],
  ["Territorios de marca", "Temas de cultura donde la marca puede hablar.", "Patagonia: naturaleza y activismo.", "¿De qué temas puede hablar con autoridad tu marca favorita?", "Elige 2 territorios para una marca y dales un formato."],
  ["Marketing experiencial", "El cliente vive la marca en lugar de ver un anuncio.", "Red Bull Stratos (2012).", "¿Qué experiencia de marca has vivido y aún recuerdas?", "Diseña los primeros 5 minutos de una experiencia."],
  ["Branded content", "Contenido que la marca crea y la gente elige ver.", "The Lego Movie (2014).", "¿Qué contenido de marca has visto por gusto, no por obligación?", "Plantea una pieza que verían sin saber que es de marca."],
  ["Diferenciación", "Ser distinto en algo que al cliente le importa.", "Volvo: la seguridad como territorio.", "¿En qué se distingue una marca que admiras de sus rivales?", "Resume esa diferencia en cinco palabras."],
  ["Propuesta única", "Una promesa concreta que solo tú puedes hacer.", "M&M's: «se derrite en la boca, no en la mano».", "¿Qué promesa concreta recuerdas de algún anuncio?", "Escribe una promesa verificable para cualquier producto."],
  ["Prueba social", "Confiamos en lo que otros ya han elegido.", "Las reseñas de TripAdvisor o Amazon.", "¿Qué te convenció la última vez que elegiste por opiniones?", "Escribe 3 reseñas que convencerían a un escéptico."]];
const STEPS = [["Portfolio", "Cuenta un proyecto en 5 líneas: reto, idea, resultado."], ["Portfolio", "Elige tu mejor pieza y di qué reto resolvió."], ["Portfolio", "Descarta el proyecto que menos te represente."], ["Portfolio", "Analiza 3 portfolios que admires: ¿qué hacen mejor?"], ["Portfolio", "Graba 30 s contando tu mejor idea como un pitch."],
  ["Contactos", "Escribe a un creativo que admires: frase y pregunta."], ["Contactos", "Comenta con criterio un proyecto de un estudio."], ["Contactos", "Pide a alguien con quien trabajaste un testimonio breve."], ["Contactos", "Propón un café de 15 min a alguien de una agencia."], ["Contactos", "Sigue a 5 directores creativos y comenta uno."],
  ["Candidaturas", "Guarda 3 agencias o marcas a las que postular."], ["Candidaturas", "Adapta tu CV: arriba, tus 3 logros más creativos."], ["Candidaturas", "Escribe el primer párrafo de una carta sin tópicos."], ["Candidaturas", "Lee una oferta de creativo junior: ¿qué te falta?"]];
const LEARN = [
  ["SCAMPER: sustituye, combina, adapta, modifica, elimina o invierte un elemento.", "Las restricciones empujan la creatividad: lo que no puedes usar te obliga a inventar.", "Antes de buscar ideas, vuelve al problema: ¿a quién le duele y por qué?", "Escribe 10 ideas malas antes de la buena: la cantidad destapa la calidad.", "Una buena idea se explica en una frase. Si no cabe, aún no está lista.", "Cruza dos mundos que no se tocan y mira qué chispa salta.", "Pregunta «¿y si hiciéramos lo contrario?»: invertir es un atajo."],
  ["Un insight es una verdad humana que nadie dice en voz alta, no un dato del producto.", "Fórmula: la gente cree X, siente Y, y la marca resuelve esa tensión.", "Las mejores campañas demuestran el beneficio en vez de afirmarlo.", "Busca la tensión: ¿qué quería la gente y qué se lo impedía?", "Test: ¿funcionaría igual con otra marca? Si sí, falta insight.", "El humor y la emoción abren la puerta; el insight es lo que se queda.", "Escribe el insight en 12 palabras: te obliga a afilar la idea."],
  ["Marketing experiencial: el producto se prueba viviéndolo, no leyendo un anuncio.", "Una experiencia memorable genera contenido que otros comparten por ti.", "Define 1 número antes de lanzar una acción: así sabrás si funcionó.", "Cada punto de contacto con la marca es una oportunidad de recordarla.", "El «earned media» se gana: se cuenta lo que sorprende, no lo que informa.", "Piensa en antes, durante y después: la acción es solo el centro.", "Menos gente con más emoción suele rendir más que mucha gente y frío."],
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

const DAYL = 43;
// Ruta de premios: una carretera con curvas; u va de 0 a 1 (0 a 90 días).
const road = (u, w, h) => [18 + (w - 36) * u, h * 0.56 - h * 0.3 * u + h * 0.17 * Math.sin(u * 6.2)];
const mix = (hex, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");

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
  leftOut: { large: ["next", "timerOff", "timerOn"], extraLarge: ["next", "month", "timerOff", "timerOn"], small: ["reveal", "setMode", "view", "month", "enjoy", "timerOn", "timerOff"], medium: ["reveal", "setMode", "view", "month", "enjoy", "timerOn", "timerOff"] },
  render(ctx) {
    const f = ctx.family, S = ctx.state, c = calc(ctx), { today, m, log, wild, mask, cur, best, total, lv } = c, P = system(PAL[m]), { t, second } = P, A = PAL[m].accent;
    const done = !!(mask & (1 << m)), tk = taskOf(m, today, lv), p = partsOf(today), got = S.got || {}, big = f === "extraLarge" || f === "extraWide", hit = done ? RW.find(r => r[0] === cur) : null, nr = nextReward(best), mo = S.mo || 0, view = S.view || 0;
    const root = { ...P.root, containerBackground: { linear: [BLACK, PAL[m].tint], from: "top", to: "bottom" }, align: "leading", spacing: 0 }, gp = big ? 4 : 6, gap = () => Spacer({ minLength: gp }), W = 302;
    const s28 = f === "extraWide" ? 20 : 28, on = (s, font, w, o = {}) => t(s, font, w, { color: BLACK, ...L, ...o });
    const lab = (s, color = A, o = {}) => t(String(s).toUpperCase(), 13, "bold", { color, tracking: 1, minScale: 0.7, ...L, ...o });
    const ck = (id, h, ...kids) => VStack({ align: "leading", spacing: 6, maxWidth: "infinity", height: h, frameAlign: "topLeading", id: "c" + m + view + (done ? "d" : "") + (c.rev ? "r" : "") + id, transition: "push:trailing", animation: { curve: "snappy" } }, kids);
    // Barra superior: cuatro modos con su icono y color, y la racha (abre el calendario)
    const top = HStack({ spacing: 8, height: 40, maxWidth: "infinity" }, [0, 1, 2, 3].map(i => { const sel = i === m, dn = !!(mask & (1 << i)), ac = PAL[i].accent;
      return Button({ action: "setMode", args: { m: i } }, ZStack({ width: 40, height: 40, label: MODES[i] + (sel ? ", seleccionado" : "") + (dn ? ", hecho" : "") }, Circle({ fill: sel ? ac : WELL, width: 40, height: 40 }), sel ? null : Circle({ stroke: dn ? ac : { color: "#FFFFFF", opacity: 0.2 }, lineWidth: 2, width: 38, height: 38 }),
        dn ? Icon("check", { font: 17, weight: "bold", color: sel ? BLACK : ac, effect: { value: mask } }) : Icon(ICON[i], { font: 17, weight: sel ? "bold" : "regular", color: sel ? BLACK : "#FFFFFFB3" }))); }), Spacer(),
      Button({ action: "view", args: { v: view === 1 ? 0 : 1 } }, HStack({ spacing: 6, height: 40, padding: { leading: 14, trailing: 18 }, background: WELL, border: { color: A, width: 1.5 }, cornerRadius: 20, label: "Racha de " + cur + " días" }, Icon("fire", { font: 17, style: "fill", color: A }), t(cur, 20, "bold", { contentTransition: "numericText" }))));
    const doneBtn = (h, o = {}) => (done ? P.quiet("Deshacer", "done", undefined, { icon: "arrow-bend-up-left", height: h, maxWidth: "infinity", ...o }) : P.main("Hecho", "done", undefined, { icon: "check", height: h, maxWidth: "infinity", ...o }));
    const vbtn = (v, icon, label, h) => Button({ action: "view", args: { v: view === v ? 0 : v } }, Icon(icon, { font: 17, color: view === v ? BLACK : "#FFFFFF", width: h, height: h, background: view === v ? A : "#2A2A2E", clip: "circle", label: label + (view === v ? ", seleccionado" : "") }));
    const bh = f === "extraLarge" ? 36 : 40, bar = HStack({ spacing: 8, maxWidth: "infinity" }, doneBtn(bh), big ? null : [vbtn(1, "calendar-blank", "Calendario", bh), vbtn(2, "motorcycle", "Ruta de premios", bh)]);
    // ---------- Entrenamiento de hoy: un cartel distinto por modo ----------
    const running = S.t0 > 0 && ctx.now < S.t0 + 600000;
    const timer = Button({ action: running ? "timerOff" : "timerOn" }, VStack({ spacing: 0, align: "center" }, ZStack({ width: 44, height: 44 }, running ? Progress({ timerInterval: [S.t0, S.t0 + 600000], style: "circular", tint: A, width: 40, height: 40 }) : Circle({ fill: A, width: 40, height: 40 }),
      Icon(running ? "stop" : "play", { font: 17, style: "fill", color: running ? A : BLACK, label: running ? "Temporizador en marcha" : "Temporizador de 10 minutos" })), t(running ? "Parar" : "10 min", 13, "semibold", { width: 56, textAlign: "center", color: P.gray })));
    const n3 = Object.keys(log).filter(k => log[k] & 8).length;
    const hoy = hgt => {
      if (done) return ck("", hgt, HStack({ spacing: 8, align: "center", maxWidth: "infinity" }, VStack({ align: "leading", spacing: 0 }, t(cur, 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6 }), second(cur === 1 ? "día de racha" : "días de racha", 15)), Spacer(), HStack({ rotation: -8, padding: { horizontal: 14, vertical: 6 }, border: { color: A, width: 3 }, cornerRadius: 10, fixedSize: true }, t("¡HECHO!", s28, "bold", { color: A, effect: { value: cur } }))),
        VStack({ align: "leading", spacing: 8, maxWidth: "infinity", padding: 14, background: WELL, cornerRadius: 16 }, lab(hit ? "¡Premio! " + hit[2] : "Para aprender"), t(LEARN[m][today % 7], 17, "bold", { lineLimit: 5, ...L })));
      if (m === 0) { const bf = lv >= 3 || tk.h.length > 7 ? 34 : 48; return ck("", hgt, HStack({ spacing: 8, align: "center", maxWidth: "infinity" }, VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, lab("Reto · 10 min"), t(tk.h, bf, "bold", { minScale: 0.6, ...L })), timer),
        VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, lab("Problema", P.gray), t(tk.a, 15, "regular", { lineLimit: 2, ...L })), Spacer({ minLength: 0 }),
        VStack({ align: "leading", spacing: 4, maxWidth: "infinity", padding: 12, background: A, cornerRadius: 16 }, HStack({ maxWidth: "infinity" }, lab("Restricción", BLACK), Dots({ data: Array.from({ length: 5 }, (_, i) => (i < lv ? 1 : 0)), columns: 5, gap: 0.4, color: BLACK, empty: { color: BLACK, opacity: 0.22 }, width: 50, height: 8, label: "Nivel " + lv })), on(tk.b, tk.x || tk.b.length > 26 ? 17 : 20, "bold", { lineLimit: 2 }), tk.x ? on(tk.x, 15, "regular", { opacity: 0.8 }) : null)); }
      if (m === 1) return c.rev ? ck("", hgt, lab(tk.meta), t(tk.h, tk.h.length > 14 ? s28 : 34, "bold", { minScale: 0.6, ...L }), Spacer({ minLength: 0 }),
          VStack({ align: "leading", spacing: 6, maxWidth: "infinity", padding: 14, background: PAPER, cornerRadius: 16 }, lab("Insight", "#00000099"), t(tk.b, 20, "bold", { color: BLACK, lineLimit: 2, ...L }), t(tk.w, 13, "regular", { color: "#000000B3", lineLimit: 2, ...L })))
        : ck("", hgt, lab(tk.meta), t(tk.h, tk.h.length > 14 ? s28 : 34, "bold", { minScale: 0.6, ...L }), t(tk.a, 15, "regular", { color: P.gray, lineLimit: 2, ...L }), Spacer({ minLength: 0 }), lab("¿Cuál es el insight?", P.gray),
          Button({ action: "reveal" }, ZStack({ maxWidth: "infinity", height: 76, background: PAPER, cornerRadius: 14, label: "Revelar el insight" }, VStack({ align: "leading", spacing: 6, maxWidth: "infinity", padding: { leading: 14, trailing: 14 } }, Rectangle({ fill: BLACK, height: 13, maxWidth: "infinity" }), Rectangle({ fill: BLACK, height: 13, width: 200 }), Rectangle({ fill: BLACK, height: 13, width: 120 })),
            HStack({ spacing: 6, rotation: -3, padding: { horizontal: 14, vertical: 7 }, background: A, clip: "capsule", fixedSize: true, offset: { x: 60, y: 10 } }, Icon("eye", { font: 17, weight: "bold", color: BLACK }), t("Revelar", 15, "bold", { color: BLACK })))));
      if (m === 2) { const nm = tk.h.length > 14 ? 20 : s28, head = HStack({ spacing: 12, align: "center", maxWidth: "infinity" }, ZStack({ width: 48, height: 48 }, Circle({ stroke: A, lineWidth: 2, width: 46, height: 46 }), t(tk.h[0], s28, "bold", { color: A })), VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, lab("Concepto"), t(tk.h, nm, "bold", { lineLimit: 2, minScale: 0.7, ...L })));
        return c.rev ? ck("", hgt, head, t(tk.q, 15, "regular", { color: P.gray, lineLimit: 2, ...L }), Spacer({ minLength: 0 }), VStack({ align: "leading", spacing: 6, maxWidth: "infinity", padding: 14, background: A, cornerRadius: 16 }, lab("Ponlo a prueba · 2 min", BLACK), on(tk.k, tk.k.length > 44 ? 17 : 20, "bold", { lineLimit: 3 })))
          : ck("", hgt, head, t(tk.a, 15, "regular", { color: P.gray, lineLimit: 2, ...L }), t("Ej.: " + tk.ex, 13, "regular", { color: A, lineLimit: 2, ...L }), Spacer({ minLength: 0 }), t(tk.q, 17, "bold", { lineLimit: 2, ...L }), P.quiet("Ponlo a prueba", "reveal", undefined, { icon: "arrow-right", height: 36, border: { color: A, width: 1.5 }, color: A })); }
      const cats = [["Portfolio", "Portfolio"], ["Contactos", "Contactos"], ["Candidaturas", "Empleo"]];
      return ck("", hgt, HStack({ align: "center", maxWidth: "infinity" }, VStack({ align: "leading", spacing: 0 }, lab("Un paso al día"), t("Paso " + (n3 + 1), s28, "bold")), Spacer(), Dots({ data: weekOf(today, 1).map(d => (log[d] & 8 ? 1 : 0)), columns: 7, gap: 0.35, color: A, today: p.weekday ? p.weekday - 1 : 6, width: 98, height: 12, label: "Pasos de esta semana" })),
        ZStack({ align: "topLeading", maxWidth: "infinity", height: 124 }, VStack({ align: "leading", spacing: 0, maxWidth: "infinity", height: 124, padding: { top: 14, leading: 16, trailing: 16, bottom: 12 }, background: PAPER, cornerRadius: 16 }, HStack({ spacing: 8 }, Circle({ fill: A, width: 12, height: 12 }), t(tk.h, 20, "bold", { color: BLACK })), Spacer({ minLength: 12 }), on(tk.a, 15, "semibold", { lineLimit: 3 })),
          Path({ d: [["M", 0, 0.5], ["L", 1, 0.5]], width: W - 56, height: 2, stroke: { color: BLACK, opacity: 0.3 }, lineWidth: 2, dash: [6, 6], offset: { x: 28, y: 45 } }), Circle({ fill: mix(PAL[m].tint, 0.4), width: 18, height: 18, offset: { x: -9, y: 36 } }), Circle({ fill: mix(PAL[m].tint, 0.4), width: 18, height: 18, offset: { x: W - 9, y: 36 } })),
        HStack({ spacing: 12, maxWidth: "infinity" }, cats.map(k => VStack({ spacing: 4, maxWidth: "infinity" }, HStack({ spacing: 4, height: 24, maxWidth: "infinity" }, t(k[1], 15, k[0] === tk.h ? "bold" : "regular", { color: k[0] === tk.h ? A : "#FFFFFF99" })), Rectangle({ fill: k[0] === tk.h ? A : "#FFFFFF26", height: 3, maxWidth: "infinity" })))));
    };
    // ---------- Calendario del mes con números ----------
    const mi = p.year * 12 + p.month - 1 + mo, my = Math.floor(mi / 12), mm = mi % 12 + 1, dim = partsOf(dayAt(my, mm + 1, 0)).n;
    const cells = [].concat(...monthGrid(my, mm, 1)), mcount = cells.filter(x => x.inMonth && log[x.day]).length, pct = Math.round(100 * mcount / (mo ? dim : p.n)), mlabel = sayDay(dayAt(my, mm, 1), ctx.locale, mo ? { month: "long", year: "numeric" } : { month: "long" });
    const navBtn = d => Button({ action: "month", args: { d } }, Icon(d < 0 ? "caret-left" : "caret-right", { font: 17, color: "#FFFFFF", width: 32, height: 32, background: "#2A2A2E", clip: "circle", label: d < 0 ? "Mes anterior" : "Mes siguiente", hidden: d > 0 && mo >= 0 }));
    const stat = (n, l) => VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, t(n, 20, "bold", { ...L }), lab(l, P.gray, { minScale: 0.7 }));
    const grid = (hgt, stats = true) => { const rows = cells.length / 7, ch = Math.min(28, Math.floor((hgt - 36 - 18 - (stats ? 48 : 0)) / rows)), d = Math.min(ch - 2, 26); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", height: hgt, frameAlign: "topLeading" },
      HStack({ spacing: 6, height: 36, maxWidth: "infinity" }, t(mlabel[0].toUpperCase() + mlabel.slice(1), s28, "bold", { minScale: 0.6, ...L }), navBtn(-1), navBtn(1)),
      HStack({ spacing: 0, height: 18 }, weekOf(today, 1).map(x => t(sayDay(x, ctx.locale, { weekday: "narrow" }).toUpperCase(), 13, "semibold", { color: P.muted, width: DAYL, textAlign: "center" }))),
      cells.reduce((rs, x, i) => { if (i % 7 === 0) rs.push([]); rs[rs.length - 1].push(x); return rs; }, []).map(row => HStack({ spacing: 0, height: ch }, row.map(x => { const ok = x.inMonth && log[x.day], wd = x.inMonth && wild.has(x.day), td = x.inMonth && !mo && x.day === today;
        return ZStack({ width: DAYL, height: ch, label: x.inMonth ? x.n + (td ? ", hoy" : "") + (ok ? ", cumplido" : wd ? ", comodín" : "") : "" }, td ? RoundedRectangle({ radius: 8, fill: ok ? A : "#FFFFFF", width: 30, height: d }) : ok ? Capsule({ fill: A, width: 30, height: d }) : wd ? Capsule({ stroke: A, lineWidth: 2, dash: [3, 3], width: 30, height: d }) : null, x.inMonth ? t(x.n, 13, td || ok ? "bold" : "regular", { color: td || ok ? BLACK : x.day > today && !mo ? "#FFFFFF80" : "#FFFFFFCC" }) : null); }))),
      stats ? Spacer({ minLength: 0 }) : null, stats ? HStack({ spacing: 8, height: 40, maxWidth: "infinity" }, stat(best, "Récord"), stat(total, "Total"), stat(pct + "%", "Este mes")) : null); };
    // ---------- Ruta de premios: una carretera hacia la ruta en moto ----------
    const route = hgt => { const w = W, h = hgt - 34, pts = Array.from({ length: 61 }, (_, i) => road(i / 60, w, h)), d = pts.map((q, i) => [i ? "L" : "M", q[0] / w, q[1] / h]), bike = road(Math.min(best, 90) / 90, w, h), pend = RW.find(r => best >= r[0] && !got[r[0]]), focus = pend ? "Disfruta: " + pend[1] : nr ? "Faltan " + (nr[0] - cur) + " d → " + nr[1] : "Todo disfrutado";
      return VStack({ align: "leading", spacing: 4, maxWidth: "infinity", height: hgt, frameAlign: "topLeading" }, t(focus, 17, "bold", { height: 30, ...L }),
        ZStack({ align: "topLeading", width: w, height: h }, Path({ d, width: w, height: h, stroke: { color: "#FFFFFF", opacity: 0.14 }, lineWidth: 12, lineCap: "round" }), Path({ d, width: w, height: h, stroke: A, lineWidth: 12, lineCap: "round", opacity: best > 0 ? 1 : 0, trim: [0, Math.min(best, 90) / 90 || 0.001] }), Path({ d, width: w, height: h, stroke: BLACK, lineWidth: 2, dash: [5, 7] }),
          RW.map(r => { const q = road(r[0] / 90, w, h), ok = best >= r[0], en = !!got[r[0]], inner = ZStack({ width: 44, height: 44, label: (en ? "Disfrutado: " : ok ? "Conseguido, toca al disfrutarlo: " : "Bloqueado: ") + r[2] }, Circle({ fill: en ? "#FFFFFF" : ok ? A : BLACK, width: 40, height: 40 }), ok ? null : Circle({ stroke: { color: "#FFFFFF", opacity: 0.4 }, lineWidth: 2, width: 40, height: 40 }), en ? Icon("check", { font: 20, weight: "bold", color: BLACK }) : ok ? Icon("gift", { font: 20, style: "fill", color: BLACK }) : t(r[0], 15, "bold", { color: P.gray })); return ZStack({ width: 44, height: 44, offset: { x: Math.min(q[0] - 22, w - 44), y: q[1] - 22 } }, ok ? Button({ action: "enjoy", args: { n: r[0] } }, inner) : inner); }),
          Icon("motorcycle", { font: 28, style: "fill", color: "#FFFFFF", label: "Tu récord: " + best + " días", offset: { x: Math.min(Math.max(bike[0] - 17, 0), w - 40), y: bike[1] - 56 } }),
          hgt >= 160 ? RW.map(r => { const q = road(r[0] / 90, w, h), nm = r[1].split(" ")[0]; return second(nm, 13, { width: 64, height: 18, textAlign: "center", offset: { x: Math.min(Math.max(q[0] - 32, 0), w - 64), y: r[0] === 60 ? q[1] - 44 : q[1] + 24 } }); }) : null)); };
    if (f === "small") return VStack({ ...root, spacing: 2 }, HStack({ spacing: 6, maxWidth: "infinity" }, Icon(ICON[m], { font: 17, weight: "bold", color: A }), lab(SHORT[m]), Spacer()), HStack({ align: "baseline", spacing: 4, maxWidth: "infinity" }, t(cur, 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6 }), Icon("fire", { font: 17, style: "fill", color: A, label: "Días de racha" })), Spacer({ minLength: 0 }),
      HStack({ spacing: 4, maxWidth: "infinity" }, done ? P.quiet("Deshacer", "done", undefined, { font: 13, height: 36, padding: { horizontal: 8 }, maxWidth: "infinity" }) : P.main("Hecho", "done", undefined, { height: 36, padding: { horizontal: 8 }, maxWidth: "infinity" }), Button({ action: "next" }, Icon("arrows-clockwise", { label: "Cambiar modo", font: 17, color: "#FFFFFF", width: 32, height: 32, background: "#2A2A2E", clip: "circle" }))));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "top" },
      VStack({ align: "leading", spacing: 3, width: 90 }, HStack({ spacing: 4, maxWidth: "infinity" }, Icon(ICON[m], { font: 17, weight: "bold", color: A }), lab(SHORT[m], A, { minScale: 0.6 })), HStack({ align: "baseline", spacing: 2 }, t(cur, 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6, ...L }), Icon("fire", { font: 17, style: "fill", color: A, label: "Días de racha" })), second("Récord " + best, 15, L),
        Dots({ data: weekOf(today, 1).map(d => (log[d] ? 1 : wild.has(d) ? 0.5 : 0)), columns: 7, gap: 0.3, color: A, today: p.weekday ? p.weekday - 1 : 6, width: 90, height: 11, label: "Esta semana" })),
      VStack({ align: "leading", spacing: 3, maxWidth: "infinity", maxHeight: "infinity" }, t(tk.h, 17, "bold", { lineLimit: 1, minScale: 0.7, ...L }), t(tk.a, 13, "regular", { color: P.gray, lineLimit: 3, ...L }), Spacer({ minLength: 0 }), HStack({ spacing: 8, maxWidth: "infinity" }, doneBtn(40), Button({ action: "next" }, Icon("arrows-clockwise", { label: "Cambiar modo", font: 17, color: "#FFFFFF", width: 40, height: 40, background: "#2A2A2E", clip: "circle" })))));
    const body = view === 1 ? grid(226) : view === 2 ? route(226) : hoy(226);
    if (f === "extraWide") return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, top, gap(), hoy(226), gap(), bar), VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, grid(180, false), gap(), route(124)));
    if (f === "extraLarge") return VStack(root, top, gap(), hoy(228), gap(), route(194), gap(), bar);
    return VStack(root, top, gap(), body, gap(), bar);
  },
  lockScreen: {
    circular: ctx => { const c = calc(ctx), nr = nextReward(c.best) || RW[3]; return Gauge({ value: Math.min(c.cur, nr[0]), max: nr[0], valueLabel: String(c.cur), label: "Racha", style: "circularCapacity" }); },
    rectangular: ctx => { const c = calc(ctx), nr = nextReward(c.best) || RW[3], n = [0, 1, 2, 3].filter(i => c.mask & (1 << i)).length; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Racha " + c.cur + (c.cur === 1 ? " día" : " días"), { font: 15, weight: "semibold", lineLimit: 1 }), Text("Récord " + c.best + " · hoy " + n + "/4", { font: 15, lineLimit: 1 }), Progress({ value: Math.min(c.cur, nr[0]), total: nr[0] })); },
    inline: ctx => { const c = calc(ctx); return Text("Racha " + c.cur + " · récord " + c.best, { lineLimit: 1 }); },
  },
  extraWide: ctx => widget.render(ctx),
};

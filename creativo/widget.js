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
const P = system({ ground: { light: "#03642B", dark: "#01421A" }, well: { light: "#015122", dark: "#003011" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFC7", dark: "#FFFFFFB8" }, accent: { light: "#EFDD71", dark: "#EFDD71" }, muted: { light: "#FFFFFFBF", dark: "#FFFFFF9E" } });
const { t, second } = P, L = { maxWidth: "infinity", frameAlign: "leading" };

const MODES = ["Reto creativo", "Desmonta la campaña", "Marketing aplicado", "Un paso hacia creativo"], SHORT = ["Reto", "Campaña", "Marketing", "Paso"], TIME = ["10 min", "3 min", "3 min", "5 min"];
const RW = [[7, "Abstract", "Abstract + retos duros"], [30, "Libro Kleon", "Roba como un artista"], [60, "Guantes moto", "Guantes para la moto"], [90, "Ruta en moto", "Ruta en moto o cena"]];
const BRANDS = ["Ikea", "Spotify", "Decathlon", "Duolingo", "Renfe", "Cola Cao", "Netflix", "Mahou", "Zara", "Correos", "Red Bull", "Airbnb", "Mercadona", "Nintendo", "Casio", "Vans"];
const PROBLEMS = ["Nadie de 18 a 25 años la siente cercana", "Sus ventas caen cada verano", "Se percibe cara frente a la competencia", "Lanza un producto nuevo sin presupuesto", "La compran, pero nadie la recomienda", "Quiere ser parte de un momento nuevo del día", "Todos la conocen, nadie la echaría de menos", "Debe ganarse a quien nunca la ha probado", "Pierde clientes fieles ante marcas low cost", "Necesita que hablen de ella sin pagar medios"];
const CONS = ["Sin usar ni una palabra", "Presupuesto: 0 €", "Solo puede ocurrir en una calle", "Una sola imagen, nada más", "Debe caber en una pegatina", "Pensada para durar 24 horas", "Solo con objetos de oficina", "Que un niño de 8 años la entienda"];
const HARD = ["Sin palabras y con 0 € de presupuesto", "Una sola imagen y que la gente la complete", "Cabe en una pegatina y dura 24 horas", "Solo en una calle y sin redes sociales", "Para niños de 8 años y con 0 €", "Con objetos de oficina y sin palabras", "Que el público ponga la mitad de la idea", "Sin pantallas y medible con 1 número"];
const CAMPS = [["Dove · Retratos", "Un retratista dibuja a mujeres según cómo se describen.", "Nos vemos peor de lo que nos ven."],
  ["Volvo · Epic Split", "Van Damme hace un spagat entre dos camiones en marcha.", "Se cree lo que se demuestra."],
  ["BK · Whopper mohoso", "Muestra su hamburguesa pudriéndose durante 34 días.", "Sin conservantes: lo bueno caduca."],
  ["Always · Like a girl", "Pregunta qué es correr o lanzar «como una niña».", "Un insulto cotidiano se puede girar."],
  ["Old Spice · The Man", "Un hombre en toalla habla a las que compran el gel.", "Quien compra el gel no lo usa."],
  ["Oreo · Apagón", "Tuit en el apagón de la Super Bowl: «aún puedes mojar».", "Estar ahí cuando pasa, no planificar."],
  ["Coca-Cola · Nombres", "Cambia el logo por nombres propios en las latas.", "Tu nombre convierte una lata en regalo."],
  ["Spotify · Wrapped", "Resumen anual con tus propios datos de escucha.", "La gente comparte lo que dice quién es."],
  ["Airbnb · Vive allí", "Pide vivir como un local, no pasar como un turista.", "Viajar es querer pertenecer."],
  ["Cadbury · Gorila", "Un gorila toca la batería con Phil Collins. Sin producto.", "Vendes un estado de ánimo, no chocolate."],
  ["Red Bull · Stratos", "Un salto desde la estratosfera retransmitido en directo.", "La marca produce hazañas: da alas."],
  ["Apple · iPhone", "Fotos de usuarios en vallas y anuncios de todo el mundo.", "La gente es la mejor prueba del producto."]];
const CONCEPTS = [["Insight", "Verdad humana del cliente que explica por qué actúa así.", "¿Qué verdad oculta mueve a quien asiste a un evento nuestro?"],
  ["Propuesta de valor", "Lo que ganas con esta marca y no con otra.", "¿Qué ofrece KOMMO que otra agencia de eventos no?"],
  ["Posicionamiento", "El lugar que ocupa tu marca en la mente del cliente.", "¿Con qué dos palabras quieres que te recuerden las marcas?"],
  ["Buyer persona", "Retrato de tu cliente tipo: motivos, miedos y hábitos.", "¿Quién contrata a KOMMO y qué miedo tiene antes de firmar?"],
  ["Embudo AIDA", "Atención, interés, deseo, acción: el camino a la compra.", "¿Mejora más un evento la atención o el deseo?"],
  ["Prueba social", "Confiamos en lo que otras personas ya han elegido.", "¿Qué testimonio de KOMMO convencería a un cliente nuevo?"],
  ["Escasez", "Lo limitado o exclusivo se desea más.", "¿Cómo hacer un evento de marca que parezca exclusivo?"],
  ["Storytelling", "Contar una historia para que la marca se sienta.", "¿Qué historia cuenta el último evento que montó KOMMO?"],
  ["Customer journey", "Todo el recorrido del cliente: antes, durante y después.", "¿Qué hace KOMMO con el asistente el día después?"],
  ["Earned media", "Visibilidad ganada: hablan de ti sin pagar.", "¿Qué momento del evento daría ganas de compartirse solo?"],
  ["Marketing experiencial", "El cliente vive la marca en vez de ver un anuncio.", "¿Qué haría vivir la marca a los asistentes en 5 minutos?"],
  ["Propósito de marca", "La razón de ser de una marca más allá de vender.", "¿Qué propósito comparte KOMMO con las marcas que atiende?"]];
const STEPS = [["Portfolio", "Resume en 5 líneas problema, idea y resultado de un proyecto."], ["Portfolio", "Elige tu mejor pieza de KOMMO y escribe qué reto resolvió."], ["Portfolio", "Quita el proyecto que menos te represente y anota por qué."], ["Portfolio", "Analiza 3 portfolios que admires: ¿qué hacen mejor que tú?"], ["Portfolio", "Graba 30 s contando tu mejor idea como si fuera un pitch."],
  ["Contactos", "Escribe a un creativo que admires: una frase y una pregunta."], ["Contactos", "Comenta con criterio un proyecto de un estudio que te guste."], ["Contactos", "Pide a un cliente de KOMMO un testimonio de dos líneas."], ["Contactos", "Propón un café de 15 min a alguien de una agencia creativa."], ["Contactos", "Sigue a 5 directores creativos y deja un comentario útil."],
  ["Candidaturas", "Guarda 3 agencias o marcas a las que postular este mes."], ["Candidaturas", "Adapta tu CV a un puesto creativo: arriba, tus 3 mejores logros."], ["Candidaturas", "Escribe el primer párrafo de una carta sin tópicos."], ["Candidaturas", "Lee una oferta de creativo junior y anota qué te falta."]];
const LEARN = [
  ["SCAMPER: sustituye, combina, adapta, modifica, elimina o invierte un elemento.", "Las restricciones empujan la creatividad: lo que no puedes usar te obliga a inventar.", "Antes de buscar ideas, vuelve al problema: ¿a quién le duele y por qué?", "Escribe 10 ideas malas antes de la buena: la cantidad destapa la calidad.", "Una buena idea se explica en una frase. Si no cabe, aún no está lista.", "Cruza dos mundos que no se tocan y mira qué chispa salta.", "Pregunta «¿y si hiciéramos lo contrario?»: invertir es un atajo."],
  ["Un insight es una verdad humana que nadie dice en voz alta, no un dato del producto.", "Fórmula: la gente cree X, siente Y, y la marca resuelve esa tensión.", "Las mejores campañas demuestran el beneficio en vez de afirmarlo.", "Busca la tensión: ¿qué quería la gente y qué se lo impedía?", "Test: ¿funcionaría igual con otra marca? Si sí, falta insight.", "El humor y la emoción abren la puerta; el insight es lo que se queda.", "Escribe el insight en 12 palabras: te obliga a afilar la idea."],
  ["Marketing experiencial: el producto se prueba viviéndolo, no leyendo un anuncio.", "Un evento bien hecho genera contenido que otros comparten por ti.", "Define 1 número antes del evento: así sabrás si funcionó.", "Cada punto de contacto del evento es una oportunidad de recordar la marca.", "El «earned media» se gana: se cuenta lo que sorprende, no lo que informa.", "Piensa en antes, durante y después: el evento es solo el centro.", "Menos asistentes con más emoción suele rendir más que una sala llena y fría."],
  ["Un portfolio es mejor con 5 proyectos pensados que con 15 a medias.", "Cuenta cada proyecto en 3 pasos: problema, idea y resultado.", "Los contactos se cultivan dando algo útil antes de pedir nada.", "Una candidatura corta y específica gana a una larga y genérica.", "Enseña tu proceso, no solo el resultado: demuestra cómo piensas.", "Un mensaje breve se responde: una frase, una pregunta, un enlace.", "Publicar algo pequeño cada semana pesa más que un gran proyecto al año."]];

const taskOf = (m, day, hard) => {
  if (m === 0) return { h: BRANDS[day % 16], a: PROBLEMS[(day * 3 + 1) % 10], b: (hard ? HARD : CONS)[(day * 5 + 2) % 8] };
  const c = [null, CAMPS, CONCEPTS, STEPS][m][day % [0, 12, 12, 14][m]];
  return { h: c[0], a: c[1], b: c[2] };
};
// Estado derivado: racha, récord y comodín (1 por semana, solo si ayer faltó y hoy o mañana sigues).
const calc = ctx => {
  const S = ctx.state, log = S.log, today = dayOf(ctx.now, ctx.timeZone), keys = Object.keys(log).map(Number).sort((a, b) => a - b), wk = d => weekOf(d, 1)[0], wild = new Set(), used = new Set(), first = keys.length ? keys[0] : today;
  for (let d = first + 1; d < today; d++) if (!log[d] && log[d - 1] && (log[d + 1] || d + 1 === today) && !used.has(wk(d))) { used.add(wk(d)); wild.add(d); }
  const markOf = d => (log[d] || wild.has(d) ? true : d === today ? undefined : false);
  return { today, m: S.mode, log, wild, mask: log[today] || 0, cur: streak(markOf, today), best: bestStreak(markOf, first, today), wildUsed: used.has(wk(today)), rev: S.rev === today };
};
const nextReward = best => RW.find(r => best < r[0]);

widget = {
  layout: 2,
  initialState: { mode: 0, log: {}, rev: 0 },
  refreshMinutes: 720,
  timeline: ctx => midnights(ctx.now),
  actions: {
    done(ctx) { const s = ctx.state, d = dayOf(ctx.now, ctx.timeZone), v = (s.log[d] || 0) ^ (1 << s.mode); if (v) s.log[d] = v; else delete s.log[d]; if (s.mode === 1 && v) s.rev = d; },
    next(ctx) { ctx.state.mode = (ctx.state.mode + 1) % 4; },
    reveal(ctx) { ctx.state.rev = dayOf(ctx.now, ctx.timeZone); },
  },
  leftOut: { small: ["reveal"], medium: ["reveal"] },
  render(ctx) {
    const f = ctx.family, c = calc(ctx), { today, m, log, wild, mask, cur, best, wildUsed } = c, done = !!(mask & (1 << m)), tk = taskOf(m, today, best >= 7), p = partsOf(today);
    const root = { ...P.root, align: "leading", spacing: 0 }, big = f === "extraLarge" || f === "extraWide", hit = done ? RW.find(r => r[0] === cur) : null;
    const cells = [].concat(...monthGrid(p.year, p.month, 1)); while (cells.length < 42) cells.push({ inMonth: false });
    const mcount = cells.filter(x => x.inMonth && log[x.day]).length, nr = nextReward(best);
    const month = sayDay(today, ctx.locale, { month: "long" }), monthName = month[0].toUpperCase() + month.slice(1);
    const cal = k => VStack({ align: "leading", spacing: 2 }, second(monthName + ": " + mcount, 13), Dots({ data: cells.map(x => (!x.inMonth ? null : log[x.day] ? 1 : wild.has(x.day) ? 0.5 : 0)), columns: 7, gap: 0.3, color: P.accent, today: cells.findIndex(x => x.day === today), width: 8.8 * k, height: 7.5 * k, label: "Calendario de " + monthName + ": " + mcount + " días cumplidos" }));
    const stats = VStack({ align: "leading", spacing: 4, maxWidth: "infinity" },
      HStack({ spacing: 6, maxWidth: "infinity" }, second("Racha", 15, { fixedSize: true }), Spacer(), Icon(wildUsed ? "shield-slash" : "shield-check", { font: 17, color: wildUsed ? P.muted : P.accent, label: wildUsed ? "Comodín usado esta semana" : "Comodín disponible" }), second(wildUsed ? "Sin comodín" : "Comodín", 15, { fixedSize: true })),
      t(cur + (cur === 1 ? " día" : " días"), 28, "bold", { contentTransition: "numericText", accentable: true, ...L }),
      second("Récord " + best, 15, L), second(nr ? (nr[0] - cur) + " d → " + nr[1] : "Todos los premios", 15, { padding: { top: 4 }, ...L }));
    const modeDots = HStack({ spacing: 6, label: "Modos de hoy: " + [0, 1, 2, 3].filter(i => mask & (1 << i)).length + " de 4 hechos" }, [0, 1, 2, 3].map(i => Circle({ fill: mask & (1 << i) ? P.accent : { color: P.ink, opacity: 0.25 }, width: i === m ? 12 : 8, height: i === m ? 12 : 8 })));
    const head = HStack({ spacing: 8, height: 32, maxWidth: "infinity" }, t(MODES[m], 17, "semibold", { minScale: 0.8, ...L }), modeDots);
    const doneBtn = (h, o = {}) => (done ? P.quiet("Deshacer", "done", undefined, { icon: "arrow-bend-up-left", height: h, maxWidth: "infinity", ...o }) : P.main("Hecho", "done", undefined, { icon: "check", height: h, maxWidth: "infinity", ...o }));
    const nextIcon = k => Button({ action: "next" }, Icon("arrows-clockwise", { label: "Cambiar modo", font: 17, color: P.ink, width: k, height: k, border: { color: { color: P.ink, opacity: 0.25 }, width: 1 }, cornerRadius: k / 2 }));
    const buttons = HStack({ spacing: 8, maxWidth: "infinity" }, doneBtn(40), P.quiet("Otro modo", "next", undefined, { icon: "arrows-clockwise", height: 40 }));
    const brief = hgt => {
      const bf = big ? 17 : 15, top = HStack({ spacing: 8, maxWidth: "infinity" }, t(tk.h, 20, "bold", { minScale: 0.8, ...L }), m === 0 ? second(TIME[m], big ? 15 : 13, { fixedSize: true }) : null);
      let kids;
      if (done) kids = [HStack({ spacing: 6, maxWidth: "infinity" }, Icon("lock-open", { font: 17, color: P.accent }), t(hit ? "¡Premio! " + hit[2] : "Hecho · algo para aprender", 15, "semibold", { color: P.accent, ...L })), t(LEARN[m][today % 7], bf, "regular", { lineLimit: 6, ...L })];
      else if (m === 0) kids = [top, t("Problema: " + tk.a, bf, "regular", { lineLimit: 2, ...L }), t("Restricción: " + tk.b, bf, "semibold", { lineLimit: 2, color: P.accent, ...L })];
      else if (m === 1) kids = [top, t(tk.a, bf, "regular", { lineLimit: 2, ...L }), VStack({ height: big ? 48 : 40, maxWidth: "infinity", frameAlign: "leading" }, c.rev ? t("Insight: " + tk.b, bf, "semibold", { lineLimit: 2, color: P.accent, ...L }) : P.quiet("Toca para ver el insight", "reveal", undefined, { icon: "eye", maxWidth: "infinity" }))];
      else if (m === 2) kids = [top, second(tk.a, bf, { lineLimit: 2, ...L }), t("Para KOMMO: " + tk.b, bf, "semibold", { lineLimit: 3, color: P.accent, ...L })];
      else kids = [top, t(tk.a, big ? 20 : 17, "semibold", { lineLimit: 4, ...L })];
      return VStack({ align: "leading", spacing: big ? 8 : 6, maxWidth: "infinity", height: hgt, frameAlign: "topLeading" }, kids);
    };
    const rewards = rh => VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, second("Premios por racha", 13, { height: 20, ...L }), RW.map(r => { const ok = best >= r[0]; return HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, Icon(ok ? "check-circle" : "lock", { font: 17, color: ok ? P.accent : P.muted, label: ok ? "Conseguido" : "Bloqueado", ...(ok ? { style: "fill" } : {}) }), t(r[2], 15, ok ? "semibold" : "regular", { color: ok ? P.ink : P.gray, ...L }), second(r[0] + " días", 13, { fixedSize: true })); }));
    const row = k => HStack({ spacing: 14, align: "top", height: k > 10 ? 123 : 108, maxWidth: "infinity" }, stats, cal(k));
    const gap = () => Spacer({ minLength: 6 });
    if (f === "small") return VStack({ ...root, spacing: 2 }, second(SHORT[m] + " " + (m + 1) + "/4", 13), HStack({ align: "baseline", spacing: 4, maxWidth: "infinity" }, t(cur, 34, "bold", { contentTransition: "numericText", accentable: true }), second(cur === 1 ? "día" : "días", 13)), second("Récord " + best, 13, L), Spacer({ minLength: 0 }),
      HStack({ spacing: 4, maxWidth: "infinity" }, done ? P.quiet("Deshacer", "done", undefined, { font: 13, height: 36, padding: { horizontal: 8 }, maxWidth: "infinity" }) : P.main("Hecho", "done", undefined, { height: 36, padding: { horizontal: 8 }, maxWidth: "infinity" }), nextIcon(32)));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "top" },
      VStack({ align: "leading", spacing: 4, width: 96 }, second("Racha", 15, L), HStack({ align: "baseline", spacing: 4, maxWidth: "infinity" }, t(cur, 28, "bold", { contentTransition: "numericText", accentable: true }), second(cur === 1 ? "día" : cur > 99 ? "d" : "días", 15)), second("Récord " + best, 15, L),
        Dots({ data: weekOf(today, 1).map(d => (log[d] ? 1 : wild.has(d) ? 0.5 : 0)), columns: 7, gap: 0.3, color: P.accent, today: partsOf(today).weekday ? partsOf(today).weekday - 1 : 6, width: 96, height: 11, label: "Esta semana" })),
      VStack({ align: "leading", spacing: 4, maxWidth: "infinity", maxHeight: "infinity" }, m === 3 ? t(tk.h + ": " + tk.a, 13, "semibold", { lineLimit: 4, ...L }) : second(MODES[m], 15, L), m === 3 ? null : t(tk.h, 17, "bold", { lineLimit: 2, ...L }), Spacer({ minLength: 0 }), HStack({ spacing: 8, maxWidth: "infinity" }, doneBtn(40), nextIcon(40))));
    if (f === "extraWide") return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, head, gap(), brief(226), gap(), buttons),
      VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, row(14), gap(), rewards(36)));
    if (f === "extraLarge") return VStack(root, head, gap(), brief(156), gap(), row(10), gap(), rewards(32), gap(), buttons);
    return VStack(root, head, gap(), brief(118), gap(), row(10), gap(), buttons);
  },
  lockScreen: {
    circular: ctx => { const c = calc(ctx), nr = nextReward(c.best) || RW[3]; return Gauge({ value: Math.min(c.cur, nr[0]), max: nr[0], valueLabel: String(c.cur), label: "Racha", style: "circularCapacity" }); },
    rectangular: ctx => { const c = calc(ctx), nr = nextReward(c.best) || RW[3], n = [0, 1, 2, 3].filter(i => c.mask & (1 << i)).length; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Racha " + c.cur + (c.cur === 1 ? " día" : " días"), { font: 15, weight: "semibold", lineLimit: 1 }), Text("Récord " + c.best + " · hoy " + n + "/4", { font: 15, lineLimit: 1 }), Progress({ value: Math.min(c.cur, nr[0]), total: nr[0] })); },
    inline: ctx => { const c = calc(ctx); return Text("Racha " + c.cur + " · récord " + c.best, { lineLimit: 1 }); },
  },
  extraWide: ctx => widget.render(ctx),
};

// RONDAS: confirmar → presentación → partido → resultado, y otra vez. Sin pantalla ni red; solo lo ejecuta el anfitrión.
// Cada MODO de juego (juego/modos/) exporta, como los deportes de Sports Roulette:
//   nuevo(j, T, lim, rnd) → m, con { j, lim, fin: false, gan: [], seg: [] } y lo suyo   · T: cuándo se empieza; lim: cuándo se acaba
//   tick(m, T, apunta, rnd) → ¿ha cambiado algo que haya que contar?                      · al acabar pone m.fin y m.gan (y m.seg, los segundos)
//   jugada(m, id, a, T, apunta) → false si no vale, 'lento' si puede esperar 0,18 s, true si hay que contarla ya
//   opcional: cambio(room, rnd) → la sorpresa de la ronda (g.s, llega a nuevo como quinto dato) · cuenta(m, id, d, apunta): lo que se apunta de cada uno al cerrar · m.lim puede adelantarse a mitad de partido
//   bot(m, id, T, rnd) → jugada o null (se le pregunta diez veces por segundo) · sana(m) · corta(m): repartir gan y seg si se acaba el tiempo · sale?(m, id, T)
export const FASES = ['listos', 'intro', 'partido', 'resultado'];
export const REPASO = 3.4, PLANTON = 20, CARAS = 6;   // REPASO: lo mínimo que se ve la tabla · PLANTON: a partir de aquí, quien ya ha confirmado puede seguir sin esperar
export const REPE = 4.8;   // lo que dura la repetición de la mejor jugada, si el modo deja una en m.rep
export const DUR = { intro: 9.4, resultado: 7.6 };
export const espera = g => g.fase === 'listos' || g.fase === 'resultado', faltan = room => room.players.filter(p => (p.on || p.bot) && !room.g.ok.includes(p.id));
const F = Number.isFinite, S = s => typeof s === 'string' && s.length < 25;
// CERO(): ficha vacía de cada jugador, para el final (solo números) · elige(room, rnd): a qué modo se juega · premio(room, id): puntos de cada uno
export function creaRondas({ MODOS, CERO, elige, premio, extra = 0, cambio, cuenta }) {
  const cero = () => ({ gana: 0, pierde: 0, ...CERO() }), ficha = (g, id) => g.st[id] ||= cero(), calla = new Map();   // calla: cuándo mandó cada uno su última cara
  const apuntar = g => (id, k, n, max) => { const s = ficha(g, id); s[k] = max ? Math.max(s[k], n) : s[k] + n; };   // para DATOS y resumen
  function ronda(room, T, rnd) { const g = room.g, j = room.players.filter(p => p.on || p.bot).map(p => p.id); Object.assign(g, { n: g.n + 1, fase: 'intro', ini: T, ok: [], ya: 0, sube: {}, m: null, j: j.length > 1 ? j : [] }); for (const p of room.players) ficha(g, p.id); g.d = g.pr || elige(room, rnd); g.s = cambio ? cambio(room, rnd) || '' : ''; }
  function suma1(room, id, n) { const p = room.players.find(q => q.id === id); if (p && n) { p.score += n; room.g.sube[id] = (room.g.sube[id] || 0) + n; } }
  function cierra(room, T) {
    const g = room.g, m = g.m; if (!m.fin) { MODOS[g.d].corta?.(m); if (!m.fin) Object.assign(m, { fin: true, gan: m.gan.length ? m.gan : [...m.j] }); } g.fase = 'resultado'; g.ini = T; g.ok = []; room.left = 0;
    for (const id of m.j) { ficha(g, id)[m.gan.includes(id) ? 'gana' : 'pierde']++; cuenta?.(m, id, g.d, apuntar(g)); suma1(room, id, premio(room, id)); }
  }
  return {
    ficha,
    nueva(room) { room.g = { n: 0, fase: 'listos', ini: 0, d: '', s: '', vistos: [], j: [], m: null, ok: [], ya: 0, sube: {}, st: {} }; for (const p of room.players) ficha(room.g, p.id); return room.g; },
    tick(room, dt, rnd = Math.random) {
      const g = room.g, T = room.time, t = T - g.ini, otra = () => { ronda(room, T, rnd); return { ch: true }; };
      if (g.fase === 'listos') return g.ya || g.pr || !faltan(room).length ? otra() : {};
      if (g.fase === 'intro') { if (!g.j.length) { if (t > 3) { g.n--; return otra(); } return {}; } if (t < DUR.intro) return {}; g.fase = 'partido'; g.ini = T; room.left = room.opts.duracion; g.m = MODOS[g.d].nuevo([...g.j], T + .4, T + room.opts.duracion, rnd, g.s); return { ch: true }; }
      if (g.fase === 'partido') { let ch = false; const m = g.m; room.left = m.fin ? 0 : Math.max(0, m.lim - T); if (!m.fin && MODOS[g.d].tick(m, T, apuntar(g), rnd)) ch = true; if (m.fin && !m.f) { m.f = T; ch = true; } if (t > room.opts.duracion + extra || m.fin && T > m.f + 3 + (m.rep ? REPE : 0)) { cierra(room, T); ch = true; } return { ch }; }
      if (g.n >= room.opts.rondas) return t >= DUR.resultado ? { fin: true } : {};
      return t >= REPASO && (g.ya || !faltan(room).length) ? otra() : {};
    },
    accion(room, p, a) {
      const g = room.g; if (Number.isInteger(a.emo)) { const f = { k: 'emo', id: p.id, e: a.emo, m: '' }, u = calla.get(p.id); if (f.e < 0 || f.e >= CARAS || u !== undefined && Math.abs(room.time - u) < 1) return null; calla.set(p.id, room.time); return { fx: [f], lento: true }; }
      if (a.listo) { if (!espera(g) || g.n >= room.opts.rondas) return null; if (a.listo === 2) { if (!g.ok.includes(p.id) || room.time - g.ini < PLANTON) return null; g.ya = 1; return {}; } if (a.n !== g.n || g.ok.includes(p.id)) return null; g.ok.push(p.id); return {}; }
      const o = g.fase === 'partido' && !g.m.fin && g.m.j.includes(p.id) && MODOS[g.d].jugada(g.m, p.id, a, room.time, apuntar(g)); return !o ? null : o === 'lento' ? { lento: true } : {};
    },
    bot(room, p, rnd = Math.random) {
      const g = room.g, t = room.time - g.ini; if (espera(g) && g.n < room.opts.rondas && !g.ok.includes(p.id) && t > (g.fase === 'listos' ? .8 : REPASO) && rnd() < .09) return { a: { listo: 1, n: g.n }, wait: .1 };
      if (g.fase === 'resultado' && t > 1 && t < 5 && rnd() < .006) return { a: { emo: (g.sube[p.id] ? [0, 4, 5] : [1, 2, 3])[rnd() * 3 | 0] }, wait: .1 };   // los bots también ponen caras
      return { a: g.fase === 'partido' && !g.m.fin && g.m.j.includes(p.id) ? MODOS[g.d].bot(g.m, p.id, room.time, rnd) : null, wait: .1 };
    },
    entra(room, id) { ficha(room.g, id); },   // juega desde la ronda siguiente; mientras, mira
    sale(room, id) {
      const g = room.g, m = g.m; if (g.fase === 'resultado' || !g.j.includes(id)) return; g.j = g.j.filter(i => i !== id);
      if (m) { m.j = m.j.filter(i => i !== id); MODOS[g.d].sale?.(m, id, room.time); if (m.j.length < 2 && !m.fin) Object.assign(m, { fin: true, gan: [...m.j] }); } else if (g.j.length < 2 && g.fase === 'intro') { g.n--; ronda(room, room.time, Math.random); }
    },
    sana: g => [g.n, g.ini].every(F) && FASES.includes(g.fase) && typeof g.d === 'string' && S(g.s) && Array.isArray(g.vistos) && g.vistos.length < 40 && g.vistos.every(S) && (g.d === '' ? g.fase === 'listos' : Object.hasOwn(MODOS, g.d)) && Array.isArray(g.ok) && g.ok.length <= 40 && g.ok.every(S) && Array.isArray(g.j) && g.j.length <= 20 && g.j.every(S) && !!g.sube && typeof g.sube === 'object' && Object.values(g.sube).every(F)
      && !!g.st && typeof g.st === 'object' && Object.values(g.st).every(s => s && Object.keys(cero()).every(k => F(s[k])))
      && (g.m ? [g.m.j, g.m.gan].every(L => Array.isArray(L) && L.length <= 20 && L.every(S)) && F(g.m.lim) && !!MODOS[g.d]?.sana(g.m) : g.fase === 'listos' || g.fase === 'intro'),
    sanoFx: f => f.k === 'emo' && S(f.id) && S(f.m) && Number.isInteger(f.e) && f.e >= 0 && f.e < CARAS,   // lo único suelto son las caras; el resto se cuenta en el estado
  };
}

// LANZAR EL DISCO, sin pantalla. Todos juegan el mismo hoyo a la vez, cada uno a su ritmo: lanza desde donde cae el disco hasta meterlo. Gana quien necesita menos; si empatan, quien acaba antes.
// El vuelo va a pasos fijos: con el mismo lanzamiento (dirección, fuerza, hora y giros en el aire), todos los móviles ven lo mismo.
import { HOYOS, aRuta, tri } from '../hoyos.js';
export const TOPE = 8, PRISA = 25, CALMA = 12, MARGEN = 1.6, GIROS = 10, CAMBIOS = ['huracan', 'noche', 'luna', 'hielo', 'gigante', 'andante'];   // TOPE: con tantos se deja el hoyo · PRISA: segundos que quedan cuando mete el primero · CALMA: antes de esto no empieza a contar · GIROS: veces por segundo que se apunta hacia dónde gira
const H = 1 / 60, { hypot, abs, min, max, round, floor, cos, sin } = Math, ent = (v, a, b) => max(a, min(b, round(+v) || 0)), cm = v => round(v * 100) / 100;
export const MANO = 1.15;   // a qué altura sale el disco
export const talla = s => s === 'gigante' ? 2.1 : 1.2;
export const cesta = (h, s, T) => [h.cesta[0] + (s === 'andante' ? tri(T, 7) * 2.4 : 0), h.cesta[1]];
// hacia dónde se mira desde un sitio: la cesta, o la próxima curva si aún no se ve
export function rumbo(h, s, x, z, T) {
  const R = h.ruta, { i } = aRuta(R, x, z); let q = i + 1; while (q < R.length - 1 && hypot(R[q][0] - x, R[q][1] - z) < 5) q++; const [cx, cz] = q === R.length - 1 ? cesta(h, s, T) : R[q], d = hypot(cx - x, cz - z); return d < .05 ? [0, -1] : [(cx - x) / d, (cz - z) / d];
}
const caja = (x, y, z, w, a, d, cx, cy, cz) => abs(x - cx) < w / 2 + .22 && abs(y - cy) < a / 2 + .08 && abs(z - cz) < d / 2 + .22;
export const movil = (o, T) => o.x + tri(T + o.z, o.per) * (o.l || 0), VACA = [1.9, 1.5, 1], BARCO = [2.6, 1.6, 1.3];
export class Vuelo {
  // t: { a: dirección (100 = 45°), p: fuerza 0–100, te: hora a la que sale, g: giros } · w: viento · s: cambio
  constructor(h, x, z, t, w = 0, s = '') {
    const [ux, uz] = rumbo(h, s, x, z, t.te), d = t.a / 100, k = Math.sqrt(1 + d * d), v = 5 + t.p * .1; Object.assign(this, { h, w, s, te: t.te, g: [...t.g || ''].map(Number), t: 0, x, z, y: h.alto(x, z) + MANO, vx: (ux - uz * d) / k * v, vz: (uz + ux * d) / k * v, vy: .5 + t.p * .031, inc: 0, fin: '', toca: 0, k: talla(s), ev: [] });
    this.gr = s === 'luna' ? .55 : 1; this.nace = this.dentroDe(x, this.y, z);   // si sale pegado a algo, eso no le estorba
  }
  avisa(k) { this.ev.push([k, this.t, this.x, this.y, this.z]); }
  dentroDe(x, y, z) {   // con qué choca en ese punto: [qué, normal x, normal z] o null
    for (const [px, pz, a] of this.h.cerca(x, z)) { const dx = x - px, dz = z - pz; const q = y - this.h.alto(px, pz), r = q < 1.3 ? .4 : q < a ? 1.15 * (1 - (q - 1.3) / (a - 1.3) * .75) + .15 : 0, d = hypot(dx, dz); if (d < r) return ['pino', dx / (d || 1), dz / (d || 1)]; }
    for (const [px, pz, a] of this.h.cactus) { const dx = x - px, dz = z - pz, d = hypot(dx, dz); if (d < .6 && y < a) return ['cactus', dx / (d || 1), dz / (d || 1)]; }
    for (const [w, a, d, , cx, cy, cz] of this.h.muros) if (caja(x, y, z, w, a, d, cx, cy, cz)) { const fx = (x - cx) / (w / 2 + .22), fz = (z - cz) / (d / 2 + .22); return ['muro', abs(fx) > abs(fz) ? Math.sign(fx) : 0, abs(fx) > abs(fz) ? 0 : Math.sign(fz) || 1]; }
    const T = this.te + this.t; for (const o of this.h.moviles) {
      if (o.t === 'aspas') { if (abs(z - o.z) > .3) continue; const dx = x - o.x, dy = y - o.y; if (dx * dx + dy * dy > o.r * o.r) continue; const q = T / o.per * Math.PI * 2, u = dx * cos(q) + dy * sin(q), v = dy * cos(q) - dx * sin(q); if (abs(u) < .3 || abs(v) < .3) return ['aspas', 0, -Math.sign(this.vz) || 1]; continue; }
      const [w, a, d] = o.t === 'vaca' ? VACA : BARCO, cx = movil(o, T); if (caja(x, y, z, w, a, d, cx, a / 2, o.z)) { const fx = (x - cx) / w, fz = (z - o.z) / d; return [o.t, abs(fx) > abs(fz) ? Math.sign(fx) : 0, abs(fx) > abs(fz) ? 0 : Math.sign(fz) || 1]; }
    }
    return null;
  }
  paso() {
    if (this.fin) return; const h = this.h, i = floor(this.t * GIROS + 1e-6), G = (this.g[i] ?? 1) - 1, sue = h.suelo(this.x, this.z), hs = sue ? sue[0] : -9, aire = this.y > hs + .09; let v = hypot(this.vx, this.vz); this.t += H;
    if (aire) {
      this.inc += max(-H * 5, min(H * 5, (this.toca ? 0 : G) - this.inc)); const q = this.inc * .95 * H; [this.vx, this.vz] = [this.vx - this.vz * q, this.vz + this.vx * q]; this.vx += this.w * .95 * H;   // inclinado, gira y pierde altura
      const sus = this.toca ? 0 : max(0, min(.9, (v - 3) / 9.5)) * (1 - abs(this.inc) * .16); this.vy -= 9.8 * this.gr * (1 - sus) * H; this.vy *= 1 - .5 * H; const f = 1 - (this.gr < 1 ? .2 : .34) * H; this.vx *= f; this.vz *= f;
    }
    const ax = this.x, az = this.z; this.x += this.vx * H; this.z += this.vz * H; this.y += this.vy * H;
    // cesta: el aro de arriba y el borde de la bandeja rebotan; las cadenas lo cogen, si no viene demasiado fuerte
    const T = this.te + this.t, [cx, cz] = cesta(h, this.s, T), k = this.k, dx = this.x - cx, dz = this.z - cz, d = hypot(dx, dz), y = (this.y - h.alto(h.cesta[0], h.cesta[1])) / k;
    if (d < .88 * k && y > .5 && y < 2.55) {
      if (y > (k > 2 ? .4 : .78) && y < 2.18 && v < 14) { this.fin = 'dentro'; this.avisa('dentro'); return; }
      if (!this.reb) { this.reb = 1; const n = d || 1, e = (this.vx * dx + this.vz * dz) / n; if (e < 0) { this.vx -= dx / n * e * 1.35; this.vz -= dz / n * e * 1.35; } this.vx *= .4; this.vz *= .4; this.vy = 1.4; this.toca ||= 1; this.avisa(y > .78 && y < 2.18 ? 'escupe' : 'aro'); }
    }
    const c = this.dentroDe(this.x, this.y, this.z); if (!c) this.nace = null; else if (!this.nace) { const [q, nx, nz] = c, e = this.vx * nx + this.vz * nz; this.x = ax; this.z = az; if (e < 0) { this.vx -= nx * e * 1.35; this.vz -= nz * e * 1.35; } else { this.vx = nx; this.vz = nz; } this.vx *= .4; this.vz *= .4; this.vy = min(this.vy, 0); if (!this.toca || this.t - (this.tq || -1) > .3) this.avisa(q); this.tq = this.t; this.toca ||= 1; }
    const n = h.suelo(this.x, this.z), hn = n ? n[0] : -9; v = hypot(this.vx, this.vz);
    if (this.y <= hn + .08) {
      if (hn - this.y > .4) { this.x = ax; this.z = az; this.vx *= -.25; this.vz *= -.25; this.toca ||= 1; this.avisa('muro'); }   // da contra un escalón
      else if ((n[1] === 'agua' && this.s !== 'hielo') || n[1] === 'lava') { this.y = hn; this.fin = n[1]; this.avisa(n[1]); return; }
      else { const hielo = this.s === 'hielo'; if (this.vy < -.4 || !this.suelo) { this.avisa('suelo'); const q = n[1] === 'arena' ? .15 : hielo ? .8 : .45; this.vx *= q; this.vz *= q; } this.suelo = 1; this.toca ||= 1; this.vy = 0; this.y = hn + .08; v = hypot(this.vx, this.vz); const roce = (n[1] === 'arena' ? 20 : hielo ? 1.8 : n[1] === 'rough' ? 9 : 6) * H; if (v <= roce + .05) { this.vx = this.vz = 0; this.fin = 'suelo'; } else { this.vx -= this.vx / v * roce; this.vz -= this.vz / v * roce; } }
    }
    if (this.y < -3) { this.fin = 'fuera'; this.avisa('fuera'); } else if (this.t > 9) this.fin = n && !['agua', 'lava'].includes(n[1]) ? 'suelo' : 'fuera';
  }
  entero() { while (!this.fin) this.paso(); return this; }
  get queda() {   // de dónde se lanza después: donde ha caído, sin quedar metido en un árbol, un muro o la cesta
    let { x, z } = this; const [cx, cz] = this.h.cesta, sep = (px, pz, r) => { const d = hypot(x - px, z - pz); if (d < r) { const a = d < .01 ? 0 : (x - px) / d, b = d < .01 ? 1 : (z - pz) / d; x = px + a * r; z = pz + b * r; } }, x0 = x, z0 = z;
    for (const [px, pz] of this.h.pinos) sep(px, pz, .95); for (const [px, pz] of this.h.cactus) sep(px, pz, .95); for (const [w, a, d, , mx, my, mz] of this.h.muros) if (my - a / 2 < 1.5 && caja(x, .8, z, w + .5, a, d + .5, mx, my, mz)) z = mz + (z > mz ? 1 : -1) * (d / 2 + .5); sep(cx, cz, 1.4 * this.k);
    const q = this.h.suelo(x, z); if (!q || this.s !== 'hielo' && q[1] === 'agua' || q[1] === 'lava') { x = x0; z = z0; } return [cm(x), cm(z)];
  }
}
export const lejos = (h, x, z) => hypot(x - h.cesta[0], z - h.cesta[1]);
// PUNTOS de cada uno: por cómo se ha hecho el hoyo, uno más para quien gana y otro por acertar la apuesta. k: 2 en el último
export const nota = (h, b) => b.f <= 0 ? 0 : b.n === 1 ? 5 : b.n - h.par <= -2 ? 4 : b.n < h.par ? 3 : b.n === h.par ? 2 : 1;
const ap0 = () => {};
export function hazModo(clave) {
  const h = HOYOS[clave], orden = b => b.n * 1e5 + b.f;
  function mete(m, id, T) {   // alguien la mete: mete prisa a los demás, y se cobran las apuestas
    const b = m.b[id]; if (!m.pri) { m.pri = id; m.lim = min(m.lim, max(T, b.f, m.T0 + CALMA) + PRISA); }
    for (const o of m.j) { const q = m.b[o]; if (o === id || !q.o.includes(id) || q.pt) continue; if (q.ap) q.pt = q.ap === id ? 1 : -1; else { q.o = q.o.filter(i => i !== id); if (q.o.length < 2) q.o = []; } }
    const L = m.j.filter(i => i !== id && !m.b[i].f).sort((x, y) => lejos(h, m.b[x].x, m.b[x].z) - lejos(h, m.b[y].x, m.b[y].z)).slice(0, 3); b.o = L.length > 1 ? L : [];
  }
  return {
    h,
    nuevo: (j, T, lim, rnd = Math.random, s = '') => ({ j, lim, s, T0: T, pri: '', fin: false, gan: [], seg: [], w: cm((s === 'huracan' ? 1.7 + rnd() * .7 : rnd() * .9) * (rnd() < .5 ? -1 : 1)), b: Object.fromEntries(j.map(id => [id, { x: h.tee[0], z: h.tee[1], n: 0, k: 0, f: 0, va: 0, v: 0, u: null, o: [], ap: '', pt: 0 }])) }),
    jugada(m, id, a, T, apunta = ap0) {
      const b = m.b[id]; if (!b) return false;
      if (typeof a.ap === 'string') { if (!b.f || b.ap || !b.o.includes(a.ap) || m.b[a.ap]?.f !== 0) return false; b.ap = a.ap; return true; }
      if (b.f || a.k !== b.k || !Number.isFinite(a.te) || a.te > T + MARGEN || a.te < T - 14 || a.te < m.T0 - .4 || a.te > m.lim + .3) return false;
      if (a.v) { b.v = T; return 'lento'; }   // acaba de soltarlo: si se acaba el tiempo, se espera a que caiga
      if (typeof a.g !== 'string' || !/^[012]{0,100}$/.test(a.g)) return false;
      const t = { a: ent(a.a, -200, 200), p: ent(a.p, 0, 100), te: cm(a.te), g: a.g }, s = new Vuelo(h, b.x, b.z, t, m.w, m.s).entero(), de = lejos(h, b.x, b.z); b.u = { x: b.x, z: b.z, ...t }; b.k++; b.n++; b.v = 0; b.va = cm(T + s.t + .4); apunta(id, 'tiros', 1);
      for (const [q] of s.ev) if (q === 'pino') apunta(id, 'pinos', 1); else if (q === 'vaca') apunta(id, 'vacas', 1); else if (q === 'aro' || q === 'escupe') apunta(id, 'aros', 1);
      if (s.fin === 'dentro') { b.f = cm(t.te + s.t); apunta(id, 'dentro', 1); apunta(id, 'lejos', round(de), true); if (b.n === 1) apunta(id, 'aces', 1); mete(m, id, T); }
      else if (s.fin === 'suelo') [b.x, b.z] = s.queda; else { b.n++; apunta(id, 'agua', 1); }   // al agua, a la lava o fuera: uno de castigo y se repite desde el mismo sitio
      if (!b.f && b.n >= TOPE) { b.n = TOPE; b.f = -1; } return true;
    },
    tick(m, T) { const L = m.j.map(id => m.b[id]), va = max(0, ...L.map(b => b.va)); if (L.every(b => b.f) ? T < va : T < m.lim || T < min(va, m.lim + 4) || L.some(b => b.v && !b.f && T < min(b.v + 9, m.lim + 9))) return false; this.corta(m); return true; },
    corta(m) { const L = m.j.filter(id => m.b[id].f > 0), top = min(...L.map(id => orden(m.b[id]))); m.fin = true; m.gan = L.filter(id => orden(m.b[id]) === top); },
    puntos: (m, id, k = 1) => { const b = m.b[id]; return b ? (nota(h, b) + (m.gan.includes(id) ? 1 : 0)) * k + (b.pt > 0 ? 1 : 0) : 0; },
    // el mejor lanzamiento que encuentra probando, sin girar en el aire. Lo usan los bots. Sin osado, de los buenos se queda con el que mejor aguanta un fallo: así no se juega el disco sobre el agua
    mejor(m, x, z, te, osado = false) {
      const coste = (a, p) => { const s = new Vuelo(h, x, z, { a, p, te }, m.w, m.s).entero(), r = aRuta(h.ruta, s.x, s.z); return s.fin === 'dentro' ? -5 : s.fin === 'suelo' ? r.l + r.d * .5 : 60; }, L = [], cerca = lejos(h, x, z) < 8;
      for (const a of [0, 3, -3, 7, -7, 13, -13, 22, -22, 35, -35, 55, -55, 90, -90]) for (let p = 6; p <= 100; p += abs(a) > 14 ? 14 : 7) { const v = coste(a, p); if (v < -4 && (osado || cerca)) return { a, p }; L.push({ a, p, v }); }
      L.sort((q, r) => q.v - r.v); if (osado) return { a: L[0].a, p: L[0].p };
      let M = 1e9, r = L[0]; for (const q of L.slice(0, 14)) { let v = q.v; for (const [i, j] of [[-7, 0], [7, 0], [0, -9], [0, 9]]) v += coste(q.a + i, max(0, min(100, q.p + j))); if (v < M) { M = v; r = q; } } return { a: r.a, p: r.p };
    },
    bot(m, id, T, rnd) {
      const b = m.b[id]; if (b.f) return b.o.length && !b.ap && !b.pt && rnd() < .06 ? { ap: b.o[rnd() * b.o.length | 0] } : null; if (T < m.T0 + 1.2 || T < b.va + 1.3 || T > m.lim || rnd() < .94) return null;
      const r = this.mejor(m, b.x, b.z, T, rnd() < .2), g = () => rnd() + rnd() + rnd() - 1.5, q = .35 + min(1.3, lejos(h, b.x, b.z) / 10); return { k: b.k, te: T, g: '', a: round(r.a + g() * 11 * q), p: round(r.p + g() * 16 * q) };
    },
    sana: m => { const F = Number.isFinite, S = v => typeof v === 'string' && v.length < 25; return [m.T0, m.w].every(F) && S(m.pri) && (m.s === '' || CAMBIOS.includes(m.s)) && Array.isArray(m.seg) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.x, b.z, b.n, b.k, b.f, b.va, b.v, b.pt].every(F) && S(b.ap) && Array.isArray(b.o) && b.o.length < 4 && b.o.every(S) && (b.u === null || [b.u.x, b.u.z, b.u.a, b.u.p, b.u.te].every(F) && typeof b.u.g === 'string' && /^[012]{0,100}$/.test(b.u.g)); }); },
  };
}
export const MODOS = Object.fromEntries(Object.keys(HOYOS).map(k => [k, hazModo(k)]));

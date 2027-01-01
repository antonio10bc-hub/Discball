// EL HOYO en pantalla: arrastras despacio para mirar alrededor y lanzas con un gesto rápido hacia arriba (gesto.js); si lo haces en curva, el disco gira. Cada uno va a su ritmo y los discos de todos se ven a la vez.
import * as THREE from 'three';
import { muneco, solid, boxGeo, sombra, mezcla } from '../motor/voxel.js';
import { ARRIBA, viento as cartel } from '../motor/comun.js';
import { createBrisa } from '../motor/brisa.js';
import { marca, cab, rico } from '../motor/cabeza.js';
import { HOYOS } from './hoyos.js';
import { Vuelo, MODOS, ensayo, cesta, movil, rumbo, talla, lejos, TOPE, MANO } from './modos/disco.js';
import { createCesta, createDisco } from './cesta.js';
import { tiros } from './textos.js';
import { createGesto } from './gesto.js';
import { createAltos } from './altos.js';
import { REPE } from '../motor/rondas.js';
import { SLUG } from '../config.js';
const MIO = SLUG + '.metros', miRecord = () => { try { return +localStorage.getItem(MIO) || 0; } catch { return 0; } };   // tu lanzamiento más largo, guardado en este móvil
const { hypot, min, max, abs, round, atan2, PI } = Math, FIESTA = [0xffcf6e, 0xf0503c, 0xffffff, 0x4fc3e8, 0x7cc56c], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const vaca = () => solid([[1.8, .8, .9, 0xffffff, 0, .95, 0], [.6, .5, .92, 0x3a2c28, -.35, 1.05, 0], [.4, .4, .92, 0x3a2c28, .55, .85, 0], [.6, .6, .6, 0xffffff, 1.15, 1.35, 0], [.3, .3, .62, 0xff9ec4, 1.42, 1.22, 0], [.1, .12, .64, 0x2a1c12, 1.2, 1.5, 0], [.14, .24, .8, 0xe9d9b0, 1.05, 1.74, 0], [.26, .16, .4, 0xff9ec4, -.3, .5, 0], ...[-.65, .65].flatMap(x => [-.28, .28].map(z => [.26, .6, .26, 0x3a2c28, x, .3, z])), [.08, .6, .08, 0x3a2c28, -.95, .9, 0]]);
const barco = () => solid([[2.6, .5, 1.3, 0xc0563c, 0, -.05, 0], [2.2, .16, 1.1, 0xf2d08a, 0, .26, 0], [.12, 1.7, .12, 0x7a4a2a, 0, 1, 0], [1.1, 1, .08, 0xfff6e4, .3, 1.15, .02], [.5, .3, .1, 0xf0503c, .2, 1.95, 0]]);
export function vistaDisco({ d, s: cambio, caja, mundo, ids, yo, jug, A, pop, buzz, act, hecho }) {
  const h = HOYOS[d], G = new THREE.Group(), C = {}, soy = ids.includes(yo), K = talla(cambio), ces = createCesta(K), by = h.alto(...h.cesta); mundo.actores.add(G); G.add(ces.G); const ban = solid([[.16, 3.4, .16, 0xffffff, 0, 5, 0], [1.9, 1.1, .12, 0xf0503c, 1, 6.1, 0], [.9, .55, .14, 0xffcf6e, .95, 6.1, 0]]); ces.G.add(ban);   // se ve desde la otra punta
  let m = null, T = 0, D = null, ap = null, yaw = 0, ult = 0, sigo = soy ? yo : ids[0], cambia = 0, corte = 0, envio = null, vino = 0, fiesta = false, cam = [0, 5, 20, 0, 1, 0, 3], vuelta = null, prisa = false, erupta = 1, ideal = null, idealK = '', cala = 0, rep = null, lentoAhora = false, lentoAntes = false;
  const altos = createAltos(h); G.add(altos.G);
  // lo que se mueve
  const mov = h.moviles.map(o => { const gr = o.r ? max(1, o.r / 3) : 1, g = o.t === 'vaca' ? vaca() : o.t === 'barco' ? barco() : solid([[.5, .5, .4, 0x6b3b22, 0, 0, 0], ...[0, 1].flatMap(q => [-1, 1].flatMap(s => { const f = (a, b, x, y, c, z = 0) => q ? [b, a, .12, c, y * s, x * s, z] : [a, b, .12, c, x * s, y * s, z]; return [f(o.r, .14 * gr, o.r / 2, 0, 0x8a5a36), f(o.r * .72, .5 * gr, o.r * .62, .2 * gr, 0xfff6e4, .02), f(o.r * .3, .5 * gr, o.r * .42, .2 * gr, 0xf0503c, .04)]; }))]); G.add(g); if (o.t !== 'aspas') g.scale.setScalar(o.t === 'vaca' ? 1.5 : 1.6); if (o.t === 'aspas') g.position.set(o.x, o.y, o.z); return g; });
  const brisa = createBrisa({ cam: { position: { get z() { return mundo.cam.position.z - brisa.m.position.z; } } }, ancho: 9, carriles: [[2.4, 9], [3.2, 4], [1.8, 0], [3.6, -3], [2.6, -7], [4, 6], [3, -10]] }); G.add(brisa.m);
  const puntos = Array.from({ length: 9 }, () => { const q = new THREE.Mesh(boxGeo([[.17, .17, .17, 0xffffff, 0, 0, 0]]), new THREE.MeshBasicMaterial({ color: 0xffffff })); q.visible = false; G.add(q); return q; });
  // capa propia: distancia a la cesta, lados para girar y apuestas
  const capa = document.createElement('div'); capa.className = 'db-capa'; capa.innerHTML = '<div class="db-meta"><b></b><i></i></div><div class="db-apu" hidden></div><div class="db-vuela" hidden><b></b><small></small></div><div class="db-rep" hidden></div>'; caja.append(capa);
  const [meta, apu, cuenta, letrero] = capa.children, metros = meta.firstChild; for (const e of ['pointerdown', 'pointerup']) apu.addEventListener(e, x => x.stopPropagation()); let firmaA = '';
  apu.addEventListener('click', e => { const b = e.target.closest('[data-ap]'); if (!b || m.b[yo]?.ap) return; A.option(); buzz(15); act({ ap: b.dataset.ap }); });
  // en el saque, los demás esperan a los lados y su disco sale igualmente del mismo punto que el tuyo
  const hueco = i => { const f = Math.floor(i / 6), q = i % 6; return [(q < 3 ? -1 : 1) * (1.7 + (q % 3) * 1.05), .5 + f * 1.15]; }, otros = ids.filter(i => i !== sigo);
  ids.forEach(id => { const col = parseInt(jug(id).color.slice(1), 16), u = muneco(id, jug(id).color, jug(id)), o = id === sigo ? [0, 0] : hueco(otros.indexOf(id)), dis = createDisco(col), sb = sombra(.34), mano = createDisco(col, .8); mano.position.set(0, -.62, .12); u.bd.add(mano); G.add(u.G, dis, sb); dis.visible = sb.visible = false;
    C[id] = { u, col, dis, sb, mano, o, x: h.tee[0], z: h.tee[1], px: h.tee[0] + o[0], pz: h.tee[1] + o[1], k: 0, s: null, t0: 0, va: null, sale: 0, listo: true, dentro: false, rot: 0 }; });
  const alSuelo = (x, z) => h.suelo(x, z)?.[0] ?? 0;
  function lanza(id, t, t0) { const c = C[id]; c.s = new Vuelo(h, c.x, c.z, t, m.w, m.s); c.t0 = t0; c.t = t; c.lag = 0; { const e = ensayo(h, m, id, c.x, c.z, t); c.tc = e.tc; c.tg = e.g; } c.recA = m.rec?.m || 0; c.ox = c.x; c.oz = c.z; c.listo = false; c.sale = T; c.va = null; c.ve = 0; c.dio = 0; c.dis.visible = true; c.mano.visible = false; c.gesto = 1; if (id === sigo || id === yo) A.lanza(t.p / 100); mundo.chispas(c.x, alSuelo(c.x, c.z) + .2, c.z, 6, 2.4, 0xffffff, .1); }
  // cae el disco: a la cesta, al agua o al suelo
  function acaba(id) {
    const c = C[id], s = c.s, mia = id === yo, ve = mia || id === sigo, van = m.b[id].n + (c.k > m.b[id].k ? 1 : 0); c.s = null; c.fuera = T; const met = round(hypot(s.x - c.ox, s.z - c.oz)); if (T - c.t0 - c.lag > s.t + 4) c.rapido = 1;
    if (s.fin === 'dentro') { c.dentro = true; c.n = ids.filter(i => C[i].dentro).length; ces.suena(); const uno = van === 1, [cx, cz] = cesta(h, m.s, T); if (!c.rapido) { A.cadenas(ve ? 1 : .45); mundo.chispas(cx, by + 1.7 * K, cz, uno ? 90 : 34, uno ? 8 : 5, uno ? FIESTA : [0xffcf6e, 0xffffff, c.col], .18, true); if (uno) { A.ovacion(.9); mundo.golpe(.9); mundo.destello(.45); } } if (mia) { uno ? A.pleno() : A.great(); buzz(uno ? [60, 40, 60, 40, 160] : [40, 30, 80]); pop(uno ? '¡Hoyo en uno!' : '¡Dentro!', uno ? 'Increíble' : `en ${tiros(van)}`, ...ARRIBA()); } else if (!c.rapido && uno) pop('¡Hoyo en uno!', marca(jug(id)), ...ARRIBA()); }
    else if (s.fin === 'suelo') { const q = s.queda, dd = lejos(h, ...q), de = lejos(h, c.x, c.z); c.va = [c.px, c.pz, q[0], q[1], T, min(1.9, .35 + hypot(q[0] - c.px, q[1] - c.pz) * .05)]; c.dx = s.x; c.dz = s.z; c.x = q[0]; c.z = q[1]; if (mia) { const pr = miRecord(); if (met > pr) try { localStorage.setItem(MIO, met); } catch {} if (met >= 45 && (met > pr && pr || met > c.recA)) { A.great(); mundo.golpe(.35); mundo.destello(.3); mundo.chispas(q[0], alSuelo(...q) + .5, q[1], 40, 6, FIESTA, .18, true); pop(met > pr && pr ? '¡Tu mejor tiro!' : '¡Récord del hoyo!', `${met} metros`, ...ARRIBA()); } else if (s.ev.some(e => e[0] === 'escupe')) pop('¡La escupe!', 'Demasiado fuerte', ...ARRIBA()); else if (dd < 1.9 * K) { A.good(); pop('¡Casi!', 'A un palmo', ...ARRIBA()); } else if (dd < 5) { A.good(); pop('¡Bien!', `a ${round(dd)} m`, ...ARRIBA()); } else pop(dd > de + 1 ? 'Uy, más lejos' : `${round(dd)} m`, dd > de + 1 ? '' : 'hasta la cesta', ...ARRIBA()); } }
    else { c.va = null; c.dis.visible = false; if (!c.rapido) { mundo.chispas(s.x, max(-.4, s.y), s.z, 24, 5, s.fin === 'lava' ? [0xffe27a, 0xff8a1f, 0xf0401f] : [0xffffff, 0x9fe4ff], .15); if (ve) A.agua(); } if (mia) { pop(s.fin === 'agua' ? '¡Al agua!' : s.fin === 'lava' ? '¡A la lava!' : '¡Fuera!', 'Uno de castigo y repites', ...ARRIBA()); buzz([60, 40, 60]); c.u.haz('pierde'); } c.castigo = T; }
  }
  const puedo = () => { const b = m?.b[yo]; return !!b && !b.f && !m.fin && C[yo].listo && !C[yo].dentro && !C[yo].tumbo && !C[yo].pend && !envio && T >= m.T0 && T < m.lim; };
  const vuelo = () => soy && C[yo].s && !C[yo].s.fin && !C[yo].s.toca ? C[yo].s : null;
  // cuánta fuerza pide un tiro corto y recto: se marca en la barra solo cuando ya estás cerca
  function zona() { const c = C[yo], k = c.x + '|' + c.z; if (k === idealK) return ideal; idealK = k; ideal = null; if (lejos(h, c.x, c.z) > 16) return null; const L = []; for (let p = 4; p <= 80; p += 2) if (new Vuelo(h, c.x, c.z, { a: 0, p, te: T }, 0, m.s === 'andante' ? '' : m.s).entero().fin === 'dentro') L.push(p); return ideal = L.length ? [L[0], L.at(-1)] : null; }
  // el gesto da la fuerza por lo rápido que va. Cerca de la cesta ayuda un poco: se acerca a la fuerza que entra
  function suelta(t) { const c = C[yo], z = zona(), te = round(T * 100) / 100, [ux, uz] = rumbo(h, cambio, c.x, c.z, te), [vx, vz] = mirada(yo, c.x, c.z), q = atan2(ux * vz - uz * vx, ux * vx + uz * vz) * 180 / PI + t.a; let p = t.p; if (z) { const m = (z[0] + z[1]) / 2; p += (max(z[0], min(z[1], p)) - p) * .35 + (m - p) * .1; } return { a: round(((q + 540) % 360 - 180) * 10), p: round(max(3, min(100, p))), c: round(t.c), te }; }
  function ver() {   // puntitos hacia donde miras: por ahí sale si lanzas recto
    if (!puedo()) { for (const p of puntos) p.visible = false; return; } const c = C[yo], [vx, vz] = mirada(yo, c.x, c.z), y = alSuelo(c.x, c.z); puntos.forEach((q, i) => { const k = 1.6 + i * .95 + T * 1.6 % .95, x = c.x + vx * k, z = c.z + vz * k, s = h.suelo(x, z)?.[0]; q.visible = true; q.position.set(x, (s === undefined || s < y - 1 ? y : s) + .16, z); q.scale.setScalar(1.15 - i * .09); });
  }
  // la cámara no se mete en un pino ni detrás de un muro: se acerca hasta donde se ve, y sube
  const tapa = (x, y, z) => h.pinos.some(([a, b, q]) => { const k = y - alSuelo(a, b); return k < q + .3 && hypot(x - a, z - b) < (k < 1.1 ? .5 : 1.75 * (1 - k / q * .6)); }) || h.muros.some(([w, a, f, , cx, cy, cz]) => abs(x - cx) < w / 2 + .5 && abs(y - cy) < a / 2 + .4 && abs(z - cz) < f / 2 + .5);
  const limpia = (x0, y0, z0, x, y, z) => { for (let i = 1; i <= 10; i++) { const q = i / 10; if (tapa(x0 + (x - x0) * q, y0 + (y - y0) * q, z0 + (z - z0) * q)) return false; } return true; };
  function libra(L, x, y, z) { for (const sube of [0, 1.4, 3, 5]) for (const k of [1, .8, .62, .48]) { const a = x + (L[0] - x) * k, b = y + (L[1] - y) * k + sube, c = z + (L[2] - z) * k; if (limpia(x, y, z, a, b, c)) { L[0] = a; L[1] = b; L[2] = c; return L; } } L[0] = x + (L[0] - x) * .35; L[1] = y + 6.5; L[2] = z + (L[2] - z) * .35; return L; }   // rodeado: desde arriba
  // hacia dónde mira tu muñeco y la cámara: de entrada, a la cesta; después, a donde la gires
  const mirada = (id, x, z) => { const [a, b] = rumbo(h, cambio, x, z, T); if (id !== yo || !yaw) return [a, b]; const c = Math.cos(yaw), s = Math.sin(yaw); return [a * c - b * s, b * c + a * s]; };
  const gesto = createGesto({ gira: v => { yaw = atan2(Math.sin(v), Math.cos(v)); }, yaw: () => yaw, arma: p => { ap = p === null ? null : { p }; } });
  // PANORÁMICA de la presentación: vuela por encima de la ruta, del saque a la cesta, y acaba rodeándola. u: de 0 a 1
  const tramos = h.ruta.slice(1).map(([x, z], i) => hypot(x - h.ruta[i][0], z - h.ruta[i][1])), total = tramos.reduce((a, b) => a + b, 0);
  const punto = q => { let l = max(0, min(1, q)) * total, i = 0; while (i < tramos.length - 1 && l > tramos[i]) l -= tramos[i++]; const k = min(1, l / tramos[i]), a = h.ruta[i], b = h.ruta[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const media = q => { let x = 0, z = 0; for (let i = -3; i <= 3; i++) { const p = punto(q + i * .045); x += p[0] / 7; z += p[1] / 7; } return [x, z]; };   // las esquinas, redondeadas
  function panoramica(u) { const e = u * u * (3 - 2 * u), q = e * .86, [x, z] = media(q), [lx, lz] = media(min(1, q + .26)), l = hypot(lx - x, lz - z) || 1, baja = 1 - max(0, e - .7) / .3 * .45, at = vert0() ? 15 : 11, al = (vert0() ? 17 : 13) * baja + by; return [x - (lx - x) / l * at, al, z - (lz - z) / l * at, lx, by * e, lz, 30]; }
  const vert0 = () => innerHeight > innerWidth;
  // REPETICIÓN del mejor lanzamiento del hoyo: el mismo vuelo, con la cámara de lado y el final a cámara lenta
  let rep0 = 0; function repite(dt) {
    const c = C[rep.id], u = c.u, s = rep.s, fin = REPE - 1.1; rep.t += dt; const k = rep.t / fin, corte = .66, meta = k < corte ? (rep.total - .55) * k / corte : rep.total - .55 + .55 * (k - corte) / (1 - corte); if (rep.t > REPE - .15 || m.f && T > m.f + REPE) return acabaRep();
    const ve = s.ev.length; let q = 0; while (!s.fin && s.t < meta && q++ < 400) s.paso(); for (const [e, , x, y, z] of s.ev.slice(ve)) { if (e === 'turbo') { A.turbo(); mundo.chispas(x, y, z, 26, 7, FIESTA, .16); altos.pasa(x, y, z); } else if (e === 'dentro') { ces.suena(); A.cadenas(.9); A.ovacion(.6); mundo.chispas(x, y, z, 50, 6, FIESTA, .18, true); } else if (e === 'suelo') A.cae(); }
    u.G.position.x = rep.x; u.G.position.z = rep.z; u.G.visible = true; u.suelo = alSuelo(rep.x, rep.z); u.corre = 0; u.G.rotation.set(0, atan2(s.x - rep.x, s.z - rep.z), 0); u.frame(.0001); const a = min(1, rep.t * 3); u.cu.rotation.y = 1 - a * 1.9; u.bd.rotation.set(-1.4, 0, 1.1 - a * 2.3); c.mano.visible = false;
    c.dis.visible = true; c.rot += dt * (s.fin ? 0 : 17); c.dis.position.set(s.x, s.y, s.z); c.dis.rotation.set(0, c.rot, -s.inc * .6); c.dis.scale.setScalar(1.3); if (!s.fin && Math.random() < dt * 50) mundo.chispas(s.x, s.y, s.z, 1, .2, c.col, .15);
    const l = hypot(s.vx, s.vz); if (l > 1.5) { rep.dx = s.vx / l; rep.dz = s.vz / l; } const dx = rep.dx ?? 0, dz = rep.dz ?? -1, r = innerHeight > innerWidth ? 6.4 : 5.4; cala = r - 1.4;
    return rep.cam = [s.x - dx * r * .55 + dz * r * .8, max(s.y, alSuelo(s.x, s.z)) + 1.9, s.z - dz * r * .55 - dx * r * .8, s.x + dx * 2, s.y + .1, s.z + dz * 2, 7];
  }
  function acabaRep() { if (!rep) return; const c = C[rep.id]; rep = null; letrero.hidden = true; c.dis.visible = c.dentro; c.sb.visible = false; c.u.G.position.x = c.px; c.u.G.position.z = c.pz; mundo.corta(); }
  const manda = () => { vino = T; act(envio); };
  function apuesta() {   // quien ya la ha metido apuesta por el siguiente
    const b = m?.b[yo], on = !!b && b.f > 0 && b.o.length > 1 && !m.fin && T > (C[yo].fuera || 0) + 1.4 && !C[yo].s, k = on ? `${b.o}|${b.ap}|${b.pt}` : ''; if (k === firmaA) return; firmaA = k; apu.hidden = !on; if (!on) return;
    apu.innerHTML = b.pt ? `<b>${b.pt > 0 ? '¡Acertaste!' : 'No ha sido'}</b><small>${b.pt > 0 ? '+1 punto' : 'Otra vez será'}</small>` : b.ap ? `<b>Vas con ${rico(marca(jug(b.ap)))}</b><small>Si la mete antes, +1 punto</small>` : `<b>¿Quién la mete antes?</b><div>${b.o.map(i => `<button data-ap="${esc(i)}" style="--c:${jug(i).color}">${cab(jug(i))}${esc(jug(i).name)}</button>`).join('')}</div><small>Si aciertas, +1 punto</small>`; if (b.pt > 0) A.good();
  }
  return {
    G, C, libra, pista: cambio ? 'especial' : 'game', fuera_() { capa.remove(); mundo.cala(0); },
    state(x) {
      const nuevo = !m; m = x;
      for (const id of ids) {
        const b = m.b[id], c = C[id]; if (!b || !m.j.includes(id)) { c.u.G.visible = c.dis.visible = c.sb.visible = false; c.no = true; continue; }
        if (id === yo && envio && b.k > envio.k) envio = null;
        if (nuevo) c.gv = b.g ? b.g.t : 0; else if (b.g && b.g.t !== c.gv && !(id === yo && (envio || c.s))) { c.gv = b.g.t; c.pend = b.g; }   // le han dado: lo ve cuando el disco llega en su pantalla
        if (!b.g) c.pend = null;
        if (b.k > c.k) {
          const tarde = nuevo || b.k > c.k + 1 && !b.u, u = b.u; c.k = b.k; if (tarde && T > b.va || nuevo && T <= 0) { c.x = c.px = b.x; c.z = c.pz = b.z; if (b.f > 0) { c.dentro = true; c.n = ids.filter(i => C[i].dentro).length; } c.listo = !b.f; continue; }
          if (c.s) { c.s = null; } c.va = c.pend = null; if (c.tumbo) { c.tumbo = null; c.u.G.rotation.x = 0; } c.x = c.px = u.x; c.z = c.pz = u.z; if (c.k === 1) { c.px += c.o[0]; c.pz += c.o[1]; } lanza(id, u, T);
        }
      }
    },
    puntos: id => m?.b[id]?.n || 0, orden: id => { const b = m?.b[id]; return !b ? 1e9 : b.f > 0 ? b.n * 1e4 + b.f : 1e7 + lejos(h, b.x, b.z); },
    nota: id => { const b = m?.b[id]; return !b ? '' : b.f > 0 ? C[id].s ? '' : 'dentro' : b.f < 0 ? 'fuera' : round(lejos(h, b.x, b.z)) + ' m'; },
    toque(k, x, y, ms) {
      if (k === 'baja') { if (puedo()) D = gesto.baja(x, y, ms); return; } if (!D) return; if (k === 'mueve') { if (gesto.mueve(x, y, ms)) hecho('mira'); return; }
      const t = gesto.sube(x, y, ms); D = ap = null; if (!t || !puedo()) return;
      hecho(); buzz(20); const c = C[yo], q = suelta(t); ult = q.p; c.k++; lanza(yo, q, T); envio = { k: c.k - 1, a: q.a, p: q.p, c: q.c, te: q.te }; manda();
    },
    camara(f, u = 0) { mundo.cala(0); if (f === 'vuelo') return panoramica(u); if (f === 'cara') { const [x, z] = h.tee, y = alSuelo(x, z); return [x + 1.6, y + 2.4, z - 5.6, x, y + 1.1, z + .6, 4]; } if (rep) mundo.cala(cala, 0); else if (T > 0 && m && !m.fin && !C[sigo].dentro) mundo.cala(hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]) > 0 ? cala : 0, C[sigo].s ? 0 : 13); return cam; },
    guia() {
      const b = m?.b[yo]; if (!b || m.fin) return ['', '']; if (!puedo()) return ['', '']; const dd = lejos(h, C[yo].x, C[yo].z);
      return b.n ? [dd < 14 ? 'Suave, a la cesta' : 'Desliza rápido hacia arriba', b.n >= TOPE - 2 ? `Te quedan ${TOPE - b.n}` : m.pri && m.pri !== yo ? '¡Corre, que se acaba!' : 'Arrastra despacio para mirar'] : ['Desliza rápido hacia arriba', T % 8 < 4 ? 'Con mucha curva, el disco gira' : 'Por el aro, vuela más'];
    },
    hud() { if (!m || m.fin) return ''; const [ux, uz] = mirada(sigo, C[sigo].x, C[sigo].z), w = m.w * -uz, v = soy && C[yo].s && T - C[yo].t0 < 1.8, z = !v && puedo() && zona(), p = ap ? ap.p : v ? ult : 0; return (abs(m.w) > .12 ? cartel(abs(w) < .1 ? m.w : w) : '') + (ap || v || z ? `<div class="sr-fuerza"><i style="height:${round(p)}%"></i>${z ? `<u style="bottom:${z[0]}%;height:${max(4, z[1] - z[0])}%"></u>` : ''}</div>` : ''); },
    fuera() { const b = m?.b[yo], c = C[yo]; if (!soy || !b || !b.f && !c.dentro || c.s || T < (c.fuera || 0) + 1.6) return ''; const q = m.j.filter(i => !m.b[i].f).length; return b.f < 0 ? 'Demasiados lanzamientos: al siguiente' : q ? `Dentro en ${b.n}. ${q === 1 ? 'Falta uno' : `Faltan ${q}`}` : 'Ya están todos'; },
    gesto() {
      if (!puedo() || D) return null; const x = innerWidth / 2, y = innerHeight * .66; if (m.b[yo].n) return { k: 'desliza', id: 'mira', x: x - innerWidth * .2, y, dx: innerWidth * .4, dy: 0, dur: 2.6 };
      return { k: 'desliza', x, y, dx: 0, dy: -innerHeight * .24, dur: 1.15 };
    },
    estado: () => ({ modo: 'disco', listo: puedo(), m, x: C[yo]?.x, z: C[yo]?.z, M: MODOS[d], T, yaw }),
    frame(dt, ahora) {
      if (ahora >= 0) T = ahora; const TM = rep ? rep.te + rep.s.t : T, [cx, cz] = cesta(h, cambio, TM), vert = innerHeight > innerWidth; ces.G.position.set(cx, by, cz); ces.frame(dt); mundo.sopla = m?.w || 1; A.tormenta(cambio === 'huracan' && !!m && !m.fin); brisa.m.position.set(C[sigo].s?.x ?? C[sigo].px, 0, C[sigo].s?.z ?? C[sigo].pz); brisa.frame(dt, m && !m.fin ? m.w * .8 : 0);
      h.moviles.forEach((o, i) => { const g = mov[i]; if (o.t === 'aspas') { g.rotation.z = TM / o.per * PI * 2; return; } const x = movil(o, TM), va = movil(o, TM + .1) - x; g.position.set(x, o.t === 'barco' ? -.25 + Math.sin(T * 2 + i) * .06 : abs(Math.sin(T * 6 + i)) * .07, o.z); g.rotation.y += ((va > 0 ? 0 : PI) - g.rotation.y) * min(1, dt * 5); if (o.t === 'barco') g.rotation.z = Math.sin(T * 1.7 + i) * .05; });
      if (d === 'volcan' && (erupta -= dt) < 0) { erupta = .16; const a = Math.random() * 6.28; mundo.chispas(Math.cos(a) * 14.4, 0, -18.2 + Math.sin(a) * 18.7, 3, 5, [0xffe27a, 0xff8a1f, 0xf0401f], .15); }
      if (envio && T - vino > .7) { if (T - envio.te > 13) { envio = null; const b = m.b[yo], c = C[yo]; Object.assign(c, { k: b.k, x: b.x, z: b.z, px: b.x, pz: b.z, dentro: false, aro: 0, va: null, listo: true }); } else if (T < m.lim + 8) manda(); }   // se repite hasta que el anfitrión lo cuenta: un mensaje perdido no te quita el lanzamiento
      if (m?.pri && !prisa && !m.fin && (C[m.pri]?.dentro || C[m.pri]?.no)) { prisa = true; if (m.pri !== yo && soy && !m.b[yo].f && T < m.lim - 5) { A.turn(); pop(`¡${round(m.lim - T)} segundos!`, `${marca(jug(m.pri))} ya la ha metido`, ...ARRIBA()); } }
      altos.frame(dt, T, mundo); ver(); apuesta(); lentoAhora = false;
      for (const id of ids) {
        const c = C[id], u = c.u, mia = id === yo; if (c.no) continue; const s = c.s;
        if (mia && m && !envio && !s && !c.dentro && !c.va && !c.pend && !c.tumbo && !fiesta) { const b = m.b[id]; if (b && !b.f && b.k === c.k && (!b.g || b.g.t === c.gv) && hypot(b.x - c.x, b.z - c.z) > .3) { c.x = c.px = b.x; c.z = c.pz = b.z; } }   // el anfitrión manda
        if (s) {
          const ve0 = mia || id === sigo, w = c.tg && !(s.t > c.tg.t + .1) ? c.tg.t : c.tc, da = !!c.tg && w === c.tg.t; if (ve0 && w && s.t > w - (da ? .25 : .4) && s.t < w + .1 && c.lag < 3 && T - c.t0 - c.lag < s.t + .3) { c.lag += dt * (da && s.t >= w ? .9 : .72); if (id === sigo) { lentoAhora = true; if (!c.avisado) { c.avisado = 1; A.lenta(); } } } else c.avisado = 0;   // CÁMARA LENTA: el disco se retrasa un poco en tu pantalla justo al llegar a la cesta o a un amigo
          let q = 0; while (!s.fin && s.t < T - c.t0 - c.lag && q++ < 1200) s.paso();
          for (; c.ve < s.ev.length; c.ve++) { const [k, t, x, y, z] = s.ev[c.ve], ve = mia || id === sigo; if (T - c.t0 - c.lag > t + 1) continue; if (k === 'turbo') { mundo.chispas(x, y, z, 26, 7, FIESTA, .16); altos.pasa(x, y, z); if (ve) { A.turbo(); if (mia) { mundo.golpe(.3); buzz(30); pop('¡Turbo!', '', ...ARRIBA()); } } } else if (k === 'aire') { mundo.chispas(x, y, z, 12, 3, [0xffffff, 0xd9f6ff], .13); if (ve) A.soplido(); } else if (k === 'salta') { mundo.chispas(x, 0, z, 18, 4.5, [0xffffff, 0x9fe4ff], .14); if (ve) { A.agua(); if (mia) pop('¡Rebota!', '', ...ARRIBA()); } } else if (k === 'suelo') { mundo.chispas(x, y, z, 5, 2, h.tema === 'arena' ? 0xf3dca4 : 0xb6ec9a, .1); if (ve) A.cae(); } else if (k === 'aro' || k === 'escupe') { ces.suena(k === 'escupe' ? 1 : .5); mundo.chispas(x, y, z, 12, 4, [0xffffff, 0xffcf6e], .12); if (ve) { A.aro(); if (mia) { mundo.golpe(.3); buzz(40); if (k === 'aro') pop('¡Al hierro!', '', ...ARRIBA()); } } } else if (['pino', 'cactus', 'muro', 'aspas', 'vaca', 'barco'].includes(k)) { mundo.chispas(x, y, z, 14, 3.6, k === 'pino' ? [0x63c15f, 0x86d873, 0x3f9a4a] : k === 'vaca' ? [0xffffff, 0x3a2c28] : [0xe9dcc0, 0xffffff], .16, k === 'pino'); if (ve) { k === 'vaca' ? A.muu() : A.choca2(k === 'pino'); if (mia) { buzz(40); pop({ pino: '¡Al pino!', cactus: '¡Pincha!', muro: '¡Al muro!', aspas: '¡Zas, el aspa!', vaca: '¡Muuu!', barco: '¡Al barco!' }[k], '', ...ARRIBA()); } } } }
          if (c.tg && !c.dio && s.t >= c.tg.t) { c.dio = 1; const o = C[c.tg.v], ve = mia || id === sigo || c.tg.v === yo; if (o && !o.s && !o.va && !(m.b[c.tg.v].f)) { mundo.chispas(o.px, alSuelo(o.px, o.pz) + 1.2, o.pz, 24, 6, [0xffffff, 0xffcf6e, o.col], .18); if (ve) { A.choca2(false); mundo.golpe(.5); } } }
          const aj = c.k === 1 ? max(0, 1 - s.t / .5) : 0; c.dis.position.set(s.x + c.o[0] * aj, s.y, s.z + c.o[1] * aj); c.rot += dt * (s.fin ? 0 : s.toca ? 7 : 17); const l = hypot(s.vx, s.vz) || 1; c.dis.rotation.set(-s.vx / l * 0 + (s.vx / l) * -s.inc * .75, c.rot, -s.inc * .75 * (-s.vz / l), 'ZXY'); if (!s.toca && Math.random() < dt * (id === sigo ? 40 : 200 / (ids.length + 8))) mundo.chispas(s.x, s.y, s.z, 1, .2, c.col, .13);
          if (s.fin) acaba(id);
        }
        // el muñeco: lanza, corre hasta el disco y vuelve a cargar
        if (c.gesto) { c.gesto = max(0, c.gesto - dt * 2.2); }
        if (c.dentro && !c.s) { const n = ids.length, i = (c.n || 1) - 1, a = PI * (1.12 + (i % 10) / 9 * .76), r = 2.6 * (K > 2 ? 1.4 : 1) + Math.floor(i / 10) * 1.1, x = h.cesta[0] + Math.cos(a) * r, z = h.cesta[1] + Math.sin(a) * r; c.cx = x; c.cz = z; if (T - (c.fuera || 0) > .9 && !c.aro) { c.aro = 1; c.va = [c.px, c.pz, x, z, T, c.rapido || !c.fuera ? .01 : 1.1]; c.x = x; c.z = z; } const q = (i % 6) / 6 * 6.28; c.dis.visible = true; c.dis.position.set(cx + Math.cos(q) * .3 * K, by + (.68 + Math.floor(i / 6) * .1 + i % 6 * .012) * K, cz + Math.sin(q) * .3 * K); c.dis.rotation.set(.06, q, .05); c.dis.scale.setScalar(.8); }
        if (c.pend && !c.s && !c.va && !c.tumbo) { const g = c.pend, o = C[g.de], b = m.b[id]; if (!o || !o.s || o.s.t >= g.s || T > g.t + 3) { c.pend = null; c.tumbo = [c.px, c.pz, b.x, b.z, T]; c.x = b.x; c.z = b.z; c.listo = false; c.castigo = T; const ve = mia || g.de === yo || id === sigo;
          if (ve) A.discazo(); if (mia) { D = ap = null; mundo.golpe(.9); buzz([80, 40, 80]); pop('¡Discazo!', `Te ha dado ${marca(jug(g.de))}`, ...ARRIBA()); } else if (g.de === yo) { buzz([30, 30, 60]); pop('¡Discazo!', `A ${marca(jug(id))}`, ...ARRIBA()); } } }
        let sube = 0; if (c.tumbo) { const [x0, z0, x1, z1, t0] = c.tumbo, q = min(1, max(0, (T - t0) / 1.05)); c.px = x0 + (x1 - x0) * q; c.pz = z0 + (z1 - z0) * q; sube = Math.sin(q * PI) * 3.4; u.corre = 0; u.G.rotation.x = -q * PI * 4; if (q >= 1) { c.tumbo = null; u.G.rotation.x = 0; c.listo = true; mundo.chispas(c.px, alSuelo(c.px, c.pz) + .1, c.pz, 14, 3, h.tema === 'arena' ? 0xf3dca4 : 0xb6ec9a, .13); if (mia) { yaw = 0; A.cae(); } } }
        else if (c.va) { const [x0, z0, x1, z1, t0, dur] = c.va, q = min(1, (T - t0) / dur); c.px = x0 + (x1 - x0) * q; c.pz = z0 + (z1 - z0) * q; u.corre = q < 1 ? 1 : 0; if (q < 1) c.mira = atan2(x1 - x0, z1 - z0); else { c.va = null; if (!c.dentro) { c.listo = true; c.dis.visible = false; if (mia) { yaw = 0; A.coge(); } } } }
        else if (!c.s) { u.corre = 0; if (!c.dentro && !c.listo && T > (c.castigo || 0) + 1.1 && !(m?.b[id]?.f < 0)) { c.listo = true; c.u.gesto = ''; if (c.k === 1 && !mia) { c.px = c.x + c.o[0]; c.pz = c.z + c.o[1]; } } if (!fiesta) { const [ux, uz] = mirada(id, c.px, c.pz); c.mira = c.dentro ? atan2(h.cesta[0] - c.px, h.cesta[1] + 3 - c.pz) : atan2(ux, uz); if (c.dentro && T - (c.fuera || 0) > 2.1 && u.gesto !== 'gana' && T - (c.fuera || 0) < 4) u.haz('gana'); if (c.dentro && T - (c.fuera || 0) > 5 && u.gesto === 'gana') u.gesto = ''; } }
        c.sube = sube; const y = alSuelo(c.px, c.pz) + sube; u.suelo = y; u.G.position.x = c.px; u.G.position.z = c.pz; if (c.mira !== undefined && !fiesta) { let g = c.mira - u.G.rotation.y; g = atan2(Math.sin(g), Math.cos(g)); u.G.rotation.y += g * min(1, dt * 12); } u.frame(dt);
        c.mano.visible = c.listo && !c.dentro && !c.va && !c.tumbo;
        // brazo: el disco se lleva atrás cruzando el cuerpo y sale de revés
        if (!fiesta && !c.dentro && !c.va) { if (mia && D) { const f = .35 + (ap ? ap.p / 100 : 0) * .6; u.cu.rotation.y = .25 + f * 1.05; u.bd.rotation.set(-1.35, 0, .5 + f * .75); u.ca.rotation.y = -f * .9; } else if (c.gesto) { const k = 1 - c.gesto, q = min(1, k * 3.4); u.cu.rotation.y = 1 - q * 1.9; u.bd.rotation.set(-1.4, 0, 1.1 - q * 2.3); } else if (c.listo) u.bd.rotation.set(-.75, 0, .15); }
        const enAire = c.dis.visible && !c.dentro; c.sb.visible = !!c.s && enAire && !!h.suelo(c.dis.position.x, c.dis.position.z); if (c.sb.visible) c.sb.position.set(c.dis.position.x, alSuelo(c.dis.position.x, c.dis.position.z) + .03, c.dis.position.z); if (!c.dentro) c.dis.scale.setScalar(id === sigo ? 1.15 : .85);
        if (enAire && !c.s && c.va) { c.dis.position.set(c.dx, alSuelo(c.dx, c.dz) + .08, c.dz); c.dis.rotation.set(0, c.rot, 0); }
      }
      if (rep) repite(dt); else if (m?.fin && m.rep && !fiesta && !rep0 && ids.includes(m.rep.id) && !C[m.rep.id].no && T < m.f + 1.5) { rep0 = 1; rep = { ...m.rep, s: new Vuelo(h, m.rep.x, m.rep.z, m.rep, m.w, m.s), t: 0, total: new Vuelo(h, m.rep.x, m.rep.z, m.rep, m.w, m.s).entero().t }; rep.lag = T - m.f; mundo.corta(); A.lenta(); letrero.hidden = false; letrero.innerHTML = `<small>El tiro del hoyo</small><b>${rico(marca(jug(rep.id)))}</b><span>${rep.m} m${rep.d ? ' y dentro' : ''}</span>`; }
      // a quién se sigue: a ti; cuando acabas, a quien esté volando o más cerca
      if (m && (!soy || C[yo].dentro || m.b[yo].f) && T > (soy ? (C[yo].fuera || 0) + 1.6 : 0)) { const c = C[sigo], v = m.j.filter(i => !C[i].dentro && !(m.b[i].f < 0)); if (!v.includes(sigo) && !c.s && T > (c.fuera || 0) + 1.5 || !c.s && T > cambia) { const q = v.filter(i => C[i].s), L = (q.length ? q : v).sort((a, b) => lejos(h, C[a].x, C[a].z) - lejos(h, C[b].x, C[b].z)); if (L.length && L[0] !== sigo) sigo = L[0]; cambia = T + 3; } }
      const c = C[sigo], s = c.s, [ux, uz] = mirada(sigo, c.px, c.pz), y0 = alSuelo(c.px, c.pz);
      if (rep?.cam) cam = rep.cam; else if (m?.fin && !m.gan.length) cam = [cx + 5, by + 5, cz + 8, cx, by + 1.4, cz, 2.5];
      else if (s) { const l = hypot(s.vx, s.vz), dx = l > 1.5 ? s.vx / l : c.cx1 ?? ux, dz = l > 1.5 ? s.vz / l : c.cz1 ?? uz; c.cx1 = (c.cx1 ?? dx) + (dx - (c.cx1 ?? dx)) * min(1, dt * 4); c.cz1 = (c.cz1 ?? dz) + (dz - (c.cz1 ?? dz)) * min(1, dt * 4); const r = vert ? 7 : 6; cala = r - 1.2; cam = [s.x - c.cx1 * r, max(s.y, alSuelo(s.x, s.z)) + 2.6, s.z - c.cz1 * r, s.x + c.cx1 * 5, s.y - .4, s.z + c.cz1 * 5, 9]; if (lentoAhora) {   // de frente: desde detrás de la cesta (o de quien va a recibir), mirando cómo llega el disco
          const o = c.tg && s.t <= c.tg.t + .1 && C[c.tg.v]; if (!lentoAntes) c.foco = o ? [o.px, alSuelo(o.px, o.pz), o.pz] : [cx, by, cz]; const [fx, fy, fz] = c.foco, l2 = o ? 5 : 5.4 * (K > 2 ? 1.5 : 1), al = o ? 2 : 2.1 * K; cala = o ? 2 : 3.6;
          cam = [fx + c.cx1 * l2 - c.cz1 * 1.3, fy + al + (o ? .4 : .9), fz + c.cz1 * l2 + c.cx1 * 1.3, o ? o.px : fx, fy + (o ? 1 + (o.sube || 0) * .7 : 1.9 * K), o ? o.pz : fz, 9]; } }
      else if (c.dentro || c.fuera && T - c.fuera < .55 && !c.va) { const q = atan2(c.px - cx, c.pz - cz); cam = c.dentro ? [cx + Math.sin(T * .3) * 3, by + 3.6 * (K > 2 ? 1.5 : 1), cz + 6.6 * (K > 2 ? 1.4 : 1), cx, by + 1.5 * K, cz, 3] : [...cam.slice(0, 6), 3]; }
      else { c.cx1 = c.cz1 = undefined; const r = vert ? 6 : 5, lx = -uz * (vert ? .9 : 1.5); cala = r - .6; cam = [c.px - ux * r + lx, y0 + (vert ? 3.9 : 3), c.pz - uz * r - (ux * -(vert ? .9 : 1.5)), c.px + ux * 7, y0 + 1.5, c.pz + uz * 7, D ? 14 : T < (m?.T0 || 0) + .5 ? 4 : 5]; }
      if (lentoAhora !== lentoAntes) { lentoAntes = lentoAhora; cam[6] = 999; }   // corte seco al entrar y al salir de la cámara lenta
      if (c.dentro && !s) libra(cam, cx, by + 1.8 * K, cz);
      // quien se pone delante de la cámara no se dibuja
      const kx = mundo.cam.position.x, kz = mundo.cam.position.z; if (c.dentro && T > corte && tapa(kx, mundo.cam.position.y, kz)) { corte = T + 1; mundo.corta(); }   // si al ir de uno a otro cruza un pino, corta de golpe
      const L2 = hypot(c.px - kx, c.pz - kz); for (const id of ids) { const o = C[id]; if (o.no) continue; const dd = hypot(o.px - kx, o.pz - kz); o.u.G.visible = rep || m?.fin || id === sigo || dd > 3 && (s || dd > L2 + .15); }
      if (cambio === 'noche' && ahora >= 0) mundo.foco(cx, by + 1.6 * K, cz, 2.6 * K, .9);
      { const v = s && !rep && !c.dentro && T - c.t0 > .25, n = v ? round(hypot(s.x - c.ox, s.z - c.oz)) : 0; cuenta.hidden = !v || n < 5; if (!cuenta.hidden) { const t = `${n} m`; if (cuenta.firstChild.textContent !== t) cuenta.firstChild.textContent = t; const oro = n >= 45 && n > c.recA; if (cuenta.classList.contains('oro') !== oro) cuenta.classList.toggle('oro', oro); const q = oro ? '¡Récord del hoyo!' : c.recA >= 20 ? `Récord: ${c.recA} m` : ''; if (cuenta.lastChild.textContent !== q) cuenta.lastChild.textContent = q; } }
      // la cesta siempre se encuentra: su distancia flota encima, o en el borde si queda fuera
      const on = m && !m.fin && ahora >= 0; meta.hidden = !on || c.dentro; if (!meta.hidden) { let [x, y] = mundo.pantalla(cx, by + 3.7 * K, cz); const px = mundo.cam.matrixWorldInverse.elements, zv = px[2] * cx + px[6] * by + px[10] * cz + px[14]; if (zv > 0) { x = innerWidth - x; y = innerHeight * .4; } const x1 = max(46, min(innerWidth - (vert ? 110 : 46), x)), y1 = max(vert ? 178 : 98, min(innerHeight * .8, y)); meta.style.transform = `translate(${x1.toFixed(1)}px,${y1.toFixed(1)}px)`; const q = `${round(hypot(cx - (s ? s.x : c.px), cz - (s ? s.z : c.pz)))} m`; if (metros.textContent !== q) metros.textContent = q; }
    },
    repitiendo: () => !!rep || !!m?.fin && !!m.rep && !rep0 && !fiesta && T < m.f + 1.5, final(gan) { if (fiesta) return; acabaRep(); cuenta.hidden = true; fiesta = true; for (const id of ids) { C[id].tumbo = C[id].pend = null; C[id].u.G.rotation.x = 0; } D = ap = null; mundo.cala(0); apu.hidden = true; for (const id of ids) { const c = C[id]; c.u.corre = 0; c.va = null; c.u.G.rotation.y = atan2(h.cesta[0] - c.px, h.cesta[1] + 6 - c.pz); if (c.dentro) c.u.G.rotation.y = 0; c.u.haz(gan.includes(id) ? 'gana' : c.dentro ? 'saluda' : 'pierde'); } },
  };
}

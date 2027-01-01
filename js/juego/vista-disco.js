// EL HOYO en pantalla: arrastras hacia atrás y sueltas; con el disco en el aire, tocas un lado para que gire. Cada uno va a su ritmo y los discos de todos se ven a la vez.
import * as THREE from 'three';
import { muneco, solid, boxGeo, sombra, mezcla } from '../motor/voxel.js';
import { ARRIBA, viento as cartel } from '../motor/comun.js';
import { createBrisa } from '../motor/brisa.js';
import { marca, cab, rico } from '../motor/cabeza.js';
import { HOYOS } from './hoyos.js';
import { Vuelo, MODOS, cesta, movil, rumbo, talla, lejos, TOPE, GIROS, MANO } from './modos/disco.js';
import { createCesta, createDisco } from './cesta.js';
import { tiros } from './textos.js';
const { hypot, min, max, abs, round, atan2, PI } = Math, FIESTA = [0xffcf6e, 0xf0503c, 0xffffff, 0x4fc3e8, 0x7cc56c], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const vaca = () => solid([[1.8, .8, .9, 0xffffff, 0, .95, 0], [.6, .5, .92, 0x3a2c28, -.35, 1.05, 0], [.4, .4, .92, 0x3a2c28, .55, .85, 0], [.6, .6, .6, 0xffffff, 1.15, 1.35, 0], [.3, .3, .62, 0xff9ec4, 1.42, 1.22, 0], [.1, .12, .64, 0x2a1c12, 1.2, 1.5, 0], [.14, .24, .8, 0xe9d9b0, 1.05, 1.74, 0], [.26, .16, .4, 0xff9ec4, -.3, .5, 0], ...[-.65, .65].flatMap(x => [-.28, .28].map(z => [.26, .6, .26, 0x3a2c28, x, .3, z])), [.08, .6, .08, 0x3a2c28, -.95, .9, 0]]);
const barco = () => solid([[2.6, .5, 1.3, 0xc0563c, 0, -.05, 0], [2.2, .16, 1.1, 0xf2d08a, 0, .26, 0], [.12, 1.7, .12, 0x7a4a2a, 0, 1, 0], [1.1, 1, .08, 0xfff6e4, .3, 1.15, .02], [.5, .3, .1, 0xf0503c, .2, 1.95, 0]]);
export function vistaDisco({ d, s: cambio, caja, mundo, ids, yo, jug, A, pop, buzz, act, hecho }) {
  const h = HOYOS[d], G = new THREE.Group(), C = {}, soy = ids.includes(yo), K = talla(cambio), ces = createCesta(K), by = h.alto(...h.cesta); mundo.actores.add(G); G.add(ces.G);
  let m = null, T = 0, D = null, ap = null, giro = 0, sigo = soy ? yo : ids[0], cambia = 0, corte = 0, envio = null, vino = 0, fiesta = false, cam = [0, 5, 20, 0, 1, 0, 3], prisa = false, erupta = 1, ideal = null, idealK = '';
  // lo que se mueve
  const mov = h.moviles.map(o => { const g = o.t === 'vaca' ? vaca() : o.t === 'barco' ? barco() : solid([[.5, .5, .4, 0x6b3b22, 0, 0, 0], ...[0, 1].flatMap(q => [-1, 1].flatMap(s => { const f = (a, b, x, y, c, z = 0) => q ? [b, a, .12, c, y * s, x * s, z] : [a, b, .12, c, x * s, y * s, z]; return [f(o.r, .14, o.r / 2, 0, 0x8a5a36), f(o.r * .72, .5, o.r * .62, .2, 0xfff6e4, .02), f(o.r * .3, .5, o.r * .42, .2, 0xf0503c, .04)]; }))]); G.add(g); if (o.t === 'aspas') g.position.set(o.x, o.y, o.z); return g; });
  const brisa = createBrisa({ cam: mundo.cam, ancho: 9, carriles: [[2.4, 9], [3.2, 4], [1.8, 0], [3.6, -3], [2.6, -7], [4, 6], [3, -10]] }); G.add(brisa.m);
  const puntos = Array.from({ length: 9 }, () => { const q = new THREE.Mesh(boxGeo([[.17, .17, .17, 0xffffff, 0, 0, 0]]), new THREE.MeshBasicMaterial({ color: 0xffffff })); q.visible = false; G.add(q); return q; });
  // capa propia: distancia a la cesta, lados para girar y apuestas
  const capa = document.createElement('div'); capa.className = 'db-capa'; capa.innerHTML = '<div class="db-meta"><b></b><i></i></div><div class="db-lado iz"><svg viewBox="0 0 11 11" shape-rendering="crispEdges"><path d="M5 0h2v3h4v5H7v3H5V9H4V8H3V7H1V6H0V5h1V4h2V3h1V2h1z"/></svg></div><div class="db-lado de"><svg viewBox="0 0 11 11" shape-rendering="crispEdges"><path d="M6 0H4v3H0v5h4v3h2V9h1V8h1V7h2V6h1V5h-1V4H8V3H7V2H6z"/></svg></div><div class="db-apu" hidden></div>'; caja.append(capa);
  const [meta, izq, der, apu] = capa.children, metros = meta.firstChild; for (const e of ['pointerdown', 'pointerup']) apu.addEventListener(e, x => x.stopPropagation()); let firmaA = '';
  apu.addEventListener('click', e => { const b = e.target.closest('[data-ap]'); if (!b || m.b[yo]?.ap) return; A.option(); buzz(15); act({ ap: b.dataset.ap }); });
  // en el saque, los demás esperan a los lados y su disco sale igualmente del mismo punto que el tuyo
  const hueco = i => { const f = Math.floor(i / 6), q = i % 6; return [(q < 3 ? -1 : 1) * (1.7 + (q % 3) * 1.05), .5 + f * 1.15]; }, otros = ids.filter(i => i !== sigo);
  ids.forEach(id => { const col = parseInt(jug(id).color.slice(1), 16), u = muneco(id, jug(id).color, jug(id)), o = id === sigo ? [0, 0] : hueco(otros.indexOf(id)), dis = createDisco(col), sb = sombra(.34), mano = createDisco(col, .8); mano.position.set(0, -.62, .12); u.bd.add(mano); G.add(u.G, dis, sb); dis.visible = sb.visible = false;
    C[id] = { u, col, dis, sb, mano, o, x: h.tee[0], z: h.tee[1], px: h.tee[0] + o[0], pz: h.tee[1] + o[1], k: 0, s: null, t0: 0, va: null, sale: 0, listo: true, dentro: false, rot: 0 }; });
  const alSuelo = (x, z) => h.suelo(x, z)?.[0] ?? 0;
  function lanza(id, t, t0) { const c = C[id]; c.s = new Vuelo(h, c.x, c.z, t, m.w, m.s); c.t0 = t0; c.t = t; c.listo = false; c.sale = T; c.va = null; c.ve = 0; c.dis.visible = true; c.mano.visible = false; c.gesto = 1; if (id === sigo || id === yo) A.lanza(t.p / 100); mundo.chispas(c.x, alSuelo(c.x, c.z) + .2, c.z, 6, 2.4, 0xffffff, .1); }
  // cae el disco: a la cesta, al agua o al suelo
  function acaba(id) {
    const c = C[id], s = c.s, mia = id === yo, ve = mia || id === sigo, van = m.b[id].n + (c.k > m.b[id].k ? 1 : 0); c.s = null; c.fuera = T; if (T - c.t0 > s.t + 4) c.rapido = 1;
    if (s.fin === 'dentro') { c.dentro = true; c.n = ids.filter(i => C[i].dentro).length; ces.suena(); const uno = van === 1, [cx, cz] = cesta(h, m.s, T); if (!c.rapido) { A.cadenas(ve ? 1 : .45); mundo.chispas(cx, by + 1.7 * K, cz, uno ? 90 : 34, uno ? 8 : 5, uno ? FIESTA : [0xffcf6e, 0xffffff, c.col], .18, true); if (uno) { A.ovacion(.9); mundo.golpe(.9); mundo.destello(.45); } } if (mia) { uno ? A.pleno() : A.great(); buzz(uno ? [60, 40, 60, 40, 160] : [40, 30, 80]); pop(uno ? '¡Hoyo en uno!' : '¡Dentro!', uno ? 'Increíble' : `en ${tiros(van)}`, ...ARRIBA()); } else if (!c.rapido && uno) pop('¡Hoyo en uno!', marca(jug(id)), ...ARRIBA()); }
    else if (s.fin === 'suelo') { const q = s.queda, dd = lejos(h, ...q), de = lejos(h, c.x, c.z); c.va = [c.px, c.pz, q[0], q[1], T, min(1.25, .35 + hypot(q[0] - c.px, q[1] - c.pz) * .055)]; c.dx = s.x; c.dz = s.z; c.x = q[0]; c.z = q[1]; if (mia) { if (s.ev.some(e => e[0] === 'escupe')) pop('¡La escupe!', 'Demasiado fuerte', ...ARRIBA()); else if (dd < 1.9 * K) { A.good(); pop('¡Casi!', 'A un palmo', ...ARRIBA()); } else if (dd < 5) { A.good(); pop('¡Bien!', `a ${round(dd)} m`, ...ARRIBA()); } else pop(dd > de + 1 ? 'Uy, más lejos' : `${round(dd)} m`, dd > de + 1 ? '' : 'hasta la cesta', ...ARRIBA()); } }
    else { c.va = null; c.dis.visible = false; if (!c.rapido) { mundo.chispas(s.x, max(-.4, s.y), s.z, 24, 5, s.fin === 'lava' ? [0xffe27a, 0xff8a1f, 0xf0401f] : [0xffffff, 0x9fe4ff], .15); if (ve) A.agua(); } if (mia) { pop(s.fin === 'agua' ? '¡Al agua!' : s.fin === 'lava' ? '¡A la lava!' : '¡Fuera!', 'Uno de castigo y repites', ...ARRIBA()); buzz([60, 40, 60]); c.u.haz('pierde'); } c.castigo = T; }
  }
  const puedo = () => { const b = m?.b[yo]; return !!b && !b.f && !m.fin && C[yo].listo && !C[yo].dentro && !envio && T >= m.T0 && T < m.lim; };
  const vuelo = () => soy && C[yo].s && !C[yo].s.fin && !C[yo].s.toca ? C[yo].s : null;
  // cuánta fuerza pide un tiro corto y recto: se marca en la barra solo cuando ya estás cerca
  function zona() { const c = C[yo], k = c.x + '|' + c.z; if (k === idealK) return ideal; idealK = k; ideal = null; if (lejos(h, c.x, c.z) > 10) return null; const L = []; for (let p = 4; p <= 80; p += 2) if (new Vuelo(h, c.x, c.z, { a: 0, p, te: T }, 0, m.s === 'andante' ? '' : m.s).entero().fin === 'dentro') L.push(p); return ideal = L.length ? [L[0], L.at(-1)] : null; }
  function apunta(x, y) { const dx = x - D[0], dy = y - D[1], l = hypot(dx, dy); if (dy < 6 || l < innerHeight * .025) { ap = null; return; } ap = { p: round(min(100, l / (innerHeight * .3) * 100)), a: round(max(-200, min(200, -dx / max(dy, 24) * 62))), g: '' }; }
  function ver() { if (!ap) { for (const p of puntos) p.visible = false; return; } const c = C[yo], s = new Vuelo(h, c.x, c.z, { ...ap, te: T }, m.w, m.s); puntos.forEach((q, i) => { while (s.t < .1 * (i + 1) && !s.fin) s.paso(); q.visible = !s.fin; q.position.set(s.x, s.y, s.z); q.scale.setScalar(1.2 - i * .075); }); }
  // la cámara no se mete en un pino ni detrás de un muro: se acerca hasta donde se ve, y sube
  const tapa = (x, y, z) => h.pinos.some(([a, b, q]) => { const k = y - alSuelo(a, b); return k < q + .3 && hypot(x - a, z - b) < (k < 1.1 ? .5 : 1.75 * (1 - k / q * .6)); }) || h.muros.some(([w, a, f, , cx, cy, cz]) => abs(x - cx) < w / 2 + .5 && abs(y - cy) < a / 2 + .4 && abs(z - cz) < f / 2 + .5);
  const limpia = (x0, y0, z0, x, y, z) => { for (let i = 1; i <= 10; i++) { const q = i / 10; if (tapa(x0 + (x - x0) * q, y0 + (y - y0) * q, z0 + (z - z0) * q)) return false; } return true; };
  function libra(L, x, y, z) { for (const sube of [0, 1.4, 3, 5]) for (const k of [1, .8, .62, .48]) { const a = x + (L[0] - x) * k, b = y + (L[1] - y) * k + sube, c = z + (L[2] - z) * k; if (limpia(x, y, z, a, b, c)) { L[0] = a; L[1] = b; L[2] = c; return L; } } L[0] = x + (L[0] - x) * .35; L[1] = y + 6.5; L[2] = z + (L[2] - z) * .35; return L; }   // rodeado: desde arriba
  // hacia dónde mira tu muñeco y la cámara: a la ruta y, si apuntas de lado, hacia donde apuntas. Así se ve el atajo antes de soltar
  const mirada = (id, x, z) => { const [a, b] = rumbo(h, cambio, x, z, T); if (id !== yo || !ap) return [a, b]; const q = Math.atan(ap.a / 100) * .9, c = Math.cos(q), s = Math.sin(q); return [a * c - b * s, b * c + a * s]; };
  const manda = () => { vino = T; act(envio); };
  function apuesta() {   // quien ya la ha metido apuesta por el siguiente
    const b = m?.b[yo], on = !!b && b.f > 0 && b.o.length > 1 && !m.fin && T > (C[yo].fuera || 0) + 1.4 && !C[yo].s, k = on ? `${b.o}|${b.ap}|${b.pt}` : ''; if (k === firmaA) return; firmaA = k; apu.hidden = !on; if (!on) return;
    apu.innerHTML = b.pt ? `<b>${b.pt > 0 ? '¡Acertaste!' : 'No ha sido'}</b><small>${b.pt > 0 ? '+1 punto' : 'Otra vez será'}</small>` : b.ap ? `<b>Vas con ${rico(marca(jug(b.ap)))}</b><small>Si la mete antes, +1 punto</small>` : `<b>¿Quién la mete antes?</b><div>${b.o.map(i => `<button data-ap="${esc(i)}" style="--c:${jug(i).color}">${cab(jug(i))}${esc(jug(i).name)}</button>`).join('')}</div><small>Si aciertas, +1 punto</small>`; if (b.pt > 0) A.good();
  }
  return {
    G, C, libra, pista: cambio ? 'especial' : 'game', fuera_() { capa.remove(); },
    state(x) {
      const nuevo = !m; m = x;
      for (const id of ids) {
        const b = m.b[id], c = C[id]; if (!b || !m.j.includes(id)) { c.u.G.visible = c.dis.visible = c.sb.visible = false; c.no = true; continue; }
        if (id === yo && envio && b.k > envio.k) envio = null;
        if (b.k > c.k) {
          const tarde = nuevo || b.k > c.k + 1 && !b.u, u = b.u; c.k = b.k; if (tarde && T > b.va || nuevo && T <= 0) { c.x = c.px = b.x; c.z = c.pz = b.z; if (b.f > 0) { c.dentro = true; c.n = ids.filter(i => C[i].dentro).length; } c.listo = !b.f; continue; }
          if (c.s) { c.s = null; } c.va = null; c.x = c.px = u.x; c.z = c.pz = u.z; if (c.k === 1) { c.px += c.o[0]; c.pz += c.o[1]; } lanza(id, u, T);
        } else if (id === yo && !envio && !c.s && !c.dentro && b.k === c.k && (abs(b.x - c.x) > .3 || abs(b.z - c.z) > .3)) { c.x = c.px = b.x; c.z = c.pz = b.z; c.va = null; }   // el anfitrión manda
      }
    },
    puntos: id => m?.b[id]?.n || 0, orden: id => { const b = m?.b[id]; return !b ? 1e9 : b.f > 0 ? b.n * 1e4 + b.f : 1e7 + lejos(h, b.x, b.z); },
    nota: id => { const b = m?.b[id]; return !b ? '' : b.f > 0 ? C[id].s ? '' : 'dentro' : b.f < 0 ? 'fuera' : round(lejos(h, b.x, b.z)) + ' m'; },
    toque(k, x, y) {
      if (k === 'baja') { if (puedo()) { D = [x, y]; return; } if (vuelo()) { giro = x < innerWidth / 2 ? -1 : 1; hecho('gira'); A.gira(); buzz(10); } return; }
      if (k === 'mueve') { if (D) { apunta(x, y); C[yo].u.fuerza = ap ? ap.p / 100 : 0; } else if (giro) giro = x < innerWidth / 2 ? -1 : 1; return; }
      giro = 0; if (!D) return; const t = ap; D = ap = null; if (!t || t.p < 4 || !puedo()) return;
      hecho(); buzz(20); const c = C[yo]; c.k++; envio = null; lanza(yo, { ...t, te: round(T * 100) / 100 }, T); act({ v: 1, k: c.k - 1, te: T });
    },
    camara(f) { if (f === 'cara') { const [x, z] = h.tee, y = alSuelo(x, z); return [x + 1.6, y + 2.4, z - 5.6, x, y + 1.1, z + .6, 4]; } return cam; },
    guia() {
      const b = m?.b[yo]; if (!b || m.fin) return ['', '']; if (vuelo()) return ['Toca un lado para girar', '']; if (ap) return ['Suelta para lanzar', '']; if (!puedo()) return ['', '']; const dd = lejos(h, C[yo].x, C[yo].z);
      return b.n ? [dd < 10 ? 'Suave, a la cesta' : 'Otra vez desde aquí', b.n >= TOPE - 2 ? `Te quedan ${TOPE - b.n}` : m.pri && m.pri !== yo ? '¡Corre, que se acaba!' : ''] : ['Arrastra hacia atrás y suelta', 'De lado, buscas el atajo'];
    },
    hud() { if (!m || m.fin) return ''; const [ux, uz] = rumbo(h, m.s, C[sigo].x, C[sigo].z, T), w = m.w * -uz, z = ap && zona(); return (abs(m.w) > .12 ? cartel(abs(w) < .1 ? m.w : w) : '') + (ap ? `<div class="sr-fuerza"><i style="height:${ap.p}%"></i>${z ? `<u style="bottom:${z[0]}%;height:${max(4, z[1] - z[0])}%"></u>` : ''}</div>` : ''); },
    fuera() { const b = m?.b[yo], c = C[yo]; if (!soy || !b || !b.f && !c.dentro || c.s || T < (c.fuera || 0) + 1.6) return ''; const q = m.j.filter(i => !m.b[i].f).length; return b.f < 0 ? 'Demasiados lanzamientos: al siguiente' : q ? `Dentro en ${b.n}. ${q === 1 ? 'Falta uno' : `Faltan ${q}`}` : 'Ya están todos'; },
    gesto() {
      if (puedo() && !D) { const p = mundo.pantalla(C[yo].x, alSuelo(C[yo].x, C[yo].z) + .8, C[yo].z), y = min(p[1], innerHeight * .62); return { k: 'desliza', x: p[0], y, dx: 0, dy: innerHeight * .17 }; }
      const v = vuelo(); if (v && v.t > .3 && !giro) { const [cx, cz] = cesta(h, m.s, T), lado = (cx - v.x) * -v.vz + (cz - v.z) * v.vx > 0; return { k: 'toca', id: 'gira', x: innerWidth * (lado ? .8 : .2), y: innerHeight * .66, urge: false }; } return null;
    },
    estado: () => ({ modo: 'disco', listo: puedo(), m, x: C[yo]?.x, z: C[yo]?.z, M: MODOS[d], T }),
    frame(dt, ahora) {
      if (ahora >= 0) T = ahora; const [cx, cz] = cesta(h, cambio, T), vert = innerHeight > innerWidth; ces.G.position.set(cx, by, cz); ces.frame(dt); mundo.sopla = m?.w || 1; A.tormenta(cambio === 'huracan' && !!m && !m.fin); brisa.frame(dt, m && !m.fin ? m.w * .8 : 0);
      h.moviles.forEach((o, i) => { const g = mov[i]; if (o.t === 'aspas') { g.rotation.z = T / o.per * PI * 2; return; } const x = movil(o, T), va = movil(o, T + .1) - x; g.position.set(x, o.t === 'barco' ? -.25 + Math.sin(T * 2 + i) * .06 : abs(Math.sin(T * 6 + i)) * .07, o.z); g.rotation.y += ((va > 0 ? 0 : PI) - g.rotation.y) * min(1, dt * 5); if (o.t === 'barco') g.rotation.z = Math.sin(T * 1.7 + i) * .05; });
      if (d === 'volcan' && (erupta -= dt) < 0) { erupta = .16; const a = Math.random() * 6.28; mundo.chispas(Math.cos(a) * 8.6, 0, -5 + Math.sin(a) * 8.6, 2, 3.4, [0xffe27a, 0xff8a1f, 0xf0401f], .15); }
      if (envio && T - vino > .7) { if (T - envio.te > 13) { envio = null; const b = m.b[yo], c = C[yo]; Object.assign(c, { k: b.k, x: b.x, z: b.z, px: b.x, pz: b.z, dentro: false, aro: 0, va: null, listo: true }); } else if (T < m.lim + 8) manda(); }   // se repite hasta que el anfitrión lo cuenta: un mensaje perdido no te quita el lanzamiento
      if (m?.pri && !prisa && !m.fin) { prisa = true; if (m.pri !== yo && soy && !m.b[yo].f && T < m.lim - 5) { A.turn(); pop(`¡${round(m.lim - T)} segundos!`, `${marca(jug(m.pri))} ya la ha metido`, ...ARRIBA()); } }
      ver(); apuesta();
      for (const id of ids) {
        const c = C[id], u = c.u, mia = id === yo; if (c.no) continue; const s = c.s;
        if (s) {
          let q = 0; while (!s.fin && s.t < T - c.t0 && q++ < 400) { if (mia && c.k > (m.b[yo]?.k || 0)) { const i = Math.floor(s.t * GIROS + 1e-6); while (s.g.length <= i && s.g.length < 100) s.g.push(giro + 1); } s.paso(); }
          for (; c.ve < s.ev.length; c.ve++) { const [k, t, x, y, z] = s.ev[c.ve], ve = mia || id === sigo; if (T - c.t0 > t + 1) continue; if (k === 'suelo') { mundo.chispas(x, y, z, 5, 2, h.tema === 'arena' ? 0xf3dca4 : 0xb6ec9a, .1); if (ve) A.cae(); } else if (k === 'aro' || k === 'escupe') { ces.suena(k === 'escupe' ? 1 : .5); mundo.chispas(x, y, z, 12, 4, [0xffffff, 0xffcf6e], .12); if (ve) { A.aro(); if (mia) { mundo.golpe(.3); buzz(40); if (k === 'aro') pop('¡Al hierro!', '', ...ARRIBA()); } } } else if (['pino', 'cactus', 'muro', 'aspas', 'vaca', 'barco'].includes(k)) { mundo.chispas(x, y, z, 14, 3.6, k === 'pino' ? [0x63c15f, 0x86d873, 0x3f9a4a] : k === 'vaca' ? [0xffffff, 0x3a2c28] : [0xe9dcc0, 0xffffff], .16, k === 'pino'); if (ve) { k === 'vaca' ? A.muu() : A.choca2(k === 'pino'); if (mia) { buzz(40); pop({ pino: '¡Al pino!', cactus: '¡Pincha!', muro: '¡Al muro!', aspas: '¡Zas, el aspa!', vaca: '¡Muuu!', barco: '¡Al barco!' }[k], '', ...ARRIBA()); } } } }
          const aj = c.k === 1 ? max(0, 1 - s.t / .5) : 0; c.dis.position.set(s.x + c.o[0] * aj, s.y, s.z + c.o[1] * aj); c.rot += dt * (s.fin ? 0 : s.toca ? 7 : 17); const l = hypot(s.vx, s.vz) || 1; c.dis.rotation.set(-s.vx / l * 0 + (s.vx / l) * -s.inc * .75, c.rot, -s.inc * .75 * (-s.vz / l), 'ZXY'); if (!s.toca && Math.random() < dt * (id === sigo ? 40 : 200 / (ids.length + 8))) mundo.chispas(s.x, s.y, s.z, 1, .2, c.col, .13);
          if (s.fin) { const propio = mia && c.k > (m.b[yo]?.k || 0); if (propio) { envio = { k: c.k - 1, a: c.t.a, p: c.t.p, te: c.t.te, g: s.g.join('').replace(/1+$/, '') }; giro = 0; } acaba(id); if (propio) manda(); }
        }
        // el muñeco: lanza, corre hasta el disco y vuelve a cargar
        if (c.gesto) { c.gesto = max(0, c.gesto - dt * 2.2); }
        if (c.dentro && !c.s) { const n = ids.length, i = (c.n || 1) - 1, a = PI * (1.12 + (i % 10) / 9 * .76), r = 2.6 * (K > 2 ? 1.4 : 1) + Math.floor(i / 10) * 1.1, x = h.cesta[0] + Math.cos(a) * r, z = h.cesta[1] + Math.sin(a) * r; c.cx = x; c.cz = z; if (T - (c.fuera || 0) > .9 && !c.aro) { c.aro = 1; c.va = [c.px, c.pz, x, z, T, c.rapido || !c.fuera ? .01 : 1.1]; c.x = x; c.z = z; } const q = (i % 6) / 6 * 6.28; c.dis.visible = true; c.dis.position.set(cx + Math.cos(q) * .3 * K, by + (.68 + Math.floor(i / 6) * .1 + i % 6 * .012) * K, cz + Math.sin(q) * .3 * K); c.dis.rotation.set(.06, q, .05); c.dis.scale.setScalar(.8); }
        if (c.va) { const [x0, z0, x1, z1, t0, dur] = c.va, q = min(1, (T - t0) / dur); c.px = x0 + (x1 - x0) * q; c.pz = z0 + (z1 - z0) * q; u.corre = q < 1 ? 1 : 0; if (q < 1) c.mira = atan2(x1 - x0, z1 - z0); else { c.va = null; if (!c.dentro) { c.listo = true; c.dis.visible = false; if (mia) A.coge(); } } }
        else if (!c.s) { u.corre = 0; if (!c.dentro && !c.listo && T > (c.castigo || 0) + 1.1 && !(m?.b[id]?.f < 0)) { c.listo = true; c.u.gesto = ''; if (c.k === 1 && !mia) { c.px = c.x + c.o[0]; c.pz = c.z + c.o[1]; } } if (!fiesta) { const [ux, uz] = mirada(id, c.px, c.pz); c.mira = c.dentro ? atan2(h.cesta[0] - c.px, h.cesta[1] + 3 - c.pz) : atan2(ux, uz); if (c.dentro && T - (c.fuera || 0) > 2.1 && u.gesto !== 'gana' && T - (c.fuera || 0) < 4) u.haz('gana'); if (c.dentro && T - (c.fuera || 0) > 5 && u.gesto === 'gana') u.gesto = ''; } }
        const y = alSuelo(c.px, c.pz); u.suelo = y; u.G.position.x = c.px; u.G.position.z = c.pz; if (c.mira !== undefined && !fiesta) { let g = c.mira - u.G.rotation.y; g = atan2(Math.sin(g), Math.cos(g)); u.G.rotation.y += g * min(1, dt * 12); } u.frame(dt);
        c.mano.visible = c.listo && !c.dentro && !c.va;
        // brazo: el disco se lleva atrás cruzando el cuerpo y sale de revés
        if (!fiesta && !c.dentro && !c.va) { if (mia && ap) { const f = ap.p / 100; u.cu.rotation.y = .25 + f * 1.05; u.bd.rotation.set(-1.35, 0, .5 + f * .75); u.ca.rotation.y = -f * .9; } else if (c.gesto) { const k = 1 - c.gesto, q = min(1, k * 3.4); u.cu.rotation.y = 1 - q * 1.9; u.bd.rotation.set(-1.4, 0, 1.1 - q * 2.3); } else if (c.listo) u.bd.rotation.set(-.75, 0, .15); }
        const enAire = c.dis.visible && !c.dentro; c.sb.visible = !!c.s && enAire && !!h.suelo(c.dis.position.x, c.dis.position.z); if (c.sb.visible) c.sb.position.set(c.dis.position.x, alSuelo(c.dis.position.x, c.dis.position.z) + .03, c.dis.position.z); if (!c.dentro) c.dis.scale.setScalar(id === sigo ? 1.15 : .85);
        if (enAire && !c.s && c.va) { c.dis.position.set(c.dx, alSuelo(c.dx, c.dz) + .08, c.dz); c.dis.rotation.set(0, c.rot, 0); }
      }
      // a quién se sigue: a ti; cuando acabas, a quien esté volando o más cerca
      if (m && (!soy || C[yo].dentro || m.b[yo].f) && T > (soy ? (C[yo].fuera || 0) + 1.6 : 0)) { const c = C[sigo], v = m.j.filter(i => !C[i].dentro && !(m.b[i].f < 0)); if (!v.includes(sigo) && !c.s && T > (c.fuera || 0) + 1.5 || !c.s && T > cambia) { const q = v.filter(i => C[i].s), L = (q.length ? q : v).sort((a, b) => lejos(h, C[a].x, C[a].z) - lejos(h, C[b].x, C[b].z)); if (L.length && L[0] !== sigo) sigo = L[0]; cambia = T + 3; } }
      const c = C[sigo], s = c.s, [ux, uz] = mirada(sigo, c.px, c.pz), y0 = alSuelo(c.px, c.pz);
      if (m?.fin && !m.gan.length) cam = [cx + 5, by + 5, cz + 8, cx, by + 1.4, cz, 2.5];
      else if (s) { const l = hypot(s.vx, s.vz), dx = l > 1.5 ? s.vx / l : c.cx1 ?? ux, dz = l > 1.5 ? s.vz / l : c.cz1 ?? uz; c.cx1 = (c.cx1 ?? dx) + (dx - (c.cx1 ?? dx)) * min(1, dt * 4); c.cz1 = (c.cz1 ?? dz) + (dz - (c.cz1 ?? dz)) * min(1, dt * 4); const r = vert ? 5.4 : 4.6; cam = [s.x - c.cx1 * r, max(s.y, y0) + 2, s.z - c.cz1 * r, s.x + c.cx1 * 3.5, s.y - .2, s.z + c.cz1 * 3.5, 7]; libra(cam, s.x, s.y + .4, s.z); }
      else if (c.dentro || c.fuera && T - c.fuera < .55 && !c.va) { const q = atan2(c.px - cx, c.pz - cz); cam = c.dentro ? [cx + Math.sin(T * .3) * 3, by + 3.6 * (K > 2 ? 1.5 : 1), cz + 6.6 * (K > 2 ? 1.4 : 1), cx, by + 1.5 * K, cz, 3] : [...cam.slice(0, 6), 3]; }
      else { c.cx1 = c.cz1 = undefined; const cerca = max(0, 1 - lejos(h, c.px, c.pz) / 9), r = (vert ? 6 : 5) - cerca * .8, lx = -uz * (vert ? .9 : 1.5); cam = [c.px - ux * r + lx, y0 + (vert ? 3.7 : 2.9), c.pz - uz * r - (ux * -(vert ? .9 : 1.5)), c.px + ux * 5, y0 + (vert ? 1.5 : 1.7), c.pz + uz * 5, T < (m?.T0 || 0) + .5 ? 4 : 3.6]; libra(cam, c.px, y0 + 1.7, c.pz); }
      if (c.dentro && !s) libra(cam, cx, by + 1.8 * K, cz);
      // quien se pone delante de la cámara no se dibuja
      const kx = mundo.cam.position.x, kz = mundo.cam.position.z; if (T > corte && tapa(kx, mundo.cam.position.y, kz)) { corte = T + 1; mundo.corta(); }   // si al ir de uno a otro cruza un pino, corta de golpe
      const L2 = hypot(c.px - kx, c.pz - kz); for (const id of ids) { const o = C[id]; if (o.no) continue; const dd = hypot(o.px - kx, o.pz - kz); o.u.G.visible = m?.fin || id === sigo || dd > 3 && (s || dd > L2 + .15); }
      if (cambio === 'noche' && ahora >= 0) mundo.foco(cx, by + 1.6 * K, cz, 2.6 * K, .9);
      // la cesta siempre se encuentra: su distancia flota encima, o en el borde si queda fuera
      const on = m && !m.fin && ahora >= 0; meta.hidden = !on || c.dentro; if (!meta.hidden) { let [x, y] = mundo.pantalla(cx, by + 3.7 * K, cz); const px = mundo.cam.matrixWorldInverse.elements, zv = px[2] * cx + px[6] * by + px[10] * cz + px[14]; if (zv > 0) { x = innerWidth - x; y = innerHeight * .4; } const x1 = max(46, min(innerWidth - (vert ? 110 : 46), x)), y1 = max(vert ? 178 : 98, min(innerHeight * .8, y)); meta.style.transform = `translate(${x1.toFixed(1)}px,${y1.toFixed(1)}px)`; const q = `${round(hypot(cx - (s ? s.x : c.px), cz - (s ? s.z : c.pz)))} m`; if (metros.textContent !== q) metros.textContent = q; }
      const v = vuelo(); izq.classList.toggle('on', !!v); der.classList.toggle('on', !!v); izq.classList.toggle('ya', giro < 0); der.classList.toggle('ya', giro > 0);
    },
    final(gan) { if (fiesta) return; fiesta = true; D = ap = null; giro = 0; apu.hidden = true; for (const id of ids) { const c = C[id]; c.u.corre = 0; c.va = null; c.u.G.rotation.y = atan2(h.cesta[0] - c.px, h.cesta[1] + 6 - c.pz); if (c.dentro) c.u.G.rotation.y = 0; c.u.haz(gan.includes(id) ? 'gana' : c.dentro ? 'saluda' : 'pierde'); } },
  };
}

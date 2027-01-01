// DIRECTOR de la partida: lleva a cada móvil por confirmar → presentación → partido → resultado, a la misma hora en todos. Lo del juego está en juego/pantalla.js y sus vistas.
import { mundo, emblema } from '../juego/fondo.js';
import { TRANSICION } from './mundo.js';
import { DUR, PLANTON, espera, faltan } from './rondas.js';
import { createRepaso } from './repaso.js';
import { createMano } from './mano.js';
import { createCaras } from './caras.js';
import { OJO, TIC } from './dibujo.js';
import { cab, conCab, marca, rico } from './cabeza.js';
import { icono } from '../juego/iconos.js';
import { doble } from '../juego/reglas.js';
import { NOMBRES, LEMAS, HAZ, PRACTICA, SORPRESAS, titulo, dice } from '../juego/textos.js';
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, TINTE = '#ffc52e', FIESTA = [0xffcf6e, 0xff6b57, 0x4fc3e8, 0x7cc56c, 0xffffff], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// RELOJ común: cada mensaje trae la hora del anfitrión; el que menos ha tardado en llegar es el que manda
function createReloj() { let L = [], v = null, u = 0; const ya = () => performance.now() / 1000; return {
  hora(t) { const o = ya() - t; if (L.length && Math.abs(o - Math.min(...L)) > 1.5) { L = []; v = null; } L.push(o); if (L.length > 14) L.shift(); if (v === null) v = o; }, reinicia() { L = []; v = null; },
  get t() { if (v === null) return 0; const n = ya(), m = Math.min(...L); v += (m - v) * Math.min(1, (n - u) * 4); u = n; return n - v; } }; }
// VISTAS: { modo: crea }. crea({ mundo, ids, yo, jug, A, pop, buzz, act, hecho }) devuelve:
//   G: grupo de Three con lo suyo (el director lo quita y lo limpia) · C[id].u: el muñeco de cada uno, muneco(id, color, jug(id)) para que lleve su personaje · state(m) · frame(dt, T): T es la hora común (-1 en la presentación)
//   camara('cara' | 'juego') → [x, y, z, a dónde mira x, y, z, rapidez] · toque('baja' | 'mueve' | 'sube', x, y, ms) · puntos(id)
//   gesto() → qué enseña la mano ahora, o null · guia() → [frase, explicación] · final(gan): celebrar · estado(): para el piloto
//   y si hacen falta: hud() → html, nota(id) → texto junto al nombre, fuera() → «Eliminado» si ya no juegas, pista: 'especial' para otra música
export function createDirector({ box: raiz, act, me, A, pop, buzz, otroModo }, VISTAS) {
  const box = document.createElement('div'); box.className = 'sr-capa'; raiz.append(box); const mano = createMano(); raiz.append(mano.e);
  const reloj = createReloj(); let r = null, clave = '', vista = null, mio = false, hechos = {}, firma = '', firmaH = '', firmaL = '', hudT = 0, repaso = null, viendo = '', acabo = false;
  const jug = id => r?.players.find(p => p.id === id) || { id, name: 'Alguien', color: '#a8b4c4', score: 0 }, $$ = s => box.querySelector(s), una = (k, f) => { if (!hechos[k]) { hechos[k] = 1; f(); } }, alto = () => innerHeight > innerWidth;
  const caras = createCaras({ raiz, act, me, jug, A, buzz, partido: () => null });
  const quita = () => { mundo.clima(''); if (vista) { mundo.actores.remove(vista.G); vista.G.traverse(o => o.geometry?.dispose()); vista.fuera_?.(); vista = null; } };
  function monta() { quita(); const g = r.g, ids = g.m?.j || g.j; mio = ids.includes(me()); if (!ids.length || !VISTAS[g.d]) return; vista = VISTAS[g.d]({ d: g.d, s: g.s, caja: raiz, mundo, ids: [...ids], yo: me(), jug, A, pop, buzz, act: a => { act(a); }, hecho: id => mano.hecho('disco', id) }); mundo.pon(g.d + (g.s === 'hielo' ? 'hielo' : ''), 0); mundo.clima(g.s); mundo.alRayo = () => A.trueno(); }
  const marcador = () => {
    const u = vista.hud?.() || ''; if (u !== firmaH && performance.now() - hudT > 45) { firmaH = u; hudT = performance.now(); const e = $$('.sr-hud'); if (e) e.innerHTML = u; }
    const L = [...r.g.m.j].sort((a, b) => (b === me()) - (a === me()) || vista.orden(a) - vista.orden(b)).slice(0, 4), h = L.map(id => `<li class="${id === me() ? 'me' : ''}" style="--c:${jug(id).color}">${cab(jug(id))}<span>${esc(jug(id).name)}</span>${vista.nota?.(id) ? `<small>${esc(vista.nota(id))}</small>` : ''}<b>${vista.puntos(id)}</b></li>`).join(''); if (h !== firma) { firma = h; const e = $$('.sr-marc'); if (e) e.innerHTML = h; }
  };
  // CONFIRMAR: la ronda no empieza hasta que lo dicen todos
  const lista = L => { const n = L.map(marca); return n.length < 2 ? n[0] || '' : n.length < 4 ? n.slice(0, -1).join(', ') + ' y ' + n.at(-1) : `${n.slice(0, 2).join(', ')} y ${n.length - 2} más`; };
  function listos(t) {
    const g = r.g, b = $$('.sr-listo'); if (!b) return; const L = faltan(r), yo = !g.ok.includes(me()), solo = !yo && L.length && t > PLANTON, k = `${yo}${solo}${L.map(p => p.id)}`; b.hidden = g.fase === 'resultado' && t < 2.6; if (k === firmaL) return; const antes = firmaL; firmaL = k;
    b.className = 'sr-listo' + (yo ? '' : ' ya') + (g.pr && PRACTICA.length > 1 ? ' pr' : ''); b.innerHTML = g.pr ? yo ? `${PRACTICA.length > 1 ? '<button class="btn warm" data-otro-modo>Cambiar de juego</button>' : ''}<button class="btn gold">Otra vez</button>` : '<p>¡Allá vamos!</p>' : yo ? `<button class="btn gold">¡A por el hoyo ${g.n + 1}!</button><small>${L.length > 1 ? 'Empieza al confirmar todos' : 'Solo faltas tú'}</small>` : `<p>${L.length ? `Falta${L.length > 1 ? 'n' : ''} ${rico(lista(L))}` : '¡Allá vamos!'}</p>${solo ? '<button class="btn warm">Seguir sin esperar</button>' : ''}`;
    for (const li of box.querySelectorAll('[data-id]')) if (g.ok.includes(li.dataset.id) && !li.classList.contains('ok')) { li.classList.add('ok'); li.insertAdjacentHTML('beforeend', TIC); if (antes) A.listo(g.ok.length); }
  }
  // la mano pulsa el botón hasta que confirmas. Con dos botones dorados para elegir, va de uno a otro
  let boton = null, sitio = null, medido = 0;
  function invita(dt, t) {
    const L = t > (r.g.fase === 'resultado' ? 3.2 : .9) && !r.g.ok.includes(me()) ? box.querySelectorAll('.sr-listo:not([hidden]) .gold') : [], i = Math.floor(t / 2.8) % L.length, b = L[i] || null, n = performance.now();
    if (b !== boton || n - medido > 400) { boton?.classList.remove('pulsa'); boton = b; medido = n; const q = b?.getBoundingClientRect(); sitio = q && { k: 'toca', x: q.right - (L.length > 1 ? 8 : 28), y: q.top + q.height * .42, dur: 1.4, urge: true, fijo: true, id: 'ok' + i }; }
    mano.frame('listo', sitio, dt); boton?.classList.toggle('pulsa', mano.pulsa);
  }
  raiz.addEventListener('click', e => { const b = e.target.closest('.sr-listo button'); if (!b || !r?.g || !espera(r.g)) return; if ('otroModo' in b.dataset) return otroModo(); if (r.g.ok.includes(me())) return act({ listo: 2 }); A.enter(); buzz(20); act({ listo: 1, n: r.g.n }); });
  // MIRANDO: franjas de cine, colores apagados y un rótulo con el ojo. txt vacío = estás jugando
  function mirando(txt) {
    if (txt === viendo) return; const cambia = !txt !== !viendo; viendo = txt; let e = $$('.sr-mira'); if (cambia) { mundo.apaga(txt ? 1 : 0); $$('.sr-marco')?.classList.toggle('mira', !!txt); if (!txt) return e?.remove(); }
    if (!e) { e = document.createElement('div'); e.className = 'sr-mira'; box.append(e); } e.innerHTML = `${OJO}<div><b>Estás mirando</b><small>${rico(txt)}</small></div>`;
  }
  const rotulo = () => `<div class="sr-ronda"><small>Hoyo</small><b>${Math.max(1, r.g.n)}</b><small>de ${r.opts.rondas}</small></div>`;
  function fase(f, tarde) {   // entra en una fase. tarde: ya iba empezada (acabas de llegar)
    hechos = {}; firma = firmaH = firmaL = viendo = ''; acabo = false; mundo.apaga(0); mano.empieza(); caras.ve(f !== 'intro'); if (f !== 'partido') repaso = null; dice.t = dice.s = ''; const g = r.g;
    if (f === 'listos') { quita(); mundo.pon('plaza', 0); box.innerHTML = `${rotulo()}<ul class="sr-gente">${r.players.map((p, i) => `<li data-id="${p.id}" style="--c:${p.color};--i:${i}">${conCab(p)}</li>`).join('')}</ul><div class="sr-listo"></div>`; }
    if (f === 'intro') { monta(); intro(); }
    if (f === 'partido') { if (!vista) monta(); box.innerHTML = `<div class="sr-marco" style="--tin:${TINTE}"></div><ul class="sr-marc"></ul><div class="sr-hud"></div>`; A.pista(vista?.pista || 'game'); if (!tarde) { A.pito(); pop('¡Ya!', ''); } }
    if (f === 'resultado') resultado(tarde);
  }
  // PRESENTACIÓN: qué se juega y contra quién. Con dos, cara a cara; con más, todos los nombres
  function intro() {
    const g = r.g, ids = g.j; if (!ids.length) { box.innerHTML = ''; dice.t = 'Espera un momento'; return; } const dep = `${g.s ? `<p class="db-sor"><b>${esc(SORPRESAS[g.s][0])}</b> ${esc(SORPRESAS[g.s][1])}</p>` : ''}<div class="sr-dep">${icono(g.d)}<b>${esc(NOMBRES[g.d])}</b><small>${esc(doble(r) ? 'Último hoyo: todo vale doble' : LEMAS[g.d])}</small></div>`, tira = (id, c) => `<div class="sr-tira ${c}" style="--c:${jug(id).color}">${cab(jug(id))}<b>${esc(jug(id).name)}</b></div>`;
    if (ids.length > 2) { box.innerHTML = `<div class="sr-marco" style="--tin:${TINTE}"></div><div class="sr-duelo todos" style="--tin:${TINTE}"><div class="sr-arriba"><div class="sr-tira der" style="--c:#6a45b8"><b>${g.pr ? 'Práctica' : `Hoyo ${g.n} de ${r.opts.rondas}`}</b></div><ul>${ids.map((id, i) => `<li style="--c:${jug(id).color};--i:${i}">${conCab(jug(id))}</li>`).join('')}</ul></div><div class="sr-abajo">${dep}</div></div>`; return; }
    const yo = mio ? me() : ids[0]; box.innerHTML = `<div class="sr-marco" style="--tin:${TINTE}"></div><div class="sr-duelo n2" style="--tin:${TINTE}"><div class="sr-arriba">${tira(ids.find(i => i !== yo), 'der')}</div><div class="sr-vs">VS</div><div class="sr-abajo">${dep}${tira(yo, 'izq')}</div></div>`;
  }
  function resultado(tarde) {
    const g = r.g, m = g.m, ult = g.n >= r.opts.rondas, gan = m?.gan || [], yo = gan.includes(me()), n = g.sube[me()] || 0, t = mio && m ? titulo(g.d, m, me()) : gan.length ? `Gana ${marca(jug(gan[0]))}` : 'Nadie la mete'; if (!vista) monta(); const sub = !mio ? '' : m?.b[me()]?.pt > 0 ? 'Apuesta acertada: +1' : !gan.length ? 'Nadie la mete' : yo ? '' : `Gana ${lista(gan.map(jug))}, con ${m.b[gan[0]].n}`;   // el título habla de ti; debajo, quién ha ganado
    if (vista && m) { vista.state(m); vista.final(gan); } A.pista('game'); if (mio && !tarde) { yo ? A.pleno() : n ? A.great() : A.bad(); buzz(yo ? [60, 40, 60, 40, 160] : 60); }
    box.innerHTML = `<div class="sr-fin ${n ? 'si' : ''}"><b>${rico(t)}</b>${sub ? `<small>${rico(sub)}</small>` : ''}</div>`; repaso = createRepaso({ box, jug: r.players, sube: g.sube, yo: me(), titulo: g.pr ? 'Práctica' : ult ? 'Último hoyo' : `Hoyo ${g.n} de ${r.opts.rondas}`, A, buzz, quieto: quieto || tarde }); if (!ult) { const b = document.createElement('div'); b.className = 'sr-listo'; b.hidden = true; box.append(b); $$('.sr-tabla').classList.add('con'); }
    const c = yo && vista?.C[me()]?.u.G.position; if (c) mundo.chispas(c.x, 2.6, c.z, 90, 7, FIESTA, .2, true);
  }
  const plaza = (t, vel) => mundo.mira(0, alto() ? 4.6 : 4, alto() ? 15 : 10.5, 0, alto() ? 2.2 : 3.6, 0, vel);
  // cada fotograma según la fase; t: segundos dentro de ella; T: hora común
  const F = {
    listos(dt, t) { emblema.G.visible = true; emblema.frame(dt, t); plaza(t, 1.6); listos(t); invita(dt, t); },
    intro(dt, t) {   // el campo se transforma en ola, caen los muñecos, se les ve la cara y la cámara baja a su sitio
      emblema.G.visible = mundo.campo === 'plaza0'; if (!vista) return; vista.G.visible = t > TRANSICION - .5; if (t > TRANSICION - .5) una('cae', () => { A.drop(); mundo.golpe(.3); }); vista.G.position.y = Math.max(0, (TRANSICION - .1 - t) * 14); vista.frame(dt, -1);
      // tres planos: el campo entero, la panorámica del recorrido y tu muñeco. Entre uno y otro, corte
      const A0 = TRANSICION + .5, A1 = DUR.intro - 2.1; if (t < A0) mundo.mira(Math.sin(t * .6) * 12, 58, 94, 0, 0, 4, 3);
      else if (t < A1) { mundo.mira(...vista.camara('vuelo', quieto ? 1 : (t - A0) / (A1 - A0))); una('pano', () => { mundo.corta(); $$('.sr-duelo')?.classList.add('fuera'); }); }
      else if (t < DUR.intro - .8) { mundo.mira(...vista.camara('cara')); una('cara', () => mundo.corta()); } else mundo.mira(...vista.camara('juego'));
    },
    partido(dt, t, T) {
      emblema.G.visible = false; const m = r.g.m; if (!vista || !m) return; vista.G.visible = true; vista.G.position.y = 0; vista.frame(dt, T); mundo.mira(...vista.camara('juego')); marcador();
      const fuera = m.fin ? '' : mio ? vista.fuera?.() || '' : 'Entras en el próximo hoyo'; mirando(fuera); [dice.t, dice.s] = mio && !fuera && !m.fin ? vista.guia() : ['', ''];
      const ges = mio && !fuera && !m.fin ? vista.gesto() : null; if (mano.frame('disco', ges, dt) && ges && !dice.t) dice.t = HAZ[ges.id ? `disco:${ges.id}` : 'disco'] || '';
      if (m.fin && !acabo && !vista.repitiendo?.()) { acabo = true; vista.final(m.gan); if (mio) m.gan.includes(me()) ? A.great() : A.bad(); }
    },
    resultado(dt, t, T) { repaso?.frame(t); listos(t); invita(dt, t); if (!vista) return; vista.frame(dt, T); const c = vista.C[r.g.m?.gan?.[0]]?.u.G; if (c) { const a = c.rotation.y + Math.sin(t * .5) * .5; const y = c.position.y, x = c.position.x, z = c.position.z, L = [x + Math.sin(a) * 7, y + 3, z + Math.cos(a) * 7, x, y + (alto() ? .9 : 1), z, 3]; mundo.mira(...(vista.libra?.(L, x, y + 1.6, z) || L)); } },   // la cámara va a la cara de quien gana
  };
  const toque = k => e => { if (r?.g?.fase !== 'partido' || !mio || !vista || r.g.m?.fin) return; if (k !== 'mueve') mano.toca(k === 'baja'); if (k === 'baja') try { raiz.setPointerCapture(e.pointerId); } catch {} vista.toque(k, e.clientX, e.clientY, performance.now()); }; for (const [ev, k] of [['pointerdown', 'baja'], ['pointermove', 'mueve'], ['pointerup', 'sube'], ['pointercancel', 'sube']]) raiz.addEventListener(ev, toque(k));
  return {
    begin(room) { r = room; clave = ''; quita(); box.innerHTML = ''; mano.empieza(); caras.limpia(); caras.ve(false); reloj.reinicia(); },
    hora(t) { reloj.hora(t); },
    state(room) { r = room; reloj.hora(room.time); const g = room.g, c = g.n + g.fase; if (c !== clave) { const antes = clave; clave = c; fase(g.fase, room.time - g.ini > 1.5 || !antes && g.fase !== 'listos'); } if (g.m && vista) vista.state(g.m); },
    fx(f) { caras.llega(f); },
    frame(dt, room) { r = room; if (!room.g || !clave) return; const T = reloj.t; F[room.g.fase]?.(Math.min(dt, .05), Math.max(0, T - room.g.ini), T); },
    clear() { quita(); A.tormenta(false); A.brasas(false); mano.empieza(); caras.limpia(); caras.ve(false); mundo?.apaga(0); box.innerHTML = ''; clave = ''; dice.t = dice.s = ''; },
    estado: () => r?.g?.fase === 'partido' && mio && vista && !r.g.m.fin ? vista.estado() : null, get vista() { return vista; }, reloj,
  };
}

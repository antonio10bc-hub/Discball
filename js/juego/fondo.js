// ESCENA de detrás en portada, sala y confirmaciones: la plaza con el EMBLEMA del juego y cuatro muñecos que saludan. En la partida la lleva motor/director.js.
import * as THREE from 'three';
import { createMundo } from '../motor/mundo.js';
import { muneco, solid } from '../motor/voxel.js';
import { createCesta, createDisco } from './cesta.js';
export let mundo = null, emblema = null;
// EMBLEMA: la cesta gigante. Un disco enorme le da vueltas y, cada poco, se cuela en las cadenas
function createEmblema() {
  const G = new THREE.Group(), c = createCesta(2.3), dis = createDisco(0xf0503c, 2.9), dos = createDisco(0x4f9fe8, 1.7); G.position.z = -1.5; G.add(c.G, dis, dos, solid([[4.4, .3, 4.4, 0x5fb450, 0, .1, 0], [3.4, .3, 3.4, 0x86d467, 0, .3, 0]])); c.G.position.y = .4; let t = 0, dentro = false;
  return { G, frame(dt) { t += dt; const u = t % 6.4, a = u * 2.05 + .6, k = Math.max(0, Math.min(1, (u - 4.1) / .5)), q = k * k, r = 3.5 * (1 - q) + .15; if (k >= 1 && !dentro) { dentro = true; c.suena(1); mundo.chispas(0, 4.4, -1.2, 20, 5, [0xffcf6e, 0xffffff, 0xf0503c], .22, true); } if (k < 1) dentro = false; const cae = Math.max(0, u - 4.6), sube = Math.min(1, u / .5);
    dis.position.set(Math.sin(a) * r, k < 1 ? 4.7 + Math.sin(u * 1.7) * .7 : Math.max(2.35, 4.2 - cae * cae * 12), Math.cos(a) * r); dis.scale.setScalar(2.9 * (k < 1 ? sube : Math.max(.001, u > 6 ? 1 - (u - 6) / .35 : 1))); dis.rotation.set(Math.cos(a) * .35 * (1 - q), t * 6 * (1 - k * .9), -Math.sin(a) * .35 * (1 - q));
    const b = -t * 1.3; dos.position.set(Math.sin(b) * 4, 2.6 + Math.sin(t * 1.1) * .8, Math.cos(b) * 2.6); dos.rotation.set(.25, t * 7, .2); c.frame(dt); } };
}
export function createScene(canvas) {
  mundo = createMundo(canvas); emblema = createEmblema(); mundo.scene.add(emblema.G); mundo.pon('plaza', 0, true);
  const g = ['#4f9fe8', '#ff6b57', '#7cc56c', '#ffcf6e'].map((c, i) => { const u = muneco('demo' + i * 5, c); u.G.position.set([-3.4, 3.3, -1.9, 2.2][i], 0, [1.6, 1.9, 3.6, 4][i]); u.G.rotation.y = [.7, -.6, .25, -.3][i]; mundo.scene.add(u.G); return u; }); let prox = 2;
  mundo.mira(0, 6.2, 17, 0, 2.6, 0); mundo.corta();
  return { mundo, frame(dt, t, juega) {
    for (const u of g) { u.G.visible = !juega; if (!juega) u.frame(dt); }
    // la cámara deja el emblema entre el título y las tarjetas; tumbado o en ordenador, a la izquierda
    if (!juega) { if (mundo.campo !== 'plaza0') mundo.pon('plaza', 0); emblema.G.visible = true; emblema.frame(dt, t); const alto = innerHeight > innerWidth; mundo.mira(Math.sin(t * .16) * 5, alto ? 6.5 : 5.4, alto ? 22 : 15, alto ? 0 : -5.4, alto ? (innerHeight < 760 ? 4.6 : 1.9) : 4.4, 0, 2); if ((prox -= dt) < 0) { prox = 1.4 + Math.random() * 2; g[Math.random() * 4 | 0].haz('saluda'); } }
    mundo.frame(dt, t);
  } };
}

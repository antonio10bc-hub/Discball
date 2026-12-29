// LA CESTA: poste, bandeja de rejas, cadenas y aro de arriba. La misma pieza vale para el juego y, en gigante, para la portada.
import * as THREE from 'three';
import { solid, mezcla } from '../motor/voxel.js';
const G1 = 0xc4ccd8, G2 = 0x97a2b4, G3 = 0xe6ebf2, AM = 0xffc52e;
const aro = (n, r, w, h, d, y, c) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [w, h, d, typeof c === 'function' ? c(i) : c, Math.sin(a) * r, y, Math.cos(a) * r, a]; });
export function createCesta(k = 1) {
  const G = new THREE.Group(), cad = new THREE.Group(); G.scale.setScalar(k);
  G.add(solid([[.7, .1, .7, 0x6d7688, 0, .05, 0], [.14, 2.75, .14, G2, 0, 1.38, 0],
    ...aro(16, .84, .36, .08, .09, .98, G3), ...aro(16, .84, .36, .08, .09, .56, G1), ...aro(16, .84, .07, .4, .07, .77, G2),   // la bandeja, con sus rejas
    ...[-.6, -.3, 0, .3, .6].flatMap(x => { const l = 2 * Math.sqrt(.8 * .8 - x * x); return [[.05, .05, l, G2, x, .55, 0], [l, .05, .05, G1, 0, .54, x]]; }),
    ...aro(16, .74, .32, .3, .1, 2.36, i => i % 2 ? AM : 0xffdf7a), ...[0, 1].map(i => [1.4, .06, .08, G2, 0, 2.26, 0, i * Math.PI / 2]),
    [.08, .7, .08, 0xffffff, 0, 3.05, 0], [.62, .36, .06, 0xf0503c, .34, 3.2, 0]]));
  const eslabon = []; for (const [n, r0, r1, y1, dy] of [[12, .68, .2, 1.12, 0], [6, .4, .14, 1.3, .5]]) for (let i = 0; i < n; i++) { const a = (i + dy) / n * Math.PI * 2; for (let q = 0; q < 8; q++) { const f = q / 7, r = r0 + (r1 - r0) * Math.pow(f, .75); eslabon.push([q % 2 ? .05 : .1, .13, q % 2 ? .1 : .05, q % 2 ? G3 : mezcla(G1, .96), Math.sin(a) * r, 2.2 + (y1 - 2.2) * f, Math.cos(a) * r, a]); } }
  cad.add(solid(eslabon)); G.add(cad); let s = 0, t = 0;
  return { G, k, suena(v = 1) { s = v; }, frame(dt) { t += dt; s = Math.max(0, s - dt * 1.1); cad.rotation.y = Math.sin(t * 27) * .3 * s; cad.scale.set(1 + Math.sin(t * 33) * .22 * s, 1, 1 + Math.cos(t * 29) * .22 * s); } };
}
// el disco: plano, con borde claro y un dibujo en el centro para que se note que gira
export const createDisco = (c, k = 1) => { const m = solid([[.44, .1, .84, c, 0, 0, 0], [.84, .1, .44, c, 0, 0, 0], [.66, .1, .66, c, 0, 0, 0], [.4, .03, .4, 0xffffff, 0, .06, 0], [.2, .035, .2, mezcla(c, .7), 0, .065, 0], [.14, .032, .3, 0xffffff, 0, .055, .28], [.5, .07, .9, mezcla(c, .78), 0, -.05, 0], [.9, .07, .5, mezcla(c, .78), 0, -.05, 0]]); m.scale.setScalar(k); return m; };

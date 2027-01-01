// LO QUE ALARGA LOS LANZAMIENTOS, en pantalla: los aros dan un empujón y las corrientes de aire suben el disco. Dónde están lo dice hoyos.js; lo que hacen, modos/disco.js.
import * as THREE from 'three';
import { solid } from '../motor/voxel.js';
const anillo = (n, r, w, h, d, c) => solid(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [w, h, d, c[i % c.length], Math.sin(a) * r, 0, Math.cos(a) * r, a]; }));
export function createAltos(h) {
  const G = new THREE.Group(), caliente = h.tema === 'lava';
  const aros = h.aros.map(([x, y, z, r, dx, dz]) => { const e = new THREE.Group(), g = anillo(16, r + .1, .74, .34, .3, [0xffcf6e, 0xf0503c]); e.position.set(x, y, z); e.rotation.y = Math.atan2(dx, dz); const t = new THREE.Group(); t.rotation.x = Math.PI / 2; t.add(g); e.add(t, solid([[.16, .5, .16, 0xffffff, 0, r + .55, 0], [.7, .34, .1, 0xffffff, 0, r + .9, 0]])); G.add(e); return { e, g, x, y, z, p: 0 }; });
  const aires = h.aires.map(([x, z, r, alto]) => { const y = h.alto(x, z), L = Array.from({ length: 5 }, (_, i) => { const g = anillo(12, r * .86, r * .3, .12, .16, caliente ? [0xff8a1f, 0xffe27a] : [0xffffff, 0xbfeaff]); G.add(g); g.position.set(x, y, z); return { g, i }; }); return { x, y, z, r, alto: alto - 1.5, L, s: Math.random() }; });
  return {
    G, pasa(x, y, z) { for (const o of aros) if (Math.hypot(o.x - x, o.y - y, o.z - z) < 4) o.p = 1; },
    frame(dt, T, mundo) {
      for (const o of aros) { o.p = Math.max(0, o.p - dt * 1.6); o.g.rotation.y += dt * (1 + o.p * 12); o.e.scale.setScalar(1 + Math.sin(T * 3 + o.x) * .03 + o.p * .45); }
      for (const o of aires) { for (const { g, i } of o.L) { const k = ((T * .34 + i / 5) % 1 + 1) % 1; g.position.y = o.y + .15 + k * o.alto; g.rotation.y = T * 1.4 + i; g.scale.setScalar(Math.max(.001, Math.min(1, k * 6, (1 - k) * 4)) * (.8 + k * .25)); } if ((o.s -= dt) < 0) { o.s = .28; const a = Math.random() * 6.28, q = Math.random() * o.r * .8; mundo.chispas(o.x + Math.cos(a) * q, o.y + .3, o.z + Math.sin(a) * q, 1, 4, caliente ? 0xff8a1f : 0xffffff, .12); } }
    },
  };
}

// CAMPOS: cada uno dice, casilla a casilla (medio metro), a qué altura está el suelo y de qué color; null es hueco. La forma de los hoyos está en hoyos.js; aquí se les da color y decorado.
// «plaza» es la de la portada, la sala y las confirmaciones; los demás se llaman como su hoyo. Con «hielo» detrás, el mismo hoyo helado.
import { ruido, hierba, arbol } from '../motor/decorado.js';
import { mezcla } from '../motor/voxel.js';
import { HOYOS } from './hoyos.js';
const VER = [0x3f9a4a, 0x4fae52, 0x63c15f, 0x86d873];
// pino de copa ancha: se estrecha igual que choca (modos/disco.js)
const pino = (x, y, z, a) => { const L = [[.36, 1.4, .36, 0x8a5a36, x, y + .7, z]], n = 4, h = (a - 1.3) / n; for (let i = 0; i < n; i++) { const w = 2.3 * (1 - i / n * .72); L.push([w, h * .99, w, VER[i], x, y + 1.3 + h * (i + .5), z]); } return L; };
const cactus = (x, z, a) => [[.6, a, .6, 0x5cae58, x, a / 2, z], [.9, .3, .34, 0x4f9c4c, x + .6, a * .45, z], [.32, .9, .32, 0x5cae58, x + .95, a * .45 + .4, z], [.7, .3, .34, 0x4f9c4c, x - .5, a * .62, z], [.32, .7, .32, 0x5cae58, x - .8, a * .62 + .3, z], [.3, .2, .3, 0xff7ba8, x, a + .1, z]];
const flores = o => { const L = []; for (let i = 0; i < 46 && L.length < 40; i++) { const x = (ruido(i, 3) - .5) * 24, z = (ruido(5, i) - .5) * 34, s = o.suelo(x, z); if (s?.[1] === 'rough' && o.tema !== 'arena') L.push([.09, .24, .09, 0x4f9c4c, x, s[0] + .12, z], [.24, .14, .24, [0xffffff, 0xffcf6e, 0xff9ec4, 0xb78af0][i % 4], x, s[0] + .3, z]); } return L; };
const tono = (o, x, z, t, hielo) => {
  const r = ruido(x, z), aj = (Math.floor(x + 100) + Math.floor(z + 100)) % 2; if (t === 'lava') return r > .62 ? 0xffc23a : r > .3 ? 0xff8a1f : 0xf0501f; if (t === 'agua') return hielo ? mezcla(0xcdeefb, .95 + r * .07) : mezcla(0x3aa6de, .94 + r * .1);
  if (t === 'tee') return Math.floor(x * 2) % 2 ? 0xffe08a : 0xffcf6e; let c = o.tema === 'arena' ? t === 'green' ? aj ? 0x8fd06a : 0x84c65f : t === 'calle' ? aj ? 0xf7dfa4 : 0xf1d493 : 0xe2b56e : o.tema === 'lava' ? t === 'green' ? aj ? 0x8fd06a : 0x84c65f : t === 'roca' ? aj ? 0x84706c : 0x7a6662 : t === 'calle' ? aj ? 0xb59a86 : 0xab907c : 0x8a746c : t === 'green' ? aj ? 0xa4e47c : 0x98db70 : t === 'calle' ? aj ? 0x86d467 : 0x7bca5c : 0x5fb450;
  if (t === 'rough' || t === 'roca') c = mezcla(c, .95 + r * .1); if (!hielo) return c; const m = s => Math.round((c >> s & 255) * .45 + [215, 236, 250][2 - s / 8] * .55); return m(16) << 16 | m(8) << 8 | m(0);
};
const almena = o => o.k !== 'castillo' ? [] : o.muros.filter(m => m[5] + m[1] / 2 > 3).flatMap(([w, h, d, , x, y, z]) => Array.from({ length: Math.max(1, Math.round(w / 1.2)) }, (_, i) => [.6, .5, d, 0xddd6c8, x + (i - (Math.max(1, Math.round(w / 1.2)) - 1) / 2) * 1.2, y + h / 2 + .25, z]));
const molino = o => o.k !== 'molino' ? [] : [[6, .7, 1, 0xa8452f, 0, 6.3, -1.3], [3.6, .7, .9, 0xc0563c, 0, 6.95, -1.3], [.5, .5, .9, 0x6b3b22, 0, 2.5, -.95], [.9, .9, .2, 0xbfe6f7, -3.4, 3.6, -.75], [.9, .9, .2, 0xbfe6f7, 3.4, 3.6, -.75]].slice(0, 2).concat([[.4, .5, .5, 0x6b3b22, 0, 5.1, -.7]]);
const campo = (o, hielo) => ({
  suelo(x, z) { const q = o.suelo(x, z); if (!q) return null; const [h, t] = q; if (t === 'agua' && !hielo && [[.5, 0], [-.5, 0], [0, .5], [0, -.5]].some(([a, b]) => { const s = o.suelo(x + a, z + b); return s && s[1] !== 'agua'; })) return [h, 0xd6f6ff]; return [t === 'rough' && ruido(z, x) > .9 && Math.hypot(x - o.tee[0], z - o.tee[1]) > 3 ? h + .1 : t === 'agua' && hielo ? -.06 : h, tono(o, x, z, t, hielo)]; },
  piezas: () => [...o.pinos.flatMap(([x, z, a]) => pino(x, o.alto(x, z), z, a)), ...o.cactus.flatMap(([x, z, a]) => cactus(x, z, a)), ...o.muros.map(m => [...m]), ...almena(o), ...molino(o), ...flores(o), ...(o.k === 'castillo' ? [-1, 1].flatMap(s => [[1.5, 5.6, 1.5, 0xb8b0a2, s * 9, 2.8, 4], [1.8, .6, 1.8, 0xf0503c, s * 9, 5.9, 4]]) : [])],
  // público: detrás de la cesta y a los lados del saque, donde no estorba
  gente: () => { const L = [], [cx, cz] = o.cesta; for (let i = 0; i < 30; i++) { const a = Math.PI * (1.06 + i / 29 * .88), x = cx + Math.cos(a) * (4.4 + i % 2 * .8), z = cz + Math.sin(a) * (3.6 + i % 2 * .8), s = o.suelo(x, z); if (s && !['agua', 'lava'].includes(s[1]) && !o.muros.some(m => Math.abs(m[4] - x) < m[0] / 2 + .4 && Math.abs(m[6] - z) < m[2] / 2 + .4) && !o.pinos.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.3)) L.push([x, s[0], z]); } return L; },
});
export const CAMPOS = {
  plaza: { suelo(x, z) { const r = Math.hypot(x, z); if (r > 9.4 + ruido(x, z) * .9) return null; if (r > 6.6) return [ruido(z, x) > .93 ? .16 : 0, hierba(x, z)]; if (r > 6) return [.12, 0xfff3d6]; const a = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 6)); return [0, r < 1.8 ? 0xffcf6e : (a + (r > 3.8)) % 2 ? 0x8fd96b : 0xa9e886]; },
    piezas: () => [...arbol(-7.6, -2.4, 1.2), ...arbol(7.5, -3, 1.4), ...arbol(-5, -7), ...arbol(5.6, -6.6, 1.1), ...arbol(7.9, 3.2, .8), ...arbol(-7.9, 3.4, .9)], gente: () => [] },
  ...Object.fromEntries(Object.values(HOYOS).flatMap(o => [[o.k, campo(o, false)], [o.k + 'hielo', campo(o, true)]])),
};

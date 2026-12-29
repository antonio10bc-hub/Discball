// DECORADO para los campos: colores con vida para el suelo, árboles, gradas con público y bancos. Los usa juego/campos.js.
import { mezcla } from './voxel.js';
export const ruido = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5; return s - Math.floor(s); };
export const hierba = (x, z) => mezcla(0x7ccb5a, .94 + ruido(x, z) * .12), arena = (x, z) => mezcla(0xf3dca4, .96 + ruido(x, z) * .08);
export const arbol = (x, z, h = 1) => [[.34, 1.1 * h, .34, 0x8a5a36, x, .55 * h, z], [1.5, .7, 1.5, 0x4fae52, x, 1.2 * h, z], [1.1, .6, 1.1, 0x63c15f, x, 1.75 * h, z], [.6, .4, .6, 0x86d873, x, 2.2 * h, z]];
const PUB = [0xff6b57, 0x4f9fe8, 0xffcf6e, 0x7cc56c, 0xb78af0, 0xff9ec4, 0x3fc4b4, 0xff9a3c];
// gradas: filas de público en [x, y, z]. El mundo pinta y mueve a la gente
export const grada = (x, z, n, dir, filas = 3) => { const o = []; for (let f = 0; f < filas; f++) for (let i = 0; i < n; i++) if (ruido(i * 3 + x, f * 7 + z) > .14) o.push([x + (dir === 'x' ? (i - (n - 1) / 2) * .95 : Math.sign(x) * f * .8), .5 + f * .5, z + (dir === 'x' ? -f * .8 : (i - (n - 1) / 2) * .95)]); return o; };
export const banco = (x, z, n, dir, filas = 3) => { const L = []; for (let f = 0; f < filas; f++) L.push(dir === 'x' ? [n * .95 + .3, .5 * (f + 1), .8, f % 2 ? 0xe9e2d0 : 0xfffaf0, x, .25 * (f + 1), z - f * .8] : [.8, .5 * (f + 1), n * .95 + .3, f % 2 ? 0xe9e2d0 : 0xfffaf0, x + Math.sign(x) * f * .8, .25 * (f + 1), z]); return L; };
export const publico = i => PUB[i * 7 % 8];

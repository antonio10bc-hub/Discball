// LOS HOYOS, sin pantalla: forma del suelo, árboles, muros y cosas que se mueven. De aquí salen el campo que se ve (campos.js) y lo que choca (modos/disco.js): son lo mismo.
// suelo(x, z) → [altura, tipo] o null (vacío). Casillas de un metro, igual que se dibuja. ruta: el camino seguro; lo enseña la panorámica y lo siguen los bots.
export const AX = 30, AZ = 63, E = 1.3;   // medio campo, en metros · E: cuánto se estiran a lo largo los hoyos de abajo
const { hypot, abs, min, max, sin } = Math, ruido = (x, z) => { const s = sin(x * 127.1 + z * 311.7) * 43758.5; return s - Math.floor(s); };
export const tri = (t, per) => 4 * abs(((t / per) % 1 + 1) % 1 - .5) - 1;   // va y viene entre −1 y 1
export const copa = a => max(1, a / 5);   // los pinos altos también son más anchos
export function aRuta(R, x, z) {   // lo lejos que está de la ruta, en qué tramo cae y cuánto queda hasta la cesta
  let d = 1e9, i = 0, k = 0; for (let q = 0; q < R.length - 1; q++) { const [ax, az] = R[q], bx = R[q + 1][0] - ax, bz = R[q + 1][1] - az, u = max(0, min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz))), e = hypot(x - ax - bx * u, z - az - bz * u); if (e < d) { d = e; i = q; k = u; } }
  let l = hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]) * (1 - k); for (let q = i + 1; q < R.length - 1; q++) l += hypot(R[q + 1][0] - R[q][0], R[q + 1][1] - R[q][1]); return { d, i, l };
}
// isla de hierba alrededor de la ruta; con mar, agua por fuera
const isla = (o, ancho = 6.4, borde = 3) => (x, z) => { const { d } = aRuta(o.ruta, x, z), t = hypot(x - o.tee[0], z - o.tee[1]), c = hypot(x - o.cesta[0], z - o.cesta[1]), r = ruido(x, z); if (t < 2.6) return [0, 'tee']; if (c < 4.6) return [0, 'green']; if (d < ancho * .62 + r) return [0, 'calle']; return d < ancho + borde * (.6 + r * .5) ? [0, 'rough'] : o.mar ? [-.4, 'agua'] : null; };
// Cada hoyo tiene dos caminos: la ruta, que da un rodeo de 3 a 5 lanzamientos por suelo seguro, y el ATAJO, en línea recta a la cesta, con algo en medio y poco sitio donde caer. Un lanzamiento a tope llega a unos 48 m, y a más de 70 si pasa por un aro.
const grupo = (cx, cz, n, r, a = 7) => Array.from({ length: n }, (_, i) => { const q = i * 2.4, d = r * Math.sqrt((i + .4) / n); return [cx + Math.cos(q) * d, cz + sin(q) * d, a + ruido(i + cx, cz) * 1.8]; });   // un corro de pinos
const pegote = (x, z, L) => L.some(([a, b, r]) => hypot(x - a, z - b) < r + ruido(x, z) * .8);   // trozos redondos de suelo
// franja en línea recta del saque a la cesta: quien tira directo cae en mal sitio, pero no al vacío. resta: metros que se deja sin suelo antes de la cesta
const recto = (o, x, z, ancho, resta = 0) => { const r = aRuta([o.tee, o.cesta], x, z); return r.d < ancho && r.l > resta; };
const H = {
  pradera: { nombre: 'Pradera', lema: 'Rodea el pinar o vuela por encima', par: 4, tee: [-12, 42], cesta: [13, -22], ruta: [[-12, 42], [-15, 0], [13, -22]], pinos: [...grupo(0, 14, 5, 3.6, 7), [-25, 20, 7], [-26, -4, 8], [-2, -26, 7], [22, -28, 8], [-4, 46, 6]], cambia: (o, x, z, q) => q || (recto(o, x, z, 9) ? [0, 'rough'] : null) },
  lago: { nombre: 'Lago', lema: 'Por la orilla o por encima del agua', par: 4, tee: [-4, 43], cesta: [8, -30], ruta: [[-4, 43], [-20, 20], [-19, -14], [8, -30]], mar: true, pinos: [[3.4, 14, 7], [-28, 10, 7], [-27, -18, 8], [16, -36, 7], [-4, -32, 7]], cambia: (o, x, z, q) => q[1] === 'agua' && pegote(x, z, [[3, 5, 4.4]]) ? [0, 'rough'] : q },
  bosque: { nombre: 'Bosque', lema: 'Sigue la senda o cuélate entre los pinos', par: 5, tee: [0, 43], cesta: [0, -30], ruta: [[0, 43], [15, 18], [-13, -6], [0, -30]], ancho: 15, borde: 3, denso: true },
  codo: { nombre: 'Codo', lema: 'Da la vuelta o gira el disco por encima', par: 4, tee: [-18, 38], cesta: [18, 10], ruta: [[-18, 38], [-18, -12], [12, -20], [18, 10]], ancho: 8.6, pinos: [...grupo(0, 24, 9, 5.4, 8), [-28, 10, 7], [-27, -18, 8], [22, -24, 7], [27, 2, 7]], cambia: (o, x, z, q) => q || (recto(o, x, z, 7, 14) ? [0, 'rough'] : null) },
  isla: { nombre: 'Isla', lema: 'De isla en isla o todo al agua', par: 5, tee: [0, 42], cesta: [8, -30], mar: true, ruta: [[0, 42], [-17, 16], [-15, -14], [8, -30]], pinos: [[5, 16, 7], [-24, 18, 6.4], [-20, -20, 7], [14, -35, 7]], forma: (x, z) => hypot(x, z - 42) < 2.6 ? [0, 'tee'] : hypot(x - 8, z + 30) < 4.6 ? [0, 'green'] : pegote(x, z, [[0, 42, 6], [-16, 16, 10.5], [-14, -13, 10], [8, -30, 10]]) ? [0, 'calle'] : pegote(x, z, [[4, 1, 4]]) ? [0, 'rough'] : [-.4, 'agua'] },
  cumbre: { nombre: 'Cumbre', lema: 'Sube la cuesta o escala de un tiro', par: 4, tee: [-8, 42], cesta: [0, -24], ruta: [[-8, 42], [18, 20], [19, -18], [0, -24]], pinos: [...grupo(-4, 16, 3, 2.6, 7), [27, 26, 7], [28, -14, 7], [-7, -31, 5.4]], cambia: (o, x, z, q) => { const c = hypot(x, z + 24); if (!q) return recto(o, x, z, 6, 24) ? [0, 'rough'] : q; if (q[1] === 'tee') return q; return [c < 9 ? 3.5 : max(0, min(3.5, Math.floor((58 - aRuta(o.ruta, x, z).l) / 6.5) * .5)), q[1]]; } },
  desierto: { nombre: 'Desierto', lema: 'Rodea el cañón: aquí el disco no resbala', par: 4, tee: [16, 42], cesta: [-13, -24], ruta: [[16, 42], [18, -2], [-13, -24]], tema: 'arena', cactus: [[24, 20, 4], [12, -14, 4], [-20, -30, 4.4], [25, -6, 4.6], [3, -22, 4], [12, 30, 4]], muros: [[5, 9, 5, 0xc98a5a, 3.4, 4.5, 16], [3.6, 7, 3.6, 0xd9a06a, 7.6, 3.5, 20], [3.6, 2.6, 3.4, 0xc98a5a, -5, 1.3, -31]], cambia: (o, x, z, q) => q || (pegote(x, z, [[-2, 2, 7.5]]) || recto(o, x, z, 5, 46) ? [0, 'rough'] : null) },
  castillo: { nombre: 'Castillo', lema: 'Entra por la puerta o por la ventana', par: 5, tee: [0, 43], cesta: [0, -26], ancho: 13, borde: 3, ruta: [[0, 43], [13, 15], [9, 5], [-9, 4], [0, -26]], muros: [[8, 7, 2, 0xc9c2b4, -18, 3.5, 14], [6, 1.6, 2, 0xb8b0a2, -11, 6.2, 14], [5, 7, 2, 0xc9c2b4, -5.5, 3.5, 14], [6, 7, 2, 0xc9c2b4, 6, 3.5, 14], [3, 7, 2, 0xc9c2b4, 20.5, 3.5, 14], [10, 1.6, 2, 0xb8b0a2, 14, 6.2, 14], [6, 1.4, 2, 0xb8b0a2, 0, .7, 14], [6, 1.6, 2, 0xb8b0a2, 0, 6.2, 14], [19, 6, 2, 0xc9c2b4, 12.5, 3, -6]] },
  vacas: { nombre: 'Vacas', lema: 'Por el camino o por medio del rebaño', par: 4, tee: [14, 42], cesta: [-13, -20], ruta: [[14, 42], [16, 2], [-13, -20]], pinos: [[25, 20, 7], [25, -6, 7], [-20, -26, 7], [6, 46, 6]], muros: [[4, 4, 4, 0xe9c860, 2, 2, 16], [4, 4, 4, 0xdcb84e, 6.1, 2, 17], [4, 4, 4, 0xe9c860, 4, 6, 16.4]], moviles: [{ t: 'vaca', x: 15, z: 18, l: 6, per: 12 }, { t: 'vaca', x: -2, z: 8, l: 6, per: 11 }, { t: 'vaca', x: 0, z: 1, l: 8, per: 13 }, { t: 'vaca', x: -2, z: -6, l: 7, per: 10 }, { t: 'vaca', x: -6, z: -13, l: 6, per: 12 }], cambia: (o, x, z, q) => q || (x > -14 && x < 12 && z > -14 && z < 24 && x * 1.4 + z > -12 ? [0, 'rough'] : null) },
  rio: { nombre: 'Río', lema: 'Cruza por lo estrecho o por lo ancho', par: 4, tee: [12, 43], cesta: [-13, -26], ruta: [[12, 43], [18, 2], [-13, -26]], ancho: 9, pinos: [[2, 15, 8], [7, 6, 7], [26, 12, 7], [-21, -32, 7], [9, -22, 7]], moviles: [{ t: 'barco', x: -5, z: 20, l: 7, per: 14 }, { t: 'barco', x: -4, z: 13, l: 6, per: 11 }], cambia: (o, x, z, q) => { const a = abs(z - 17 - sin(x * .25) * 1.2) < (x > 11 ? 1.8 : 8), b = z < 12 && abs(x - 1 - sin(z * .3) * 1.2) < 3; return (a || b) && (q || x > -17 && x < 12 && z > -18) ? [-.4, 'agua'] : q || (pegote(x, z, [[-7, 1, 4.6]]) ? [0, 'rough'] : null); } },
  molino: { nombre: 'Molino', lema: 'Rodea el seto o pasa entre las aspas', par: 4, tee: [5, 43], cesta: [-4, -26], ruta: [[5, 43], [20, 14], [19, -16], [-4, -26]], ancho: 8.4, muros: [[12, 6, 2.6, 0x5fae52, -12.6, 3, 8], [7, 6, 2.6, 0x5fae52, 10, 3, 8], [1.8, 9, 1.8, 0xe9dcc0, -5.7, 4.5, 7.4], [1.8, 9, 1.8, 0xe9dcc0, 5.7, 4.5, 7.4], [13.4, 2, 2.2, 0xc0563c, 0, 10, 7.4]], moviles: [{ t: 'aspas', x: 0, y: 4.5, z: 8.8, r: 4.7, per: 6 }], pinos: [[-14, 26, 7], [29, 20, 7], [6, -21, 7], [-12, -33, 7]], cambia: (o, x, z, q) => x > -19 && x < 11 && (z > 9.6 && z < 17 || z > -2 && z < 6) && !(q && q[1] === 'calle') ? [-.4, 'agua'] : q || (x > -19 && x < 13 && z > -9 && z < 24 ? [0, 'rough'] : null) },
  volcan: { nombre: 'Volcán', lema: 'Busca el puente o vuela sobre la lava', par: 4, tee: [-4, 43], cesta: [0, -14], ruta: [[-4, 43], [21, 20], [23, -12], [0, -14]], tema: 'lava', muros: [[4, 9, 4, 0x5c4a48, -2, 4.5, 16], [3, 3, 3, 0x6d5855, 28, 1.5, 4]], cambia: (o, x, z, q) => { const d = hypot(x, z + 14), w = d + ruido(x, z); if (w > 11 && w < 17.5) return x > 0 && abs(z + 13) < 3 ? [.5, 'roca'] : [-.3, 'lava']; if (d <= 11.5) return [d < 5.4 ? 1 : d < 7.4 ? 2 : d < 9 ? 1.5 : d < 10 ? 1 : .5, d < 4.6 ? 'green' : 'roca']; return q || (recto(o, x, z, 8) ? [0, 'roca'] : q); } },
};
// AROS [x, altura, z, radio, hacia dónde mira (x, z)]: dan un empujón · CORRIENTES de aire [x, z, radio, altura]: suben el disco. Aquí, en metros de verdad (ya estirado). Una, en el atajo; otra suele ayudar en la ruta
const VUELA = {
  pradera: [[[-7.4, 3.6, 39.6, 1.7, 25, -83], [-2.1, 3.8, -13.1, 1.7, 28, -28]], [[-4.6, 30, 3, 12]]],
  lago: [[[-2, 3.5, 40, 1.7, 12, -95]], [[2, 6, 3.4, 12]]],
  bosque: [[[8.5, 3.8, 37.6, 1.7, 15, -32]], [[0, 37, 3, 14], [-12, -6, 3, 12]]],
  codo: [[[-18, 3.8, 29, 1.7, 0, -1]], [[-7.6, 38.8, 3, 13]]],
  isla: [[[1.7, 3.8, 34.5, 1.7, 8, -94], [-15.8, 3.8, 1, 1.7, 2, -39]], [[4, 1.3, 3.4, 12]]],
  cumbre: [[[5.5, 3.8, 39.7, 1.7, 26, -29]], [[-6.3, 36, 3, 14], [18.6, 2, 3, 14]]],
  desierto: [[[16.9, 3.8, 32, 1.7, 2, -57]], [[10.6, 39, 3, 15], [-2, 2.6, 3, 12]]],
  castillo: [[[0, 3.8, 36, 1.7, 0, -1]], [[0, 2, 3, 11]]],
  vacas: [[[7.6, 3.8, 35.5, 1.7, -27, -80], [3, 3.8, -10.2, 1.7, -29, -28]], [[5.6, 30, 3, 13]]],
  rio: [[[6.6, 3.8, 36.5, 1.7, -25, -90]], [[17, 8, 3, 12]]],
  molino: [[[3, 3.8, 35.8, 1.7, -9, -90]], [[19.8, 10, 3, 12]]],
  volcan: [[[8.9, 3.8, 40.4, 1.7, 25, -30]], [[-3.1, 38, 3, 14], [-1, 1, 3.6, 15]]],
};
for (const [k, o] of Object.entries(H)) {
  [o.aros, o.aires] = VUELA[k];
  o.k = k; o.ruta ||= [o.tee, o.cesta]; for (const c of ['pinos', 'cactus', 'muros', 'moviles', 'aros', 'aires']) o[c] ||= [];
  const v = { ...o }, l = q => [q[0], q[1] * E, ...q.slice(2)]; o.tee = l(o.tee); o.cesta = l(o.cesta); o.ruta = o.ruta.map(l); o.pinos = o.pinos.map(l); o.cactus = o.cactus.map(l); o.muros = o.muros.map(q => [...q.slice(0, 6), q[6] * E]); o.moviles = o.moviles.map(q => ({ ...q, z: q.z * E }));   // v: el hoyo sin estirar, para las formas de «cambia»
  if (o.denso) for (let x = -24; x <= 24; x += 5) for (let z = -40 * E; z <= 38 * E; z += 5.4) { const a = x + ruido(x, z) * 3.4, b = z + ruido(z, x) * 3.4; if (aRuta(o.ruta, a, b).d > 5 && hypot(a - o.cesta[0], b - o.cesta[1]) > 8 && hypot(a - o.tee[0], b - o.tee[1]) > 9 && aRuta(o.ruta, a, b).d < 17) o.pinos.push([a, b, 7 + ruido(a, b) * 2.4]); }
  const base = o.forma ? (x, z) => o.forma(x, z / E) : isla(o, o.ancho, o.borde), g = o.cambia ? (x, z) => o.cambia(v, x, z / E, base(x, z)) : base;
  // lo que se planta en medio del vacío o del agua lleva su islote debajo
  const islote = (x, z) => o.pinos.concat(o.cactus).some(q => hypot(x - q[0], z - q[1]) < 1.7 + ruido(x, z) * .6) || o.muros.some(q => q[5] - q[1] / 2 < .1 && abs(x - q[4]) < q[0] / 2 + .5 && abs(z - q[6]) < q[2] / 2 + .5), f = (x, z) => { const q = g(x, z); return q && q[1] !== 'agua' || !islote(x, z) ? q : [0, 'rough']; }, W = AX * 2, D = AZ * 2, T = Array.from({ length: W * D }, (_, i) => f((i % W) + .5 - AX, (i / W | 0) + .5 - AZ));   // hecho una vez: se consulta mucho
  o.suelo = (x, z) => { const i = Math.floor(x + AX), j = Math.floor(z + AZ); return i < 0 || j < 0 || i >= W || j >= D ? null : T[j * W + i]; };
  // los árboles, repartidos en cuadros de 2 m: solo se mira si choca con los de al lado
  const V = [], caj = new Map(); for (const q of o.pinos) for (let i = Math.floor((q[0] - 2.4) / 2); i <= Math.floor((q[0] + 2.4) / 2); i++) for (let j = Math.floor((q[1] - 2.4) / 2); j <= Math.floor((q[1] + 2.4) / 2); j++) { const c = i * 1000 + j; if (!caj.has(c)) caj.set(c, []); caj.get(c).push(q); }
  o.cerca = (x, z) => caj.get(Math.floor(x / 2) * 1000 + Math.floor(z / 2)) || V;
  o.alto = (x, z) => o.suelo(x, z)?.[0] ?? 0;
}
export const HOYOS = H;

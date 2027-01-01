// REGLAS DEL JUEGO, sin DOM ni red. Las rondas, las confirmaciones y las caras las lleva motor/rondas.js; aquí va qué hoyos hay, cuánto se gana y qué se cuenta al final.
import { creaRondas } from '../motor/rondas.js';
import { MODOS as M, CAMBIOS } from './modos/disco.js';
export const MODOS = M;   // cada hoyo es un modo: mismas reglas, distinto campo
export const MIN = 2, MAX = 20, CUENTA = 0;   // CUENTA 0: sin 3-2-1, porque antes de cada ronda ya se confirma
export const BOTS = ['Croqueta', 'Aceituna', 'Boquerón', 'Migas', 'Torrija', 'Churro', 'Pepinillo', 'Mojama', 'Regañá', 'Gazpacho', 'Morcilla', 'Lenteja', 'Turrón', 'Chorizo', 'Alubia', 'Rosquilla', 'Picatoste', 'Flamenquín', 'Ensaimada', 'Cecina'];
export const OPCIONES = [
  { k: 'rondas', t: 'Hoyos', valores: [6, 9], valor: 6, otro: { min: 2, max: 18, u: 'hoyos' } },
  { k: 'duracion', t: 'Segundos por hoyo', valores: [90, 120], valor: 90, txt: v => `${v} s`, otro: { min: 30, max: 180, u: 'segundos' } },
];
export const duracion = () => 0;   // acaba por hoyos, no por tiempo
export const doble = room => !room.g.pr && room.g.n >= room.opts.rondas;   // el último hoyo vale el doble: quien va por detrás aún puede ganar
export const premio = (room, id) => MODOS[room.g.d].puntos(room.g.m, id, doble(room) ? 2 : 1);
// hoyos al azar sin repetir hasta que han salido todos. El primero, uno fácil para coger la mano
const FACILES = ['pradera', 'lago', 'vacas'], TODOS = Object.keys(MODOS);
const elige = (room, rnd) => { const g = room.g, v = g.vistos ||= []; if (v.length >= TODOS.length) v.splice(0, v.length - 1); const L = (g.n === 1 ? FACILES : TODOS).filter(d => !v.includes(d)), d = L[rnd() * L.length | 0]; v.push(d); return d; };
// sorpresas: desde el segundo hoyo, una de cada dos veces
const cambio = (room, rnd) => room.g.pr || room.g.n < 2 || rnd() < .5 ? '' : (L => L[rnd() * L.length | 0])(CAMBIOS.filter(c => c !== room.g.s && !(c === 'andante' && ['castillo', 'cumbre', 'volcan', 'isla'].includes(room.g.d)) && !(c === 'gigante' && room.g.d === 'molino')));
export const { nueva, tick, accion, bot, entra, sale, sana, sanoFx } = creaRondas({ MODOS, elige, premio, cambio, extra: 20, CERO: () => ({ tiros: 0, dentro: 0, aces: 0, pinos: 0, vacas: 0, aros: 0, agua: 0, lejos: 0, par: 0, metros: 0, turbos: 0, discazos: 0 }), cuenta: (m, id, d, apunta) => { const b = m.b[id], p = MODOS[d].h.par; apunta(id, 'par', b.f > 0 ? b.n - p : 4); } });
const suma = (room, k) => Object.values(room.g.st).reduce((a, s) => a + s[k], 0), de = k => (p, room) => room.g.st[p.id]?.[k];
export const resumen = room => [[suma(room, 'tiros'), 'disco lanzado', 'discos lanzados'], [suma(room, 'dentro'), 'disco en la cesta', 'discos en la cesta'], [suma(room, 'agua'), 'disco perdido', 'discos perdidos']];
export const DATOS = [
  ['Puntería de otro planeta', de('aces'), 1, n => n === 1 ? '1 hoyo en uno' : `${n} hoyos en uno`],
  ['Desde la otra punta', de('lejos'), 8, n => `dentro a ${n} m`],
  ['Brazo de catapulta', de('metros'), 50, n => `un tiro de ${n} m`],
  ['Peligro público', de('discazos'), 1, n => n === 1 ? '1 discazo a un amigo' : `${n} discazos a sus amigos`],
  ['Piloto de aros', de('turbos'), 3, n => `${n} aros y corrientes`],
  ['Pesca con frisbi', de('agua'), 2, n => `${n} discos perdidos`],
  ['Enemigo del bosque', de('pinos'), 2, n => `${n} pinos golpeados`],
  ['Terror de las vacas', de('vacas'), 1, n => n === 1 ? '1 vaca enfadada' : `${n} vacas enfadadas`],
  ['Música de aro', de('aros'), 2, n => `${n} rebotes en la cesta`],
  ['Rey del hoyo', de('gana'), 2, n => `${n} hoyos ganados`],
  ['Brazo cansado', de('tiros'), 12, n => `${n} lanzamientos`],
];

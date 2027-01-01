// TEXTOS del juego: todo lo que se le dice al jugador sale de aquí. Frases cortas, de tú y sin tecnicismos.
import { HOYOS } from './hoyos.js';
export const FIN = { cartel: '¡Se acabó!', nadie: 'Nadie ha puntuado' };
const de = k => Object.fromEntries(Object.values(HOYOS).map(o => [o.k, o[k]]));
// por hoyo: nombre y una frase. HAZ: lo que acompaña a la mano cuando enseña el gesto («disco:gesto» si hay varios)
export const NOMBRES = de('nombre'), LEMAS = de('lema'), HAZ = { disco: 'Desliza rápido hacia arriba', 'disco:mira': 'Arrastra despacio para mirar' };
export const SORPRESAS = { huracan: ['Huracán', 'El viento se lleva el disco'], noche: ['De noche', 'Solo se ve la cesta'], luna: ['En la Luna', 'El disco no quiere bajar'], hielo: ['Helada', 'Todo resbala, hasta el agua'], gigante: ['Cesta gigante', 'Imposible fallar, ¿no?'], andante: ['Cesta andante', 'No se está quieta'] };
export const VECES = { disco: 2, 'disco:mira': 1 }, ESPERA = { disco: 6 };   // cuántas veces hay que hacer un gesto para darlo por aprendido, y segundos sin tocar hasta que la mano vuelve
export const PRACTICA = Object.keys(HOYOS).map(k => [k, 3]);   // a qué se practica sin sala y con cuántos bots
export const tiros = n => `${n} ${n === 1 ? 'lanzamiento' : 'lanzamientos'}`;
// lo que has hecho tú en el hoyo
export const titulo = (d, m, id) => { const b = m.b[id], p = HOYOS[d].par; return !b || b.f <= 0 ? 'Sin meterla' : b.n === 1 ? '¡Hoyo en uno!' : m.gan.includes(id) ? '¡Ganas el hoyo!' : b.n < p ? `¡Dentro en ${b.n}!` : `Dentro en ${b.n}`; };
export const detalle = (p, room) => { const s = room.g?.st[p.id] || { gana: 0, tiros: 0 }; return `${s.gana} ${s.gana === 1 ? 'hoyo ganado' : 'hoyos ganados'}, ${tiros(s.tiros)}`; };   // debajo del nombre, en la clasificación
// el muñeco de quien gana, que salta en su tarjeta: un dibujo de cuadros, con var(--c) para el color de cada jugador
export const FICHA = '<svg class="ficha" viewBox="0 0 12 13" shape-rendering="crispEdges" aria-hidden="true"><path fill="#2a1c12" d="M3 0h6v1h1v5h1v4h-1v3H2v-3H1V6h1V1h1z"/><path fill="#ffd9b8" d="M3 2h6v4H3z"/><path fill="#7a4526" d="M3 1h6v1H3z"/><path fill="#2a1c12" d="M4 3h1v2H4zM7 3h1v2H7z"/><path fill="var(--c)" d="M2 7h8v2H9v1H3V9H2z"/><path fill="#fff" d="M3 11h2v1H3zM7 11h2v1H7z"/></svg>';
export const dice = { t: '', s: '' };   // la frase guía: la cambia el director con lo que dice cada vista
export const guia = () => [dice.t, dice.s];
// ayuda «i»: capturas reales de 600×800 en img/ayuda/. x, y (opcionales): dónde se toca, en %
export const HELP = [['lanza', 'Desliza rápido hacia arriba'], ['gira', 'Curva mucho el trazo y el disco gira'], ['aro', 'Por el aro, vuela más'], ['discazo', 'Dale a un amigo y lo mandas más lejos de la cesta'], ['mete', 'Mete el disco en la cesta'], ['gana', 'Menos lanzamientos, más puntos']].map(([k, t, x, y]) => ({ img: `img/ayuda/${k}.webp`, t, x, y }));

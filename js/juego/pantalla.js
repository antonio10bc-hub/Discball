// LO QUE SE VE Y SE TOCA en la partida. El director (motor/director.js) lleva el flujo; todos los hoyos comparten vista.
import { createDirector } from '../motor/director.js';
import { vistaDisco } from './vista-disco.js';
import { HOYOS } from './hoyos.js';
export const createGame = ctx => createDirector(ctx, Object.fromEntries(Object.keys(HOYOS).map(k => [k, vistaDisco])));

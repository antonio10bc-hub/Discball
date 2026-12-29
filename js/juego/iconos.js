// DIBUJOS a cuadros de 11×11, uno por hoyo. Valen para la interfaz (icono). Cada letra es un color de COL; el contorno, siempre «n».
import { COL } from '../motor/dibujo.js';
export { COL };
export const DIB = {
  pradera: ['...nnnnn...', '..nyyyyyn..', '..nsnsnsn..', '...nsnsn...', '...nsnsn...', '..nnsnsnn..', '.nsssssssn.', '.nsnsnsnsn.', '.nnnnsnnnn.', 'nvvvnsnvvvn', 'nnnnnnnnnnn'],
  lago: ['...........', '....nnn....', '..nnrrrnn..', '.nrrwwwrrn.', '.nnrrrrrnn.', '...nnnnn...', 'nnn.nnn.nnn', 'nwbnbwbnbwn', 'nbbbbbbbbbn', 'nbwbbbwbbbn', 'nnnnnnnnnnn'],
  bosque: ['....nnn....', '....nvn....', '...nvvvn...', '...nvgvn...', '..nvvvvvn..', '..nvgvvvn..', '.nvvvvvgvn.', '.nnnnnnnnn.', '....nmn....', '....nmn....', '....nnn....'],
  codo: ['....nnnn...', '....nyyyn..', '.nnnnnnyyn.', 'nyyyyyyyyyn', 'nyynnnnyyn.', 'nyyn.nyyn..', 'nyyn.nnn...', 'nyyn.......', 'nyyn.......', 'nyyn.......', 'nnnn.......'],
  isla: ['...nn.nn...', '..nvvnvvn..', '.nvnvvvnvn.', '.nn.nmn.nn.', '....nmn....', '...nnmn....', '..nyymyynn.', '.nyyyyyyyyn', 'nnnnnnnnnnn', 'nbwbbbwbbbn', 'nnnnnnnnnnn'],
  cumbre: ['.....nn....', '....nrrn...', '....nrrrn..', '....nnn....', '...nwwwn...', '..nwwwwwn..', '..nswswsn..', '.nvvvvvvvn.', '.nvvvvvvvn.', 'nvvvvvvvvvn', 'nnnnnnnnnnn'],
  desierto: ['....nnn....', '....nvn....', 'nnn.nvn....', 'nvn.nvn.nnn', 'nvn.nvn.nvn', 'nvnnnvn.nvn', 'nvvvvvnnnvn', '.nnnnvvvvvn', '....nvnnnn.', 'nnnnnvnnnnn', 'nyyyyyyyyyn'],
  castillo: ['nnn.nnn.nnn', 'nsnnnsnnnsn', 'nsssssssssn', 'nsssssssssn', 'nsssnnnsssn', 'nssnmmmnssn', 'nssnmmmnssn', 'nssnmmmnssn', 'nssnmmmnssn', 'nssnmmmnssn', 'nnnnnnnnnnn'],
  vacas: ['nn.......nn', 'nwnnnnnnnwn', '.nnwwwwnnn.', '.nnwwwwnnn.', '.nwnwwnwwn.', '.nwwwwwwwn.', '.nppppppppn', '.npnppnpppn', '.nppppppppn', '..nnnnnnnn.', '...........'],
  rio: ['nnnnnnnnnnn', 'nvvbbbvvvvn', 'nvvvbwbvvvn', 'nvvvvbbbvvn', 'nvvvvvbwbvn', 'nvvvvbbbvvn', 'nvvvbwbvvvn', 'nvvbbbvvvvn', 'nvvvbwbvvvn', 'nvvvvbbbvvn', 'nnnnnnnnnnn'],
  molino: ['nn.......nn', 'nwn.nnn.nwn', '.nwnrrrnwn.', '..nwnrnwn..', '..nrnwnrn..', '..nnwwwnn..', '..nwnwnwn..', '.nwnyyynwn.', 'nwnnyyynnwn', 'nn.nymyn.nn', '...nnnnn...'],
  volcan: ['..n.nn.n...', '.nrnnynnrn.', '..n.nrn.n..', '...nnynn...', '..nnyrynn..', '..nmryrmn..', '..nmmrmmn..', '.nmmmrmmmn.', '.nmmmmrmmn.', 'nmmmmmrmmmn', 'nnnnnnnnnnn'],
};
const hex = n => '#' + n.toString(16).padStart(6, '0');
export const icono = d => `<svg class="ico" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true">${DIB[d].map((r, y) => [...r].map((c, x) => c === '.' ? '' : `<path fill="${hex(COL[c])}" d="M${x} ${y}h1.02v1.02h-1.02z"/>`).join('')).join('')}</svg>`;

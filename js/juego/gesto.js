// EL GESTO de lanzar, sin pantalla. Con un solo dedo: despacio gira la cámara; un trazo rápido hacia arriba lanza.
// La velocidad es la fuerza, hacia dónde va el trazo es la dirección y, si se curva, el disco gira hacia ese lado.
// Todo se mide en altos de pantalla, para que valga igual en cualquier móvil.
export const LENTO = .55, TOPE_V = 3.1, MIN_L = .05, VUELTA = 3.4, RECTO = .1, GIRO = .32;   // LENTO: por debajo de esta velocidad solo cuenta como lanzar si va claramente hacia arriba (los tiros suaves junto a la cesta) · TOPE_V: fuerza máxima · MIN_L: trazo mínimo · VUELTA: radianes que gira la cámara de lado a lado · RECTO: hasta esta curva el tiro sale recto (el pulgar se desvía un 5-8 % sin querer) · GIRO: curva para el giro máximo
const { hypot, atan2, max, min, abs, PI } = Math;
export const fuerza = v => 100 * Math.pow(max(0, min(1, (v - .3) / (TOPE_V - .3))), .85), velocidad = p => .3 + (TOPE_V - .3) * Math.pow(p / 100, 1 / .85);
// L: [[x, y, ms]] del trazo rápido. Devuelve { a: grados a la derecha, p: 0–100, c: −100 a 100 } o null
export function lee(L, alto) {
  if (L.length < 2) return null; const A = L[0], B = L.at(-1), dx = B[0] - A[0], dy = A[1] - B[1], l = hypot(dx, dy) / alto, dt = max(.016, (B[2] - A[2]) / 1000); if (l < MIN_L || dy <= abs(dx) * .35) return null;
  // curva: lo que se abomba el trazo ENTERO (su área respecto a la recta entre los extremos), con su signo. Así un tirón al empezar o al soltar no cuenta
  const L2 = hypot(dx, dy); let area = 0, u0 = 0, d0 = 0; for (const [x, y] of L) { const u = ((x - A[0]) * dx + (A[1] - y) * dy) / L2, d = ((x - A[0]) * dy - (A[1] - y) * dx) / L2; area += (d + d0) / 2 * (u - u0); u0 = u; d0 = d; }
  const k = -area * PI / 2 / (L2 * L2), q = max(0, min(1, (abs(k) - RECTO) / (GIRO - RECTO))), c = q ? Math.sign(k) * 100 * Math.pow(q, 1.4) : 0;
  const a = atan2(dx, dy) * 180 / PI; return { a: max(-50, min(50, a * .75 - c * .12)), p: max(3, fuerza(l / dt)), c };   // con curva sale un poco hacia el lado contrario, como el dibujo
}
// gira(rad): pone la cámara · yaw(): dónde está · arma(p | null): fuerza que llevaría si se soltara ya
export function createGesto({ gira, yaw, arma, medida = () => [innerWidth, innerHeight] }) {
  let P = [], y0 = 0, ini = -1, movio = 0;
  const vel = () => { const B = P.at(-1); let i = P.length - 1; while (i > 0 && B[2] - P[i - 1][2] < 70) i--; if (i === P.length - 1 && i) i--; const A = P[i], dt = max(8, B[2] - A[2]) / 1000, H = medida()[1]; return { i, v: hypot(B[0] - A[0], B[1] - A[1]) / H / dt, sube: (A[1] - B[1]) / H / dt }; };
  return {
    baja(x, y, ms) { P = [[x, y, ms, yaw()]]; ini = -1; movio = 0; return true; },
    // devuelve true cuando ya ha girado la cámara lo bastante para contarlo como mirar
    mueve(x, y, ms) {
      const u = P.at(-1); if (ms <= u[2]) ms = u[2] + .5; P.push([x, y, ms, yaw()]); const { i, v, sube } = vel();
      if (ini < 0 && (v > LENTO ? sube > v * .5 : v > .24 && sube > v * .87)) { ini = i; gira(P[i][3]); }   // empieza el trazo: la cámara vuelve a donde estaba y se queda quieta
      else if (ini >= 0 && v < .12) { ini = -1; arma(null); }   // se ha arrepentido: vuelve a mirar
      if (ini >= 0) { const t = lee(P.slice(ini), medida()[1]); arma(t ? t.p : null); return false; }
      const d = (x - u[0]) / medida()[0]; movio += abs(d); gira(yaw() - d * VUELTA); if (P.length > 400) P.splice(0, 200); return movio > .12;
    },
    sube(x, y, ms) { const B = P.at(-1); arma(null); if (ini < 0 || ms - B[2] > 110) return null; const t = lee(P.slice(ini), medida()[1]); P = []; ini = -1; return t; },
  };
}

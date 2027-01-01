// PILOTO de sim.html: juega un móvil con gestos, como una persona: arrastra para mirar hacia donde quiere y lanza con un trazo rápido. El juego no carga este archivo.
import { velocidad, VUELTA } from './gesto.js';
export function createPilot(win, onTouch) {
  let at = 0, va = null; const ev = (k, x, y) => { win.document.getElementById('juego').dispatchEvent(new win.PointerEvent('pointer' + k, { bubbles: true, clientX: x, clientY: y, pointerId: 7 })); onTouch(x, y, k !== 'up'); };
  return now => {
    const W = win.innerWidth, H = win.innerHeight;
    if (va) { const k = Math.min(1, (now - va.t) / va.d); va.x1 = va.x + va.dx * k; va.y1 = va.y + va.dy * k; if (k < 1) return ev('move', va.x1, va.y1); ev('move', va.x1, va.y1); ev('up', va.x1, va.y1); va = null; at = now + 350; return; }
    if (now < at) return; const ok = win.document.querySelector('.sr-listo:not(.ya):not([hidden]) .gold'); if (ok) { at = now + 900; if (Math.random() < .6) ok.click(); return; }
    const b = win.document.querySelector('.db-apu:not([hidden]) button'); if (b) { b.click(); at = now + 800; return; }
    const e = win.juego?.juego.estado?.(); if (!e?.listo) { at = now + 300; return; }
    const g = () => Math.random() + Math.random() - 1, r = e.M.mejor(e.m, e.x, e.z, e.T + 1), p = Math.max(4, Math.min(100, r.p + g() * 9)), a = (r.a / 10 + g() * 4) * Math.PI / 180, gira = a - e.yaw;
    if (Math.abs(gira) > .05) { const dx = -gira / VUELTA * W, x = W / 2 - dx / 2; va = { t: now, d: 500 + Math.abs(dx) * 3, x, y: H * .6, dx, dy: 0 }; ev('down', x, va.y); return; }
    const dy = H * (.12 + p / 100 * .25); va = { t: now, d: dy / H / velocidad(p) * 1000, x: W / 2, y: H * .75, dx: 0, dy: -dy }; ev('down', va.x, va.y);
  };
}

// PILOTO de sim.html: juega un móvil con gestos, como una persona. El juego no carga este archivo.
export function createPilot(win, onTouch) {
  let at = 0, va = null; const ev = (k, x, y) => { win.document.getElementById('juego').dispatchEvent(new win.PointerEvent('pointer' + k, { bubbles: true, clientX: x, clientY: y, pointerId: 7 })); onTouch(x, y, k !== 'up'); };
  return now => {
    if (va) { const k = Math.min(1, (now - va.t) / 700), x = va.x + va.dx * k, y = va.y + va.dy * k; if (k < 1) return ev('move', x, y); if (now - va.t < 900) return ev('move', x, y); ev('up', x, y); va = null; at = now + 900; return; }
    if (now < at) return; const ok = win.document.querySelector('.sr-listo:not(.ya):not([hidden]) .gold'); if (ok) { at = now + 900; if (Math.random() < .6) ok.click(); return; }
    const b = win.document.querySelector('.db-apu:not([hidden]) button'); if (b) { b.click(); at = now + 800; return; }
    const e = win.juego?.juego.estado?.(); if (!e?.listo) { at = now + 300; return; }
    const H = win.innerHeight, g = () => Math.random() + Math.random() - 1, r = e.M.mejor(e.m, e.x, e.z, e.T + 1), p = Math.max(6, Math.min(100, r.p + g() * 9)), a = r.a + g() * 7, L = p / 100 * H * .3, q = -a / 62, dy = Math.max(24, L / Math.hypot(1, q)); va = { t: now, x: win.innerWidth / 2, y: H * .58, dx: q * dy, dy }; ev('down', va.x, va.y);
  };
}

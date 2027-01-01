# Disc Ball

**https://disc-ball.vercel.app/**

Lanza, reza y a la cesta. De 2 a 20 jugadores, cada uno en su móvil. Es un juego de [Sobremesa10bc](https://sobremesa10bc.es/), hecho sobre la base de Sports Roulette.

## El juego
Disc golf: cada ronda es un hoyo y todos lanzan a la vez. Arrastras despacio para mirar alrededor y lanzas con un trazo rápido hacia arriba (`js/juego/gesto.js`): la velocidad es la fuerza y, si el trazo se curva, el disco gira. Puntos: hoyo en uno 5, dos bajo par 4, bajo par 3, par 2, dentro 1; +1 a quien gana el hoyo y +1 por apuesta acertada. El último hoyo vale doble. Hay 12 hoyos (`js/juego/hoyos.js`), cada uno con una ruta segura de 3 a 5 lanzamientos y un atajo arriesgado en línea recta, y 6 sorpresas (`CAMBIOS`, en `js/juego/modos/disco.js`).

Los aros aceleran el disco y las corrientes lo suben (`VUELA`, en `js/juego/hoyos.js`; se dibujan en `js/juego/altos.js`), y un tiro rápido y raso rebota en el agua. Si el disco le da a otro jugador es un discazo: cae unos metros más lejos de la cesta, siempre en suelo seguro y como mucho una vez por hoyo. Al acabar cada hoyo se repite el mejor lanzamiento.

El vuelo es determinista: el móvil manda ángulo, fuerza y curva, y el anfitrión lo repite entero para decidir.

## Probar
- `npm run dev` y abre `http://localhost:8137`. En `sim.html` hay varios móviles en la misma sala sin internet (`?n=6`, `&bots`, `&net=mqtt` para los servidores de verdad). Los botones de arriba saltan de fase, de ronda o al final. `?lite=1` fuerza la calidad baja.
- `npm test` prueba las reglas y escribe `js/version.js` y los `modulepreload` de `index.html`: **hay que pasarlo antes de publicar**, porque así los móviles con una versión vieja se recargan solos.
- `npm run three` rehace three.js solo con las piezas que se usan; hace falta al usar una nueva (las pruebas avisan).
- `npm run revisar` abre el juego en Chromium, recorre las pantallas en varios tamaños y deja capturas en `/tmp/disc-ball-revision`.

## Cómo funciona
- Cada ronda: confirman todos (a los 20 s se puede seguir sin esperar) → presentación con panorámica (9,4 s) → partido → tabla. Tiempos en `DUR`, en `js/motor/rondas.js`.
- Un modo nuevo: reglas en `js/juego/modos/`, vista en `js/juego/vista-*.js`, campo, icono y textos.

## Dónde está cada cosa
- **Lo propio de este juego:** `js/juego/`, `css/juego.css`, `img/`, `icons/`, los momentos de sonido al final de `js/audio.js` y la música de `tools/audio/music.mjs`.
- **Motor de rondas, 3D de cartón y personajes (común):** `js/motor/` y `css/motor.css`.
- **Base (común):** `js/app.js` pantallas, `js/room.js` anfitrión y relevo, `js/network.js` red, `js/rules.js` sala, `js/editor.js` tu personaje, `js/final.js` final, `js/postal.js` imagen para compartir, `css/base.css` estilo, `js/audio-player.js` sonido.

// Start: Größen anpassen und die gemeinsame Bildschleife.
'use strict';

function resize() { resizeHero(); resizeTapes(); resizeRoom(); resizeSol(); }
addEventListener('resize', resize);
resize();
function loop() {
  const time = clock.getElapsedTime(), dt = Math.min(time - last, .1); last = time;
  if (hOn) { stepHero(time, dt); if (time > 3) adaptHero(dt); }
  stepTapes(time, dt);
  if (roomOn) stepRoom(time);
  if (solOn) stepSol();
  if (projW && !reduced) drawProj(time);
  stepTV();
  requestAnimationFrame(loop);
}
loop();

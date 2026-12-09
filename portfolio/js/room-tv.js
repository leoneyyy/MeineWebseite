// Der Fernseher im Hotelzimmer: Bilder aus Late Checkout.
'use strict';

/* ---------- im Fernseher ---------- */
const SHOTS = [
  {cap:'Die Tür zum Flur', pos:[-.7, 1.45, .55], at:[-3.45, 1.0, 1.15]},
  {cap:'Das Bett', pos:[-1.05, 1.65, 2.35], at:[-1.08, .35, .2]},
  {cap:'Der Kleiderschrank', pos:[-1.55, 1.45, 1.55], at:[-3.2, 1.05, 2.67]},
  {cap:'Das Radio', pos:[-.05, 1.15, 1.75], at:[.68, .62, .87]},
  {cap:'Der Fernseher', pos:[-1.1, 1.3, .9], at:[-1.07, .9, 2.9]},
];
let chI = 0, snowT = 0, lastFocus = null, shotAt = 0, playT = 0;
const tvx = $('tvx'), snowEl = $('snow'), snowG = snowEl.getContext('2d'), shotG = $('shot').getContext('2d');
function renderShots() {
  const w = 320, h = 240;
  rr.setPixelRatio(1); rr.setSize(w, h, false); rcam.aspect = w / h; rcam.fov = 64; rcam.updateProjectionMatrix(); snap.value.set(w * .4, h * .4);
  for (const sh of SHOTS) {
    rcam.position.set(...sh.pos); rcam.lookAt(new THREE.Vector3(...sh.at)); rr.render(rscene, rcam);
    const lo = document.createElement('canvas'); lo.width = 160; lo.height = 120; lo.getContext('2d').drawImage(rc, 0, 0, 160, 120); sh.img = lo;
  }
  RW = 0; resizeRoom();
}
function noise(g, w, h, a) {
  const img = g.createImageData(w, h);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255 | 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = a; }
  g.putImageData(img, 0, 0);
}
function setChannel(i) {
  chI = (i + SHOTS.length) % SHOTS.length; const sh = SHOTS[chI];
  if (!sh.img) renderShots();
  shotG.imageSmoothingEnabled = false; shotG.drawImage(sh.img, 0, 0, 320, 240);
  $('tvcap').textContent = sh.cap; shotAt = clock.getElapsedTime();
  snowT = reduced ? 0 : 10;
}
function enterTV() {
  if (!roomReady || zoomTo === 1) return;
  lastFocus = document.activeElement; setHover(null); sel = 'TV'; show(sel);
  zoomTo = 1; if (reduced) { zoom = 1; openCRT(); }
}
function openCRT() {
  tvOpen = true; playT = clock.getElapsedTime(); setChannel(0); tvx.classList.add('show');
  requestAnimationFrame(() => requestAnimationFrame(() => tvx.classList.add('on')));
  setTimeout(() => $('chn').focus(), 380);
}
function closeTV() {
  if (!tvOpen) return;
  tvx.classList.remove('on');
  setTimeout(() => { tvx.classList.remove('show'); tvOpen = false; zoomTo = 0; lastFocus && lastFocus.focus && lastFocus.focus(); }, reduced ? 0 : 360);
}
$('chp').addEventListener('click', () => setChannel(chI - 1));
$('chn').addEventListener('click', () => setChannel(chI + 1));
$('chx').addEventListener('click', closeTV);
addEventListener('keydown', e => {
  if (!tvOpen) return;
  if (e.key === 'Escape') closeTV();
  else if (e.key === 'ArrowRight') setChannel(chI + 1);
  else if (e.key === 'ArrowLeft') setChannel(chI - 1);
});
function stepTV() {
  if (!tvOpen) return;
  const t = clock.getElapsedTime(), el = t - playT;
  $('osd').textContent = [el / 3600, el / 60 % 60, el % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
  if (!reduced && t - shotAt > 4.5) setChannel(chI + 1);
  if (snowT > 0) { snowT--; noise(snowG, 160, 120, 255); snowEl.style.opacity = Math.min(1, snowT / 6); }
  else snowEl.style.opacity = 0;
}

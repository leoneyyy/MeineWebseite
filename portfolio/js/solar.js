// Sonnensystem: Port aus Leons JavaFX-Projekt.
'use strict';

/* ===================== Szene 4: Sonnensystem (Port aus Leons JavaFX-Projekt) ===================== */
// Werte 1:1 aus SolarSystem.java übernommen, Längen durch 100 geteilt
const SUN_R = 16350;
const PL = [
  {id:'mercury', key:'Y', n:'Der Merkur', r:53, orbit:678, da:.047, spin:-.043, cam:1350,
   info:'Mittlerer Radius: 2439,7km\nMasse: 0,055 Me\nOrbitalperiode: 87,97 Tage\nRotationsperiode: 58,67 Tage\nMonde: keine'},
  {id:'venus', key:'V', n:'Die Venus', r:135, orbit:1268, da:.018, spin:.010, cam:2050,
   info:'Mittlerer Radius: 6051,8km\nMasse: 0,815 Me\nOrbitalperiode: 224,70 Tage\nAtmosphäre: extrem dicht\nMonde: keine'},
  {id:'earth', key:'E', n:'Die Erde', r:150, orbit:1754, da:.028, spin:-2.5, cam:850,
   info:'Mittlerer Radius: 6371km\nMasse: 1 Me\nOrbitalperiode: 365,24 Tage\nRotationsperiode: 23,93h\nAnzahl der Monde: einer\nDistanz zur Sonne: 1,0 AE'},
  {id:'moon', key:'M', n:'Der Mond', r:38, moon:650, da:.02, spin:-.09, cam:350,
   info:'Mittlerer Radius: 1737,5km\nRotationsperiode: 27,32 Tage\nOrbitalperiode: 27,32 Tage\nEntfernung zur Erde: 384.400km'},
  {id:'mars', key:'A', n:'Der Mars', r:80, orbit:2670, da:.008, spin:-2.53, cam:1050,
   info:'Mittlerer Radius: 3386,2km\nMasse: 0,107 Me\nOrbitalperiode: 687 Tage\nMonde: Phobos & Deimos\nDistanz zur Sonne: 1,5 AE'},
  {id:'jupiter', key:'J', n:'Der Jupiter', r:1646, orbit:9113, da:.002, spin:-6.05, cam:8900,
   info:'Radius: 71.492km (Äquator)\nMasse: 317,8 Me\nOrbitalperiode: 11,86 Jahre\nMonde: 79 (u.a. Io, Europa)'},
  {id:'saturn', key:'S', n:'Der Saturn', r:1372, orbit:16721, da:.0006, spin:-5.6, cam:8900,
   info:'Radius: 60.268km (Äquator)\nMasse: 95,152 Me\nOrbitalperiode: 29,4 Jahre\nMonde: 82 (u.a. Titan)'},
  {id:'uranus', key:'U', n:'Der Uranus', r:597, orbit:33549, da:.0003, spin:-3.48, cam:8900,
   info:'Radius: 25.559km\nMasse: 14,536 Me\nOrbitalperiode: 84,02 Jahre\nMonde: 27'},
  {id:'neptune', key:'N', n:'Der Neptun', r:580, orbit:52489, da:.0002, spin:-3.73, cam:8900,
   info:'Radius: 24.622km\nMasse: 17,147 Me\nOrbitalperiode: 164,79 Jahre\nMonde: 14 (u.a. Triton)'},
];
const K = 1 / 100, DEG = Math.PI / 180;
const solSec = $('sol'), sc = $('sc');
const sr = new THREE.WebGLRenderer({canvas:sc, antialias:true});
sr.setClearColor(0, 1); sr.outputColorSpace = THREE.SRGBColorSpace;
const sscene = new THREE.Scene();
const mainCam = new THREE.PerspectiveCamera(60, 1, 1, 4000), planetCam = new THREE.PerspectiveCamera(30, 1, .05, 4000);
let solOn = false, solReady = false, activePl = null, half = false, quarter = false, sunAngle = 0;
let yaw = 0, pitch = 0, yawT = 0, pitchT = 0;
const loadMgr = new THREE.LoadingManager();
const tl = new THREE.TextureLoader(loadMgr);
const tex = n => { const t = tl.load('./assets/textures/solar/' + n); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
loadMgr.onProgress = (u, a, b) => { $('sload').textContent = 'Lade Planeten … ' + a + ' / ' + b; };
loadMgr.onError = u => { $('sload').textContent = 'Eine Textur fehlt: ' + u.split('/').pop(); };
const sun = new THREE.Mesh(new THREE.SphereGeometry(SUN_R * K, 64, 32), new THREE.MeshBasicMaterial({map:tex('sun.jpg')}));
sscene.add(sun);
sscene.add(new THREE.AmbientLight(0xffffff, .35));
const sunLight = new THREE.PointLight(0xffffff, 2.6, 0, 0); sunLight.position.set(0, 0, 0); sscene.add(sunLight);
const bg = new THREE.Mesh(new THREE.PlaneGeometry(4500, 2000), new THREE.MeshBasicMaterial({map:tex('stars_milky_way.jpg'), depthWrite:false}));
bg.position.set(0, 0, -700); sscene.add(bg);
for (const p of PL) {
  p.mesh = new THREE.Mesh(new THREE.SphereGeometry(p.r * K, 48, 24), new THREE.MeshLambertMaterial({map:tex(p.id + '.jpg')}));
  p.angle = 0; sscene.add(p.mesh);
}
// Saturnring: in der Java-Version war die Ring-Textur geladen, aber nicht zugewiesen – hier ist sie drauf
const ringGeo = new THREE.RingGeometry(1500 * K, 2046 * K, 96, 1);
{ const pos = ringGeo.attributes.position, uv = ringGeo.attributes.uv, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - 15) / (20.46 - 15), .5); } }
const ringTex = tl.load('./assets/textures/solar/saturn_ring.png');
const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({map:ringTex, side:THREE.DoubleSide, transparent:true}));
ring.rotation.x = -Math.PI / 2; sscene.add(ring);
const PLM = Object.fromEntries(PL.map(p => [p.id, p]));
loadMgr.onLoad = () => { solReady = true; $('sload').hidden = true; setTimeout(() => idle(snapSol, 3000), 2500); };

$('sbar').innerHTML = PL.map(p => `<button type="button" data-k="${p.key}" aria-pressed="false">${p.n.split(' ')[1]}<kbd>${p.key}</kbd></button>`).join('')
  + '<button type="button" class="sp" data-k="1" aria-pressed="false">½ Tempo<kbd>1</kbd></button><button type="button" data-k="2" aria-pressed="false">¼ Tempo<kbd>2</kbd></button>';
function solKey(k) {
  if (k === '1') half = !half;
  else if (k === '2') quarter = !quarter;
  else {
    const p = PL.find(x => x.key === k); if (!p) return;
    if (activePl && activePl !== p) return;            // wie im Original: erst dieselbe Taste zum Zurückschalten
    activePl = activePl ? null : p;
    $('sname').textContent = p.n; $('sinfo').textContent = p.info;
    $('shud').classList.toggle('on', !!activePl); $('shead').classList.toggle('off', !!activePl);
  }
  for (const b of $('sbar').children) {
    const k2 = b.dataset.k;
    b.setAttribute('aria-pressed', k2 === '1' ? half : k2 === '2' ? quarter : !!activePl && activePl.key === k2);
    b.disabled = !!activePl && k2 !== '1' && k2 !== '2' && activePl.key !== k2;
  }
}
$('sbar').addEventListener('click', e => { const b = e.target.closest('button'); if (b) solKey(b.dataset.k); });
addEventListener('keydown', e => { if (solOn && !e.metaKey && !e.ctrlKey) solKey(e.key.toUpperCase()); });
let drag = null;
sc.addEventListener('pointerdown', e => { drag = {x:e.clientX, y:e.clientY, yaw:yawT, pitch:pitchT}; sc.setPointerCapture(e.pointerId); });
sc.addEventListener('pointermove', e => { if (!drag) return; yawT = drag.yaw - (e.clientX - drag.x) * .005; pitchT = clamp(drag.pitch + (e.clientY - drag.y) * .004, -1.2, 1.2); });
sc.addEventListener('pointerup', () => { drag = null; });

function resizeSol() {
  if (!sc.clientWidth) return;
  sr.setPixelRatio(Math.min(devicePixelRatio, 2)); sr.setSize(sc.clientWidth, sc.clientHeight, false);
  mainCam.aspect = planetCam.aspect = sc.clientWidth / sc.clientHeight; mainCam.updateProjectionMatrix(); planetCam.updateProjectionMatrix();
}
function simulate() {
  const speed = quarter ? 4 : half ? 2 : 1;
  for (const p of PL) {
    if (p.moon) continue;
    p.angle += p.da / speed;
    const R = (p.orbit + SUN_R) * K;
    p.mesh.position.set(R * Math.cos(p.angle), 0, R * Math.sin(p.angle));
    p.mesh.rotation.y += p.spin / speed * DEG;
  }
  const m = PLM.moon, e = PLM.earth;
  m.angle += m.da;                                       // im Original läuft der Mond unabhängig vom Tempo
  m.mesh.position.set(e.mesh.position.x + 6.5 * Math.cos(m.angle), 0, e.mesh.position.z + 6.5 * Math.sin(m.angle));
  m.mesh.rotation.y += m.spin / speed * DEG;
  ring.position.copy(PLM.saturn.mesh.position); ring.position.y = 1;
  sunAngle -= .1 / speed; sun.rotation.y = sunAngle * DEG;
}
const tgt = new THREE.Vector3();
function placeCams() {
  yaw += (yawT - yaw) * .12; pitch += (pitchT - pitch) * .12;
  const D = 1000;
  mainCam.position.set(Math.sin(yaw) * Math.cos(pitch) * D, Math.sin(pitch) * D, Math.cos(yaw) * Math.cos(pitch) * D);
  mainCam.lookAt(0, 0, 0);
  bg.position.copy(mainCam.position).multiplyScalar(-.7); bg.lookAt(mainCam.position);
  if (activePl) {
    const p = activePl.mesh.position, d = activePl.cam * K;
    planetCam.position.set(p.x + Math.sin(yaw) * Math.cos(pitch) * d, p.y + Math.sin(pitch) * d, p.z + Math.cos(yaw) * Math.cos(pitch) * d);
    planetCam.lookAt(tgt.copy(p));
  }
}
function stepSol() {
  if (!solReady) return;
  if (!reduced) simulate();
  placeCams();
  sr.render(sscene, activePl ? planetCam : mainCam);
}
function snapSol() {
  for (let i = 0; i < 40; i++) simulate();
  const w = 640, h = 402; sr.setPixelRatio(1); sr.setSize(w, h, false);
  mainCam.aspect = w / h; mainCam.updateProjectionMatrix(); pitchT = pitch = .18; yawT = yaw = .5; placeCams();
  sr.render(sscene, mainCam);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(sc, 0, 0); solShot = c;
  pitchT = pitch = yawT = yaw = 0; resizeSol();
  const card = cards.find(x => WORK[x.i].sol); if (card) drawCard(card, 0);
}
function openSol() {
  solSec.classList.add('open'); lockScroll(true); solOn = true; resizeSol();
  setTimeout(() => $('sback').focus(), 50);
}
function closeSol() {
  pullClose(() => { solSec.classList.remove('open'); solOn = false; if (activePl) solKey(activePl.key); lockScroll(false); });
  lastOpen && lastOpen.focus && lastOpen.focus({preventScroll:true});
}
$('sback').addEventListener('click', closeSol);

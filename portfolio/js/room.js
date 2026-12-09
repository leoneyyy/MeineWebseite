// Late Checkout: Leons Hotelzimmer aus Blender im PS1-Look.
'use strict';

/* ===================== Szene 3: Leons Blender-Zimmer im PS1-Look ===================== */
const OBJ = {
  TV:{n:'Fernseher', t:'Late Checkout', k:'Unity · Escape Room', d:'Mein eigenes Spiel im PS1-Look. Es beginnt in genau diesem Zimmer. Klick auf den Fernseher, dann laufen Bilder aus dem Spiel.'},
};
const ALIAS = {TV_Cabinet:'TV'};
const roomSec = $('room'), rc = $('rc');
const rr = new THREE.WebGLRenderer({canvas:rc, antialias:false});
rr.setClearColor(0x05060a, 1);
const rscene = new THREE.Scene(); rscene.fog = new THREE.Fog(0x05060a, 3, 9);
rscene.add(new THREE.AmbientLight(0x8890b0, .4));
const rcam = new THREE.PerspectiveCamera(62, 1, .05, 50);
const snap = {value:new THREE.Vector2(160, 120)};
const tvLight = new THREE.PointLight(0x6f9bff, 2.5, 5, 1.5);
const parts = {TV:[]};
let roomReady = false, hov = null, sel = null, roomOn = false, rmx = 0, rmy = 0, RW = 1, RH = 1, glowMat = null;
const camFrom = new THREE.Vector3(), camTo = new THREE.Vector3(), look = new THREE.Vector3();
const scrC = new THREE.Vector3(), scrIn = new THREE.Vector3(), basePos = new THREE.Vector3();
let zoom = 0, zoomTo = 0, tvOpen = false;

function ps1(mat) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uSnap = snap;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'uniform vec2 uSnap;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + .5) / uSnap * gl_Position.w;');
  };
  return mat;
}
async function loadRoomGLB() { return loadGlbJson('./assets/models/room.json', t => { $('rload').textContent = t; }); }
new Promise(ok => setTimeout(() => idle(ok, 2500), 1500)).then(loadRoomGLB).then(buf => {
  // Texturen über <img> statt fetch(blob:) laden – das erlaubt die Sicherheitsregel der Seite sicher
  const cib = window.createImageBitmap; window.createImageBitmap = undefined;
  try { new GLTFLoader().parse(buf, '', onRoom, roomFail); } finally { window.createImageBitmap = cib; }
}).catch(roomFail);
function roomFail(e) { console.error(e); $('rload').textContent = 'Das Zimmer konnte nicht geladen werden (' + ((e && e.message) || e) + ').'; }
function onRoom(gltf) {
  const root = gltf.scene;
  root.traverse(o => {
    if (!o.isMesh) return;
    // Hilfsobjekte ohne Material (z. B. der Boolean-Würfel an der Tür) nicht zeichnen
    if (/^Cube\.?0*01$/.test(o.name) || (!o.material.name && !o.material.map)) { o.visible = false; return; }
    const src = o.material, m = ps1(new THREE.MeshLambertMaterial({color:src.color, map:src.map, side:THREE.DoubleSide}));
    if (m.map) { m.map.magFilter = m.map.minFilter = THREE.NearestFilter; m.map.generateMipmaps = false; m.map.needsUpdate = true; }
    if (src.name === 'Tv_Glow') { m.emissive = new THREE.Color(0x4e74ff); m.emissiveIntensity = 1; glowMat = m; }
    if (src.name === 'lampshade') { m.emissive = new THREE.Color(0xffb060); m.emissiveIntensity = .7; }
    o.material = m;
    let p = o, key = null;
    while (p && !key) { key = OBJ[p.name] ? p.name : ALIAS[p.name]; p = p.parent; }
    if (key) { o.userData.key = key; parts[key].push(m); }
  });
  // Flur hinter der Tür ausblenden: seine Wand liegt fast auf der Tür und flackert sonst durch (Z-Fighting)
  const hall = root.getObjectByName('Floor'); if (hall) hall.visible = false;
  rscene.add(root);
  for (const n of ['Lamp_Left', 'Lamp_Right']) {
    const l = root.getObjectByName(n); if (!l) continue;
    const pl = new THREE.PointLight(0xffb066, 2.2, 4.5, 1.5); l.getWorldPosition(pl.position); pl.position.y += .25; rscene.add(pl);
  }
  const tv = root.getObjectByName('TV'); if (tv) { tv.getWorldPosition(tvLight.position); tvLight.position.z -= .6; rscene.add(tvLight); }
  root.updateMatrixWorld(true);
  let scr = null; root.traverse(o => { if (o.isMesh && o.material === glowMat) scr = o; });
  if (scr) new THREE.Box3().setFromObject(scr).getCenter(scrC); else if (tv) tv.getWorldPosition(scrC);
  scrIn.copy(scrC).add(new THREE.Vector3(0, 0, -.16));
  const box = new THREE.Box3().setFromObject(root.getObjectByName('Room_Floor') || root);
  camFrom.set(box.max.x - .35, 1.55, box.min.z + .35);
  camTo.set(box.min.x + .6, .75, box.max.z - .5);
  roomReady = true; $('rload').hidden = true;
  try { useRoomTV(root, glowMat); } catch (e) { console.warn('Fernseher fürs Regal nicht übernommen:', e); }
  idle(snapRoom, 2000);
}

function resizeRoom() {
  if (!rc.clientWidth) return;
  RW = rc.clientWidth; RH = rc.clientHeight;
  const intH = 270; rr.setPixelRatio(intH / RH); rr.setSize(RW, RH, false);
  rcam.aspect = RW / RH; rcam.fov = RW / RH < 1 ? 78 : 62; rcam.updateProjectionMatrix();
  snap.value.set(Math.round(intH * RW / RH * .75), intH * .75);
}
function paint() {
  for (const k in parts) for (const m of parts[k]) {
    const on = k === (hov || sel);
    if (m === glowMat) continue;
    m.emissive.set(on ? 0x2a2418 : 0x000000);
  }
}
function show(k) {
  for (const b of $('rbtns').children) b.setAttribute('aria-pressed', b.dataset.o === k);
}
function setHover(k) { if (k === hov) return; hov = k; show(hov || sel); paint(); rc.style.cursor = k ? 'pointer' : ''; }
$('rbtns').innerHTML = '<button type="button" data-o="TV" aria-pressed="false">Fernseher einschalten</button>';
$('rbtns').addEventListener('click', e => { if (e.target.closest('button')) enterTV(); });
const ray = new THREE.Raycaster(), pv = new THREE.Vector2();
rc.parentElement.addEventListener('pointermove', e => {
  const r = rc.getBoundingClientRect();
  pv.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); rmx = pv.x; rmy = pv.y;
  if (!roomReady || e.target.closest('.rpanel')) return setHover(null);
  ray.setFromCamera(pv, rcam);
  const hit = ray.intersectObjects(rscene.children, true).find(h => h.object.isMesh);
  setHover(hit && hit.object.userData.key || null);
});
rc.parentElement.addEventListener('pointerleave', () => setHover(null));
rc.parentElement.addEventListener('click', e => {
  if (!hov || e.target.closest('.rpanel')) return;
  enterTV();
});

let ryaw = 0, rpit = 0;
function stepRoom(time) {
  if (!roomReady) return;
  const prog = 0;
  ryaw += ((reduced ? 0 : rmx * .35) - ryaw) * .06; rpit += ((reduced ? 0 : rmy * .12) - rpit) * .06;
  basePos.lerpVectors(camFrom, camTo, smooth(prog) * .28);
  basePos.y += reduced ? 0 : Math.sin(time * 1.3) * .006;
  look.subVectors(camTo, camFrom).normalize();
  const cy = Math.cos(ryaw), sy = Math.sin(ryaw);
  look.set(look.x * cy - look.z * sy, look.y + rpit, look.x * sy + look.z * cy).add(basePos);
  zoom += (zoomTo - zoom) * (reduced ? 1 : .045); if (Math.abs(zoomTo - zoom) < .002) zoom = zoomTo;
  const z = smooth(zoom);
  rcam.position.lerpVectors(basePos, scrIn, z);
  look.lerp(scrC, Math.min(1, z * 1.6));
  rcam.lookAt(look);
  if (zoomTo === 1 && zoom > .93 && !tvOpen) openCRT();
  if (!reduced) {
    const f = .75 + Math.random() * .35 * (Math.random() < .1 ? 2 : 1);
    tvLight.intensity = 2.4 * f; if (glowMat) glowMat.emissiveIntensity = f;
  }
  rr.render(rscene, rcam);
}

/* ---------- Vorschau + Öffnen ---------- */
function snapRoom() {
  const w = 640, h = 402;
  rr.setPixelRatio(1); rr.setSize(w, h, false);
  rcam.aspect = w / h; rcam.fov = 62; rcam.updateProjectionMatrix(); snap.value.set(w * .35, h * .35);
  rcam.position.copy(camFrom); rcam.lookAt(camTo); rr.render(rscene, rcam);
  const lo = document.createElement('canvas'); lo.width = 214; lo.height = 134;
  lo.getContext('2d').drawImage(rc, 0, 0, lo.width, lo.height);
  roomShot = lo; drawCard(cards[0], 0);
  RW = 0; resizeRoom();
}
let lastOpen = null;
function lockScroll(on) { document.documentElement.style.overflow = on ? 'hidden' : ''; }
function openWork(i) {
  const w = WORK[i]; lastOpen = document.activeElement;
  if (w.sol) { openSol(); return; }
  if (w.em) { openEm(); return; }
  if (w.room) {
    roomSec.classList.add('open'); lockScroll(true); roomOn = true; RW = 0; resizeRoom();
    setTimeout(() => $('rback').focus(), 50); return;
  }
  $('pjt').textContent = w.t; $('pjk').textContent = w.k; $('pjd').textContent = w.d || '';
  $('pjjp').textContent = JP[i] || ''; $('pjvol').textContent = vol(i); $('pjno').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(WORK.length).padStart(2, '0');
  $('pjtags').textContent = (w.tags || []).join(' · '); $('pjcode').textContent = '4 2026 ' + String(1000 + i * 137).padStart(4, '0') + ' 0' + (i + 1);
  $('proj').style.setProperty('--tone', tone(i));
  projW = w; $('proj').classList.add('open'); $('proj').scrollTop = 0; lockScroll(true);
  drawProj(0); setTimeout(() => $('pback').focus(), 50);
}
let projW = null;
function drawProj(time) {
  if (!projW) return;
  // das bedruckte Cover derselben Kassette aus dem Regal
  const cv = $('pjc'), g = cv.getContext('2d'), t = v_tapes[WORK.indexOf(projW)];
  if (t && t.cov.image && time === 0) g.drawImage(t.cov.image, 0, 0, cv.width, cv.height);
}
function closeRoom() {
  if (tvOpen) return closeTV();
  pullClose(() => { roomSec.classList.remove('open'); roomOn = false; zoom = zoomTo = 0; setHover(null); sel = null; show(null); paint(); lockScroll(false); });
  lastOpen && lastOpen.focus && lastOpen.focus({preventScroll:true});
}
function closeProj() { pullClose(() => { $('proj').classList.remove('open'); projW = null; lockScroll(false); }); lastOpen && lastOpen.focus && lastOpen.focus({preventScroll:true}); }
$('rback').addEventListener('click', closeRoom);
$('pback').addEventListener('click', closeProj);
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || tvOpen) return;
  if ($('em').classList.contains('open')) closeEm();
  else if (solSec.classList.contains('open')) { if (activePl) solKey(activePl.key); else closeSol(); }
  else if (roomSec.classList.contains('open')) closeRoom();
  else if ($('proj').classList.contains('open')) closeProj();
});

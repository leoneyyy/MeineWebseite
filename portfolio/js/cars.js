// Autos im Hero: Modelle laden, Räder abtrennen, Lack umfärben, Gegner und Zufallsauswahl.
'use strict';

// ---------- Garage: Lackierung wählen, mehrere Autos, Rennen ----------
// Der Lack sitzt im Textur-Atlas; blaue Lackpixel werden im Shader auf die gewählte Farbe umgefärbt
const PAINTS = [{n:'Original', jp:'純正', c:'linear-gradient(135deg,#2b4fd6 50%,#c8221b 50%)', on:0}, {n:'Rosso', jp:'赤', c:'#c8221b', rgb:[.72, .05, .04]}, {n:'Mitternacht', jp:'黒', c:'#141416', rgb:[.05, .05, .06]},
  {n:'Silber', jp:'銀', c:'#b9bdc4', rgb:[.62, .64, .68]}, {n:'Signalgelb', jp:'黄', c:'#f0b21a', rgb:[.9, .6, .03]}];
let paintI = 0, playerPaint = null, mode = 'solo', packRace = false;
function paintify(root, M) {
  const u = {uPaint:{value:new THREE.Color(1, 1, 1)}, uPaintOn:{value:0}, mats:[], orig:[]};
  root.traverse(o => {
    if (!o.isMesh) return;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    list.forEach(mt => {
      if (M && M.paint) { if (M.paint.test(mt.name)) { u.mats.push(mt); u.orig.push({c:mt.color.clone(), map:mt.map}); } return; }
      if (mt.name !== 'Main') return;
      mt.onBeforeCompile = sh => {
        sh.uniforms.uPaint = u.uPaint; sh.uniforms.uPaintOn = u.uPaintOn;
        sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 uPaint; uniform float uPaintOn;\nvoid main() {')
          .replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 c = diffuseColor.rgb; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / (mx + 1e-4);
    float blue = smoothstep(.02, .12, c.b - max(c.r, c.g)) * smoothstep(.25, .5, sat);
    diffuseColor.rgb = mix(c, uPaint * (.35 + mx * 1.9), blue * uPaintOn); }`);
      };
      mt.customProgramCacheKey = () => 'paint';
      mt.needsUpdate = true;
    });
  });
  return u;
}
function applyPaint(u, i) {
  if (!u) return; const p = PAINTS[i]; u.uPaintOn.value = p.on === 0 ? 0 : 1; if (p.rgb) u.uPaint.value.setRGB(...p.rgb);
  u.mats.forEach((m, k) => { const o = u.orig[k]; if (p.on === 0) { m.color.copy(o.c); m.map = o.map; } else { m.color.setRGB(...p.rgb); m.map = null; } m.needsUpdate = true; });
}
// Gegner: zwei andere Modelle in den Nachbarspuren, werden erst bei Bedarf geladen
const opps = [-2.75, 2.75].map((x, k) => {
  const g = new THREE.Group(); g.position.set(x, 0, 16); g.visible = false; hscene.add(g);
  const tail = new THREE.PointLight(0xff2a1a, 0, 4, 2); tail.position.set(0, .7, 2.4); g.add(tail);
  return {g, x, z:16, wh:[], id:null, want:null, tail, ph:Math.random() * 6};
});
const OPP_ORDER = ['supra', 'gt3', 'f40', 'skyline'];
function refreshOpps() {
  if (mode !== 'pack') return;
  const ids = OPP_ORDER.filter(id => id !== carId).slice(0, 2);
  opps.forEach((o, k) => {
    const id = ids[k]; if (o.id === id || o.want === id) return; o.want = id;
    loadModel(id).then(async h => { if (o.want !== id) return; const inst = instance(id, h); try { await dr.compileAsync(inst.obj, hcam, hscene); } catch (e) {} if (o.want !== id) return;
      if (o.obj) o.g.remove(o.obj); o.obj = inst.obj; o.g.add(inst.obj); o.wh = inst.wheels; o.id = id; o.z = 16; updateCredits(); })
      .catch(e => console.warn('Gegner-Modell nicht geladen:', e));
  });
}
function credit(M) { return `<a href="${M.src}">„${M.title}“</a> von ${M.by}, <a href="${M.licUrl}">${M.lic}</a>`; }
function updateCredits() {
  const ids = [carId, ...(mode === 'pack' ? opps.map(o => o.id).filter(Boolean) : [])];
  if ($('hcred')) $('hcred').innerHTML = (ids.length > 1 ? 'Autos: ' : 'Auto: ') + [...new Set(ids)].map(id => credit(modelOf(id))).join(' · ');
}
function markModel() { for (const b of ($('hmod') || {children:[]}).children) b.setAttribute('aria-pressed', b.dataset.id === carId); }
// Rennen: Countdown, 12 Sekunden Duell, Zieleinlauf
const race = {phase:'off', t:0, z:[0, 0, 0], v:[0, 0, 0], win:-1}, raceEl = $('hrace');
let raceCam = 0, packIn = 0;
function setMode(m) { mode = m; refreshOpps(); updateCredits(); }
function startRace() {
  if (race.phase === 'count' || race.phase === 'race') return;
  setMode('pack'); race.phase = 'count'; race.t = 0; race.win = -1; race.z = [0, 0, 0];
  race.bias = [0, 1, 2].map(() => (Math.random() - .5) * .5); race.ph = [0, 1, 2].map(() => Math.random() * 6);
}
function showRace(txt, jp) { if (!raceEl) return; raceEl.innerHTML = txt ? `${txt}${jp ? `<small lang="ja">${jp}</small>` : ''}` : ''; raceEl.classList.toggle('on', !!txt); }
const carName = i => i === 0 ? modelOf(carId).n + (paintI ? ' · ' + PAINTS[paintI].n : '') : modelOf(opps[i - 1].id || 'supra').n;
function stepRace(time, dt) {
  race.t += dt;
  if (race.phase === 'count') {
    const n = 3 - Math.floor(race.t);
    showRace(n > 0 ? String(n) : 'GO', n > 0 ? 'よーい' : 'スタート');
    if (race.t > 3.6) { race.phase = 'race'; race.t = 0; }
  } else if (race.phase === 'race') {
    if (race.t > .6) showRace('');
    // jedes Auto hat ein eigenes Tempo, das sich ständig ändert; die Abstände ergeben sich daraus
    const pace = [0, 1, 2].map(k => Math.sin(time * (.7 + k * .23) + race.ph[k]) * .6 + Math.sin(time * (1.9 - k * .31) + race.ph[k] * 2) * .35 + race.bias[k]);
    const avg = (pace[0] + pace[1] + pace[2]) / 3;
    for (let k = 0; k < 3; k++) race.z[k] = clamp(race.z[k] - (pace[k] - avg) * dt * 3.2, -8, 7);
    if (race.t > 12) {
      race.phase = 'done'; race.t = 0; race.win = race.z.indexOf(Math.min(...race.z));
      const place = 1 + race.z.filter(z => z < race.z[0]).length;
      showRace(place === 1 ? 'SIEG' : 'PLATZ ' + place, place === 1 ? '1位 — ' + carName(0) : '1位 — ' + carName(race.win));
    }
  } else if (race.phase === 'done') {
    for (let k = 0; k < 3; k++) race.z[k] *= 1 - Math.exp(-dt * .8);
    if (race.t > 4) { race.phase = 'off'; showRace(''); }
  }
}
const camP = new THREE.Vector3(), camL = new THREE.Vector3();
function stepHero(time, dt) {
  const r = heroSec.getBoundingClientRect(); hqT = clamp(-r.top / (r.height - innerHeight));
  hq += (hqT - hq) * (reduced ? 1 : 1 - Math.exp(-dt * 3));
  const q = hq, e = smooth(q);
  if (race.phase !== 'off') stepRace(time, dt);
  else if (mode === 'pack' && packRace && !reduced) {
    const pace = [0, 1, 2].map(k => Math.sin(time * (.5 + k * .19) + k * 2.1) * .6 + Math.sin(time * (1.3 - k * .27) + k) * .35);
    const avg = (pace[0] + pace[1] + pace[2]) / 3;
    for (let k = 0; k < 3; k++) race.z[k] = clamp(race.z[k] - (pace[k] - avg) * dt * 2.6, -7, 6);
  } else for (let k = 0; k < 3; k++) race.z[k] *= 1 - Math.exp(-dt * .8);
  const racing = race.phase === 'race' || race.phase === 'count';
  raceCam += ((racing || race.phase === 'done' ? 1 : 0) - raceCam) * (1 - Math.exp(-dt * 2));
  const speed = reduced ? 0 : Math.max(mix(22, 70, e), race.phase === 'race' || (packRace && mode === 'pack') ? 74 : race.phase === 'count' ? 8 : 0);
  off = (off + speed * dt) % TL;
  segs.forEach((g, i) => { const z = ((i * SEG - off) % TL + TL) % TL; g.position.z = -(z - SEG * 3); });
  // Licht-Wischer
  sweep.forEach((l, k) => { const ph = ((off / SEG) + k * .5) % 1; l.position.set(0, 4.8, mix(-6, 6, ph)); l.intensity = Math.sin(ph * Math.PI) * 26; });
  for (const w of wheels) w.rotation.x -= speed * dt / (w.userData.r || WR);
  car.position.z = race.z[0];
  packIn += ((mode === 'pack' && opps.some(o => o.id) ? 1 : 0) - packIn) * (1 - Math.exp(-dt * 1.6));
  opps.forEach((o, k) => {
    // Gegner rollen von hinten heran und bleiben in ihrer Spur
    const cruise = Math.sin(time * (.35 + k * .17) + o.ph) * 1.6;
    const zz = race.phase === 'off' && !packRace ? cruise : race.z[k + 1];
    o.z += ((packIn > .02 && o.id ? zz : 16) - o.z) * (1 - Math.exp(-dt * (mode === 'pack' ? 1.4 : .9)));
    o.g.position.set(o.x, reduced ? 0 : Math.sin(time * 33 + k) * .006, o.z); o.g.visible = o.z < 15.5;
    for (const w of o.wh) w.rotation.x -= speed * dt / (w.userData.r || WR);
    o.tail.intensity = o.g.visible ? 2.5 : 0;
  });
  car.position.y = reduced ? 0 : Math.sin(time * 37) * .006 + Math.sin(time * 3.1) * .01;
  car.rotation.z = reduced ? 0 : Math.sin(time * 1.7) * .006;
  // Kamera: vorne rechts tief -> Seite -> leicht von hinten
  const a = mix(2.55, .55, e), rad = mix(6.2, 8.4, e), hgt = mix(.75, 2.1, e) + (reduced ? 0 : Math.sin(time * 2.3) * .02);
  const wide = Math.max(packIn * .8, raceCam);
  camP.set(Math.sin(a) * (rad + wide * 3.2), hgt + wide * 1.4, Math.cos(a) * (rad + wide * 3.2)); hcam.position.copy(camP);
  camL.set(0, mix(.75, .9, e), mix(-.6, -2.2, e) + raceCam * race.z[0] * .5); hcam.lookAt(camL);
  post.material.uniforms.time.value = time;
  post.material.uniforms.glitch.value = (reduced ? 0 : (Math.sin(time * .5) > .995 ? .6 : 0)) + span(q, .9, 1) * .3;
  $('tspd').textContent = 'SP ' + Math.round(speed * 3.2) + ' KM/H';
  $('hname').style.transform = `translate3d(0,${-e * 8}vh,0)`; post.material.uniforms.toff.value = -e * .08;
  $('hfade').style.opacity = span(q, .82, 1);
  post.material.uniforms.trail.value = reduced ? 0 : mix(.35, 1, e);
  post.material.uniforms.prev.value = fb[1 - fbi].texture;
  dr.setRenderTarget(rt); dr.render(hscene, hcam);
  dr.setRenderTarget(fb[fbi]); dr.render(postScene, postCam);
  dr.setRenderTarget(null); blit.material.map = fb[fbi].texture; dr.render(blitScene, postCam); fbi = 1 - fbi;
  const si = Math.min(SUBS.length - 1, Math.floor(q * SUBS.length * .999)), sa = 1 - Math.abs((q * SUBS.length) % 1 - .5) * 2;
  if (si !== subI) { subI = si; $('subde').textContent = SUBS[si][0]; $('subjp').textContent = SUBS[si][1]; }
  $('sub').style.opacity = reduced ? 1 : clamp(sa * 2.2) * (1 - span(q, .8, .9));
}
const tcEl = $('tc');
setInterval(() => { const d = new Date(); tcEl.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map(v => String(v).padStart(2, '0')).join(':'); }, 1000);
// Räder sind im Modell mit der Karosserie verbunden: Dreiecke im Radbereich abtrennen und an eine drehbare Achse hängen
const WHEELS = [[-.69, -1.315], [.69, -1.315], [-.69, 1.246], [.69, 1.246]], WR = .31;
function splitWheels(holder, W = WHEELS.map(([x, z]) => ({x, y:WR, z, r:WR, hw:.17}))) {
  const pivots = W.map(({x, y, z, r}) => { const p = new THREE.Group(); p.userData.pivot = true; p.userData.r = r; p.position.set(x, y, z); holder.add(p); return p; });
  const meshes = []; holder.traverse(o => { if (o.isMesh && !o.userData.wheel) meshes.push(o); });
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), cen = new THREE.Vector3(), inv = new THREE.Matrix4();
  for (const mesh of meshes) {
    const g = mesh.geometry, pos = g.attributes.position; if (!pos) continue;
    const M = mesh.matrixWorld, idx = g.index ? g.index.array : null, n = idx ? idx.length : pos.count;
    const body = [], parts = W.map(() => []);
    for (let t = 0; t < n; t += 3) {
      const i0 = idx ? idx[t] : t, i1 = idx ? idx[t + 1] : t + 1, i2 = idx ? idx[t + 2] : t + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(M); b.fromBufferAttribute(pos, i1).applyMatrix4(M); c.fromBufferAttribute(pos, i2).applyMatrix4(M);
      cen.copy(a).add(b).add(c).multiplyScalar(1 / 3);
      let w = -1;
      for (let k = 0; k < W.length; k++) { const {x, y, z, r, hw} = W[k]; if (Math.abs(cen.x - x) < hw && Math.hypot(cen.y - y, cen.z - z) < r + .015) { w = k; break; } }
      (w < 0 ? body : parts[w]).push(i0, i1, i2);
    }
    if (parts.every(p => !p.length)) continue;
    g.setIndex(body);
    parts.forEach((list, k) => {
      if (!list.length) return;
      const g2 = new THREE.BufferGeometry(); for (const name in g.attributes) g2.setAttribute(name, g.attributes[name]); g2.setIndex(list);
      const m2 = new THREE.Mesh(g2, mesh.material); m2.userData.wheel = true; m2.matrixAutoUpdate = false;
      inv.makeTranslation(-pivots[k].position.x, -pivots[k].position.y, -pivots[k].position.z);
      m2.matrix.multiplyMatrices(inv, M); pivots[k].add(m2);
    });
  }
  return pivots;
}
// Automodelle (alle von Sketchfab, fürs Web verkleinert). Lack wird umgefärbt, Räder werden abgetrennt und drehen sich.
const MODELS = [
  {id:'skyline', n:'Skyline', file:'./assets/models/skyline.json', rotY:Math.PI, title:'Nissan Skyline', by:'soujagah', src:'https://sketchfab.com/3d-models/nissan-skyline-aeed89c97d8e4c95b115875064aaa1fd', lic:'CC BY 4.0', licUrl:'https://creativecommons.org/licenses/by/4.0/'},
  {id:'supra', n:'Supra', file:'./assets/models/cars/supra.json', rotY:Math.PI, paint:/^TOYOTA_SUPRA_CAR_PAINT$/, tire:/^TOYOTA_SUPRA_TIRE$/, title:'Toyota Supra MK IV (1994)', by:'Martin Trafas', src:'https://sketchfab.com/3d-models/toyota-supra-mk-iv-1994-eb9bb1eb41db431cb078088ae1ce45f8', lic:'CC BY 4.0', licUrl:'https://creativecommons.org/licenses/by/4.0/'},
  {id:'gt3', n:'911 GT3', file:'./assets/models/cars/gt3.json', rotY:Math.PI, paint:/^EXT_Carpaint\.004$/, tire:/^EXT_Tyre\.004$/, title:'Porsche 911 GT3', by:'ChevroletSS', src:'https://sketchfab.com/3d-models/porsche-911-gt3-78d5c47ab2554c2592b7e499179a0792', lic:'CC BY 4.0', licUrl:'https://creativecommons.org/licenses/by/4.0/'},
  {id:'f40', n:'F40', file:'./assets/models/cars/f40.json', rotY:0, paint:/^Paint$/, tire:/^Tires$/, title:'LB-WORKS Ferrari F40 – FREE', by:'bohmerang', src:'https://sketchfab.com/3d-models/lb-works-ferrari-f40-free-44e64fd0ed6d45188512e8ab08c89272', lic:'CC BY-NC-SA 4.0', licUrl:'https://creativecommons.org/licenses/by-nc-sa/4.0/'}];
const modelOf = id => MODELS.find(m => m.id === id);
let carEnvT = null; const carEnv = () => carEnvT || (carEnvT = new THREE.PMREMGenerator(dr).fromScene(new RoomEnvironment(), .04).texture);
function detectWheels(holder, re) {
  const q = [0, 1, 2, 3].map(() => new THREE.Box3()), v = new THREE.Vector3();
  holder.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (!ms.some(m => re.test(m.name))) return;
    const pos = o.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); q[(v.x < 0 ? 2 : 0) + (v.z < 0 ? 1 : 0)].expandByPoint(v); } });
  return q.filter(b => !b.isEmpty()).map(b => { const c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); return {x:c.x, y:c.y, z:c.z, r:Math.max(sz.y, sz.z) / 2, hw:sz.x / 2 + .04}; });
}
const tpl = {};
function loadModel(id) {
  if (tpl[id]) return tpl[id];
  const M = modelOf(id);
  return tpl[id] = (async () => {
    const buf = await loadGlbJson(M.file);
    const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder);
    const cib = window.createImageBitmap; window.createImageBitmap = undefined;
    let gltf; try { gltf = await new Promise((ok, no) => ld.parse(buf, '', ok, no)); } finally { window.createImageBitmap = cib; }
    const m = gltf.scene, env = carEnv();
    m.traverse(o => { if (o.isMesh) { const mats = Array.isArray(o.material) ? o.material : [o.material]; for (const mt of mats) { mt.envMap = env; mt.envMapIntensity = .8; if (mt.map) mt.map.anisotropy = 8; } } });
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3());
    m.scale.setScalar(4.4 / Math.max(size.x, size.z)); m.rotation.y = M.rotY; m.updateMatrixWorld(true);  // Front nach -z (Fahrtrichtung)
    const b2 = new THREE.Box3().setFromObject(m), c = b2.getCenter(new THREE.Vector3());
    const holder = new THREE.Group(); m.position.set(-c.x, -b2.min.y, -c.z); holder.add(m); holder.updateMatrixWorld(true);
    splitWheels(holder, M.tire ? detectWheels(holder, M.tire) : undefined);
    return holder;
  })().catch(e => { delete tpl[id]; throw e; });
}
function instance(id, holder) {
  const h = holder.clone(true);
  h.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });
  const wh = []; h.traverse(o => { if (o.userData.pivot) wh.push(o); });
  return {id, obj:h, wheels:wh, u:paintify(h, modelOf(id))};
}
let carId = 'skyline';
async function setPlayerCar(id) {
  carId = id; markModel(); const btn = document.querySelector(`#hmod [data-id="${id}"]`); btn && btn.setAttribute('aria-busy', 'true');
  try {
    const h = await loadModel(id); if (carId !== id) return;
    const inst = instance(id, h); try { await dr.compileAsync(inst.obj, hcam, hscene); } catch (e) {} if (carId !== id) return;
    setCarModel(inst.obj); wheels = inst.wheels; playerPaint = inst.u; applyPaint(playerPaint, paintI);
    refreshOpps(); updateCredits();
  } catch (e) { console.warn('Auto-Modell nicht geladen, Platzhalter bleibt:', e); }
  finally { btn && btn.removeAttribute('aria-busy'); }
}
$('footcred').innerHTML = 'Auto-Modelle: ' + MODELS.map(credit).join(' · ') + ' (alle verkleinert und umgefärbt)';
// Bei jedem Besuch zufällig: welches Auto, welche Farbe, allein, im Pulk oder im Rennen
{
  const pick = a => a[Math.floor(Math.random() * a.length)], r = Math.random();
  paintI = Math.random() < .4 ? 0 : 1 + Math.floor(Math.random() * (PAINTS.length - 1));
  packRace = r > .72; setPlayerCar(pick(MODELS).id); if (r > .4) setMode('pack');
}


/* ===================== Tapes: Regal, Fernseher, Rekorder ===================== */
const tapesSec = $('tapes'), vc = $('vc');
const vr = new THREE.WebGLRenderer({canvas:vc, antialias:true});
vr.setClearColor(0x07100d, 1); vr.outputColorSpace = THREE.SRGBColorSpace;
const vs = new THREE.Scene(); vs.fog = new THREE.Fog(0x07100d, 9, 22);
const vcam = new THREE.PerspectiveCamera(42, 1, .1, 60);
vs.add(new THREE.HemisphereLight(0x5a8f74, 0x080404, .55));
const vKey = new THREE.PointLight(0xffc47a, 40, 18, 1.6); vKey.position.set(-1.5, 5.5, 4.5); vs.add(vKey);
const vNeon = new THREE.PointLight(0xff3b30, 22, 10, 1.6); vNeon.position.set(-3, 3.2, -.6); vs.add(vNeon);
const vTvL = new THREE.PointLight(0x9fffd0, 0, 7, 1.6); vTvL.position.set(2.4, 2.4, 2); vs.add(vTvL);
const v_L = c => new THREE.MeshLambertMaterial({color:c});
const v_vbox = (w, h, d, m, x, y, z, parent = vs) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };

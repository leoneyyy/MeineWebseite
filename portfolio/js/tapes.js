// Regal-Szene: Pappschuber, Kassetten, Rekorder, Fernseher und der Ablauf beim Einlegen.
'use strict';

// Raum
const vwall = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), v_L(0x12201a)); vwall.position.set(0, 5, -1.2); vs.add(vwall);
const vfloor = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), v_L(0x1a1410)); vfloor.rotation.x = -Math.PI / 2; vfloor.position.set(0, 0, 4); vs.add(vfloor);
v_vbox(.06, 3.4, .06, new THREE.MeshBasicMaterial({color:0xff3b30}), -5.3, 2.6, -1.1);
// Regal
const v_wood = v_L(0x3a2418), v_SHX = -2.45;
const SH = 1.5, SWS = .25, SD = .79, SGAP = .035;          // Pappschuber: Höhe, Rückenbreite, Tiefe (wie im Shelf Hero ≈ 1 : 0,17 : 0,53)
v_vbox(1.6, .14, 1.05, v_wood, v_SHX, .07, 0); v_vbox(1.6, .1, 1.05, v_wood, v_SHX, 1.72, 0); v_vbox(1.6, .14, 1.05, v_wood, v_SHX, 3.4, 0);
for (const x of [-.75, .75]) v_vbox(.1, 3.47, 1.05, v_wood, v_SHX + x, 1.735, 0);
v_vbox(1.5, 3.4, .06, v_L(0x22150e), v_SHX, 1.73, -.5);
// Kassetten
// Echte VHS-Kassette: Rücken mit handbeschriftetem Etikett, Oberseite mit Sichtfenstern und Spulen
function vCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const _tiles = {};
function noiseTile(kind) {
  if (_tiles[kind]) return _tiles[kind];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  if (g && g.createImageData) {
    const im = g.createImageData(256, 256), d = im.data;
    for (let p = 0; p < d.length; p += 4) {
      const r = Math.random();
      if (kind === 'plastic') { if (r < .025) { d[p] = d[p + 1] = d[p + 2] = 255; d[p + 3] = Math.random() * 9; } }
      else if (r < .017) { const dark = Math.random() < .5; d[p] = dark ? 90 : 255; d[p + 1] = dark ? 70 : 255; d[p + 2] = dark ? 40 : 255; d[p + 3] = Math.random() * (dark ? 20 : 30); }
    }
    g.putImageData(im, 0, 0);
  }
  return _tiles[kind] = c;
}
function fillTile(g, w, h, kind) { const pt = g.createPattern && g.createPattern(noiseTile(kind), 'repeat'); if (pt) { g.fillStyle = pt; g.fillRect(0, 0, w, h); } }
function plasticNoise(g, w, h, base) { g.fillStyle = base; g.fillRect(0, 0, w, h); fillTile(g, w, h, 'plastic'); }
function vrr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function v_labelTex(w, i) {
  return vCanvas(1024, 136, (g, W, H) => {
    plasticNoise(g, W, H, '#151517');
    g.fillStyle = '#0d0d0f'; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10);
    // Papier-Etikett, leicht schief und vergilbt
    g.save(); g.translate(W / 2, H / 2); g.rotate((i % 3 - 1) * .004);
    const lw = 900, lh = 92; g.fillStyle = '#efe7d3'; g.fillRect(-lw / 2, -lh / 2, lw, lh);
    g.fillStyle = 'rgba(120,90,40,.10)'; g.fillRect(-lw / 2, -lh / 2, lw, lh);
    g.strokeStyle = 'rgba(70,110,170,.35)'; g.lineWidth = 2; for (const y of [-14, 16]) { g.beginPath(); g.moveTo(-lw / 2 + 10, y); g.lineTo(lw / 2 - 10, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,60,50,.5)'; g.beginPath(); g.moveTo(-lw / 2 + 64, -lh / 2); g.lineTo(-lw / 2 + 64, lh / 2); g.stroke();
    g.fillStyle = w.c; g.beginPath(); g.arc(-lw / 2 + 32, 0, 16, 0, 7); g.fill();
    g.fillStyle = '#1b1d22'; g.font = '46px "Permanent Marker", "Archivo", cursive'; g.textBaseline = 'middle';
    g.fillText(w.t, -lw / 2 + 86, 4);
    g.textAlign = 'right'; g.font = '700 26px "Noto Serif JP", serif'; g.fillStyle = '#b8231b';
    g.fillText('第' + ('一二三四五六七八九十'[i] || i + 1) + '巻', lw / 2 - 18, -14);
    g.font = '500 18px "IBM Plex Mono", monospace'; g.fillStyle = '#3a3a3a'; g.fillText('SP ☑  LP ☐', lw / 2 - 18, 22);
    g.restore();
  });
}
function vTopTex(w, i) {
  return vCanvas(760, 400, (g, W, H) => {
    plasticNoise(g, W, H, '#141416');
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 2; for (let x = 18; x < W; x += 9) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, 46); g.stroke(); }
    // Etikett-Mulde
    vrr(g, 150, 58, 460, 92, 8); g.fillStyle = '#1d1d20'; g.fill();
    vrr(g, 160, 66, 440, 76, 4); g.fillStyle = '#e9e1cc'; g.fill();
    g.fillStyle = '#1b1d22'; g.font = '34px "Permanent Marker", cursive'; g.textBaseline = 'middle'; g.fillText(w.t, 176, 104);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.font = '600 16px "Archivo", sans-serif'; g.fillText('VIDEO CASSETTE  ·  E-180', 248, 182);
    // Sichtfenster mit Spulen
    const wins = [[200, 270], [560, 270]], fill = [.95, .45 + (i % 3) * .12];
    vrr(g, 110, 200, 540, 150, 40); g.fillStyle = '#0a0a0b'; g.fill();
    wins.forEach(([cx, cy], k) => {
      g.save(); vrr(g, cx - 140, 208, 280, 134, 34); g.clip();
      g.fillStyle = '#26221f'; g.fillRect(cx - 140, 208, 280, 134);
      const R = 30 + 62 * fill[k];
      const tape = g.createRadialGradient(cx, cy, 20, cx, cy, R); tape.addColorStop(0, '#3a2414'); tape.addColorStop(.6, '#4a2e18'); tape.addColorStop(1, '#2a180c');
      g.fillStyle = tape; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let r = 34; r < R; r += 4) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
      g.fillStyle = '#e8e4dc'; g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fill();
      g.fillStyle = '#9a958b'; for (let t = 0; t < 6; t++) { const a = t / 6 * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, 5, 0, 7); g.fill(); }
      g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.fill();
      g.fillStyle = 'rgba(160,180,200,.10)'; g.fillRect(cx - 140, 208, 280, 40);
      g.restore();
    });
    g.fillStyle = '#2a2a2d'; for (const [x, y] of [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40], [W / 2, H - 30]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#111'; g.fillRect(x - 6, y - 1, 12, 2); g.fillStyle = '#2a2a2d'; }
  });
}
const vSideTex = vCanvas(256, 64, (g, W, H) => { plasticNoise(g, W, H, '#131315'); g.fillStyle = '#0a0a0b'; g.fillRect(40, 18, 40, 28); g.fillRect(170, 22, 30, 20); });
const vBackTex = vCanvas(512, 64, (g, W, H) => { plasticNoise(g, W, H, '#141416'); g.fillStyle = '#0c0c0d'; g.fillRect(20, 10, W - 40, 44); g.strokeStyle = 'rgba(255,255,255,.05)'; for (let x = 24; x < W - 20; x += 8) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x, 52); g.stroke(); } });
const vPlasticM = map => new THREE.MeshStandardMaterial({map, roughness:.55, metalness:.05});
// ---------- Pappschuber im Siebdruck-Look (wie im Shelf Hero), Kassette steckt darin ----------
const INK = '#16140f', COB = '#1F3FB0', VER = '#E4472B', CRM = '#EDE5D0';
const JP = ['深夜のチェックアウト', 'ゲームの世界', '二・五次元', 'イベントメイト', '家計簿', '太陽系', 'キャラクター', 'クイズ'];
const vol = i => '第' + ('一二三四五六七八九十'[i] || i + 1) + '巻';
const tone = i => i % 2 ? COB : VER;
function paper(g, W, H, seed) {
  g.fillStyle = CRM; g.fillRect(0, 0, W, H);
  let r = seed * 9301 + 49297; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  g.save(); g.translate(-seed * 37 % 256, -seed * 71 % 256); fillTile(g, W + 256, H + 256, 'paper'); g.restore();
  return rnd;
}
function wear(g, W, H, rnd) {
  // abgegriffene Kanten, Knicke, helle Schrammen
  const e = Math.max(6, W * .03);
  for (const [x, y, w, h, gx, gy] of [[0, 0, e, H, 1, 0], [W - e, 0, e, H, -1, 0], [0, 0, W, e, 0, 1], [0, H - e, W, e, 0, -1]]) {
    const gr = g.createLinearGradient(gx > 0 ? 0 : gx < 0 ? W : 0, gy > 0 ? 0 : gy < 0 ? H : 0, gx > 0 ? e : gx < 0 ? W - e : 0, gy > 0 ? e : gy < 0 ? H - e : 0);
    gr.addColorStop(0, 'rgba(60,40,20,.28)'); gr.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  }
  g.strokeStyle = 'rgba(255,250,235,.55)'; g.lineCap = 'round';
  for (let n = 0; n < 14; n++) { g.lineWidth = .6 + rnd() * 1.6; const x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * W * .25, y + (rnd() - .5) * 20); g.stroke(); }
  g.strokeStyle = 'rgba(40,30,15,.12)'; g.lineWidth = 2; for (let n = 0; n < 2; n++) { const y = H * (.2 + rnd() * .6); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + (rnd() - .5) * 30); g.stroke(); }
}
function glyph(g, x, y, s, i, c) {
  // kleines Siebdruck-Motiv pro Projekt, Tinte + Projektfarbe
  g.save(); g.translate(x, y); g.fillStyle = c; g.fillRect(0, 0, s, s); g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = s * .04;
  const k = i % 4;
  if (k === 0) { g.fillStyle = CRM; g.beginPath(); g.arc(s * .5, s * .45, s * .22, 0, 7); g.fill(); g.fillStyle = INK; for (let j = 0; j < 4; j++) g.fillRect(0, s * (.68 + j * .08), s, s * .035); }
  if (k === 1) { g.beginPath(); g.moveTo(0, s); g.lineTo(s * .38, s * .35); g.lineTo(s * .6, s * .62); g.lineTo(s * .78, s * .45); g.lineTo(s, s); g.fill(); g.fillStyle = CRM; g.beginPath(); g.arc(s * .74, s * .22, s * .1, 0, 7); g.fill(); }
  if (k === 2) { for (let j = 1; j < 5; j++) { g.beginPath(); g.moveTo(s * j / 5, 0); g.lineTo(s * j / 5, s); g.moveTo(0, s * j / 5); g.lineTo(s, s * j / 5); g.stroke(); } g.fillStyle = CRM; g.fillRect(s * .4, s * .4, s * .2, s * .2); }
  if (k === 3) { g.fillStyle = CRM; g.beginPath(); g.moveTo(s * .5, s * .12); g.lineTo(s * .88, s * .86); g.lineTo(s * .12, s * .86); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(s * .5, s * .62, s * .1, 0, 7); g.fill(); }
  g.restore();
}
function spineTex(w, i) {
  return vCanvas(200, 1200, (g, W, H) => {
    const rnd = paper(g, W, H, i + 3), c = tone(i);
    glyph(g, 22, 26, W - 44, i, c);
    g.fillStyle = INK; g.font = '600 26px "IBM Plex Mono", monospace'; g.textAlign = 'center'; g.fillText(String(i + 1).padStart(2, '0'), W / 2, 220);
    g.save(); g.translate(W / 2 + 4, 262); g.rotate(Math.PI / 2); g.textAlign = 'left'; g.textBaseline = 'middle';
    g.font = '700 104px "Noto Serif JP", Georgia, serif'; g.fillText(w.t.toUpperCase(), 0, 0, 660); g.restore();
    g.fillStyle = c; g.fillRect(22, 950, W - 44, 6);
    g.fillStyle = INK; g.font = '700 30px "Noto Serif JP", serif'; g.fillText(vol(i), W / 2, 1010);
    g.font = '600 19px "IBM Plex Mono", monospace'; if ('letterSpacing' in g) g.letterSpacing = '3px'; g.fillText('SCHLENDER', W / 2 + 2, 1080);
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(48, 1108, W - 96, 52); g.font = '700 26px "IBM Plex Mono", monospace'; g.fillText('VIDEO', W / 2 + 2, 1144);
    wear(g, W, H, rnd);
  });
}
const coverTex = (w, i) => { const t = vCanvas(632, 1200, () => {}); t.userData = {i}; paintCover(t); return t; };
const _pc = document.createElement('canvas'); _pc.width = 280; _pc.height = 340; const _pg = _pc.getContext('2d', {willReadFrequently:true});
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
function screenPrint(i) {
  // Projektbild als Zwei-Farben-Siebdruck: Tinte, Farbe, Papier, gerastert und leicht versetzt
  drawCard(cards[i], 0); const src = cards[i].ctx.canvas;
  _pg.drawImage(src, 213, 0, 214, 260, 0, 0, 280, 340);
  let img; try { img = _pg.getImageData(0, 0, 280, 340); } catch (e) {} if (!img || !img.data) return _pc;
  const d = img.data, ink = hex(INK), col = hex(tone(i)), pap = hex(CRM);
  for (let y = 0; y < 340; y++) for (let x = 0; x < 280; x++) {
    const p = (y * 280 + x) * 4, l = (d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11) / 255, b = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 * .22 - .11;
    const v = Math.pow(l, .8) + b, c = v < .3 ? ink : v < .62 ? col : pap;
    d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255;
  }
  _pg.putImageData(img, 0, 0); return _pc;
}
function paintCover(t) {
  const i = t.userData.i, w = WORK[i], g = t.image.getContext('2d'), W = t.image.width, H = t.image.height;
  const rnd = paper(g, W, H, i + 11), c = tone(i);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '600 20px "IBM Plex Mono", monospace'; if ('letterSpacing' in g) g.letterSpacing = '5px';
  g.fillText('EIN LEON SCHLENDER PROJEKT', W / 2, 62); if ('letterSpacing' in g) g.letterSpacing = '0px';
  const words = w.t.toUpperCase().split(/\s+/), lines = [];
  for (const wd of words) { const l = lines.length - 1; if (l >= 0 && (lines[l] + ' ' + wd).length <= 9) lines[l] += ' ' + wd; else lines.push(wd); }
  const fs = lines.length > 1 ? 108 : 128; g.font = `700 ${fs}px "Noto Serif JP", Georgia, serif`;
  lines.forEach((ln, k) => g.fillText(ln, W / 2, 168 + k * fs * .95, W - 70));
  const top = 168 + (lines.length - 1) * fs * .95 + 46, ih = 940 - top;
  g.imageSmoothingEnabled = true; g.drawImage(screenPrint(i), 36, top, W - 72, ih);
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = .35; g.drawImage(_pc, 41, top + 4, W - 72, ih); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(36, top, W - 72, ih);
  g.textAlign = 'left'; g.fillStyle = c; g.font = '700 40px "Noto Serif JP", serif'; g.fillText(JP[i] || '', 36, 1010, W - 220);
  g.fillStyle = INK; g.font = '500 20px "IBM Plex Mono", monospace'; g.fillText(w.k.toUpperCase(), 36, 1060, W - 220);
  g.fillText(vol(i) + '  ·  ' + (w.tags || []).join(' / ').toUpperCase(), 36, 1094, W - 220);
  g.lineWidth = 3; g.strokeRect(W - 166, 1032, 130, 58); g.textAlign = 'center'; g.font = '700 30px "IBM Plex Mono", monospace'; g.fillText('VIDEO', W - 101, 1072);
  wear(g, W, H, rnd); t.needsUpdate = true;
}
function backTex(w, i) {
  return vCanvas(632, 1200, (g, W, H) => {
    const rnd = paper(g, W, H, i + 29); g.fillStyle = tone(i); g.fillRect(36, 40, W - 72, 10);
    g.fillStyle = INK; g.font = '700 46px "Noto Serif JP", serif'; g.fillText(w.t, 36, 120, W - 72);
    g.font = '400 26px "Noto Serif JP", serif'; const txt = w.d || w.k; let line = '', y = 180;
    for (const wd of txt.split(' ')) { if (g.measureText(line + wd).width > W - 72) { g.fillText(line, 36, y); line = ''; y += 40; } line += wd + ' '; } g.fillText(line, 36, y);
    g.font = '500 18px "IBM Plex Mono", monospace'; g.fillText('PAL  ·  FARBE  ·  STEREO  ·  ' + vol(i), 36, H - 60);
    wear(g, W, H, rnd);
  });
}
const edgeTex = vCanvas(64, 512, (g, W, H) => wear(g, W, H, paper(g, W, H, 77)));
const cardM = map => new THREE.MeshStandardMaterial({map, roughness:.92, metalness:0});
const innerM = new THREE.MeshStandardMaterial({color:0x17130e, roughness:1});
const CL = SH * .93, CT = SWS * .7, CDP = SD * .9;          // Kassette passend zum Schuber
const CAS_LOCAL_Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));
const v_tapes = WORK.map((w, i) => {
  const col = i % 4, row = i < 4 ? 1 : 0;
  const g = new THREE.Group(); g.userData.i = i;
  const cov = coverTex(w, i);
  // Flächen: +x Cover, -x Rückseite, ±y Kanten, +z Rücken (zeigt aus dem Regal), -z offene Seite
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(SWS, SH, SD), [cardM(cov), cardM(backTex(w, i)), cardM(edgeTex), cardM(edgeTex), cardM(spineTex(w, i)), innerM]);
  g.add(sleeve);
  const cas = new THREE.Mesh(new THREE.BoxGeometry(CL, CT, CDP), [vPlasticM(vSideTex), vPlasticM(vSideTex), vPlasticM(vTopTex(w, i)), vPlasticM(vSideTex), vPlasticM(v_labelTex(w, i)), vPlasticM(vBackTex)]);
  const casHome = new THREE.Vector3(0, 0, -.01); cas.position.copy(casHome); cas.quaternion.copy(CAS_LOCAL_Q); g.add(cas);
  const home = new THREE.Vector3(v_SHX + (col - 1.5) * (SWS + SGAP), (row ? 1.77 : .14) + SH / 2, .525 - SD / 2);
  g.position.copy(home); vs.add(g);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(SWS, SH, SD), new THREE.MeshBasicMaterial({visible:false})); hit.userData.i = i; g.add(hit);
  return {i, g, sleeve, cas, casHome, cov, hit, home, pos:home.clone(), tgt:home.clone(), q:new THREE.Quaternion(), tq:new THREE.Quaternion(), state:'shelf', hov:0, t:0};
});
function repaintTapes() {
  // eine Hülle pro Ruhephase neu bedrucken, damit nichts ruckelt; danach Texturen und Shader vorbereiten
  let k = 0;
  const next = () => { const t = v_tapes[k++]; if (!t) return warmTapes(); paintOne(t); idle(next, 800); };
  idle(next, 800);
}
function warmTapes() {
  const texs = []; vs.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.map) texs.push(m.map); });
  const step = () => { for (let n = 0; n < 3 && texs.length; n++) { try { vr.initTexture(texs.pop()); } catch (e) {} } if (texs.length) idle(step, 600); else vr.compileAsync && vr.compileAsync(vs, vcam).catch(() => {}); };
  idle(step, 600);
}
function paintOne(t) {{
    const w = WORK[t.i], m = t.sleeve.material, cm = t.cas.material;
    for (const x of [m[4], m[1], cm[4], cm[2]]) x.map && x.map.dispose();
    m[4].map = spineTex(w, t.i); m[1].map = backTex(w, t.i); paintCover(t.cov);
    cm[4].map = v_labelTex(w, t.i); cm[2].map = vTopTex(w, t.i);
    for (const x of [m[4], m[1], cm[4], cm[2]]) x.needsUpdate = true;
  }
}
document.fonts && document.fonts.ready.then(() => { repaintTapes(); resizeHero(); }).catch(() => {});
// ---------- Rekorder und Fernseher (ohne Möbelblock, direkt auf dem Boden) ----------
const v_TVX = 2.6;
const vcrBox = v_vbox(2.6, .42, 1.5, v_L(0x1b1b1e), v_TVX, .21, .2);
v_vbox(1.55, .2, .02, new THREE.MeshBasicMaterial({color:0x050505}), v_TVX - .45, .27, .96);
const v_ledC = document.createElement('canvas'); v_ledC.width = 128; v_ledC.height = 32; const v_ledG = v_ledC.getContext('2d'); const v_ledT = new THREE.CanvasTexture(v_ledC);
const v_led = new THREE.Mesh(new THREE.PlaneGeometry(.62, .16), new THREE.MeshBasicMaterial({map:v_ledT})); v_led.position.set(v_TVX + .75, .22, .961); vs.add(v_led);
function v_setLed(txt) { v_ledG.fillStyle = '#020604'; v_ledG.fillRect(0, 0, 128, 32); v_ledG.fillStyle = '#5dffa8'; v_ledG.shadowColor = '#5dffa8'; v_ledG.shadowBlur = 8; v_ledG.font = '26px VT323, monospace'; v_ledG.textAlign = 'center'; v_ledG.fillText(txt, 64, 24); v_ledT.needsUpdate = true; }
v_setLed('02:14');
const vTvParts = [v_vbox(3.6, 2.7, 2.2, v_L(0x2a2622), v_TVX, 1.8, -.1), v_vbox(3.1, 2.3, .06, v_L(0x111111), v_TVX - .1, 1.85, 1.0)];
const vScrC = document.createElement('canvas'); vScrC.width = 320; vScrC.height = 240; const vScrG = vScrC.getContext('2d'); const vScrT = new THREE.CanvasTexture(vScrC); vScrT.colorSpace = THREE.SRGBColorSpace;
const v_screen = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.95), new THREE.MeshBasicMaterial({map:vScrT})); v_screen.position.set(v_TVX - .15, 1.86, 1.04); vs.add(v_screen);
function useRoomTV(root, glow) {
  const tvNode = root.getObjectByName('TV'); if (!tvNode) return;
  const tv = tvNode.clone(true); tv.position.set(0, 0, 0); tv.rotation.set(0, 0, 0); tv.scale.set(1, 1, 1);
  const holder = new THREE.Group(); holder.add(tv); vs.add(holder);
  let b = new THREE.Box3().setFromObject(tv); const size = b.getSize(new THREE.Vector3());
  tv.scale.setScalar(3.6 / size.x); holder.updateMatrixWorld(true);
  b = new THREE.Box3().setFromObject(tv); const c = b.getCenter(new THREE.Vector3());
  tv.position.set(v_TVX - c.x, .42 - b.min.y, .1 - c.z); holder.updateMatrixWorld(true);
  let scr = null; tv.traverse(o => { if (o.isMesh && glow && o.material === glow) scr = o; });
  for (const p of vTvParts) p.visible = false;
  if (scr) {
    const sb = new THREE.Box3().setFromObject(scr), ss = sb.getSize(new THREE.Vector3()), sc2 = sb.getCenter(new THREE.Vector3());
    v_screen.geometry.dispose(); v_screen.geometry = new THREE.PlaneGeometry(ss.x * .96, ss.y * .96);
    v_screen.position.set(sc2.x, sc2.y, sb.max.z + .02); scr.visible = false;
  } else { const tb = new THREE.Box3().setFromObject(tv); v_screen.position.set(v_TVX, (tb.min.y + tb.max.y) / 2, tb.max.z + .02); }
  vTvL.position.set(v_screen.position.x, v_screen.position.y, v_screen.position.z + 1.2);
}
function v_drawScreen(mode, i) {
  const g = vScrG; g.fillStyle = '#050807'; g.fillRect(0, 0, 320, 240);
  if (mode === 'off') { g.fillStyle = 'rgba(120,160,140,.06)'; g.fillRect(0, 0, 320, 240); }
  else if (mode === 'static') { const img = g.createImageData(320, 240); for (let p = 0; p < img.data.length; p += 4) { const v = Math.random() * 255 | 0; img.data[p] = img.data[p + 1] = img.data[p + 2] = v; img.data[p + 3] = 255; } g.putImageData(img, 0, 0); }
  else if (mode === 'play') { g.drawImage(cards[i].ctx.canvas, 0, 0, 640, 402, -26, 10, 372, 233); g.fillStyle = '#7dff9a'; g.font = '22px VT323, monospace'; g.fillText('▶ PLAY', 14, 26); }
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 240; y += 3) g.fillRect(0, y, 320, 1);
  vScrT.needsUpdate = true;
}
v_drawScreen('off');
const SLOT_FRONT = new THREE.Vector3(v_TVX - .45, .27, 1.9), SLOT_IN = new THREE.Vector3(v_TVX - .45, .27, .5);
const SLOT_Q = new THREE.Quaternion();                                   // flach, Etikett nach vorne
const PRESENT = new THREE.Vector3(-.35, 1.95, 3.7);
const PRESENT_E = new THREE.Euler(.04, -Math.PI / 2 + .14, -.0785, 'ZXY');  // Cover zur Kamera, leicht gekippt wie im Shelf Hero
const PRESENT_Q = new THREE.Quaternion().setFromEuler(PRESENT_E), HOME_Q = new THREE.Quaternion();
const SLIDE_Z = -SD * 1.04;                                              // so weit rutscht die Kassette aus der offenen Seite
// ---------- Fisheye-Nachbearbeitung fürs Regal ----------
const vRT = new THREE.WebGLRenderTarget(2, 2, {samples:2});
const vPost = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms:{tex:{value:vRT.texture}, res:{value:new THREE.Vector2(2, 2)}, time:{value:0}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D tex;uniform vec2 res;uniform float time;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  float as=res.x/res.y; vec2 c=vUv-.5; c.x*=as; float r2=dot(c,c);
  vec2 d=c*(${FE0.toFixed(3)}+${FE1.toFixed(3)}*r2); d.x/=as; vec2 uv=.5+d;
  float em=smoothstep(0.,.015,uv.x)*smoothstep(1.,.985,uv.x)*smoothstep(0.,.02,uv.y)*smoothstep(1.,.98,uv.y); uv=clamp(uv,0.,1.);
  float ca=.0008+.0024*r2;
  vec3 o=vec3(texture2D(tex,uv+vec2(ca,0)).r,texture2D(tex,uv).g,texture2D(tex,uv-vec2(ca,0)).b);
  o+=(h2(uv*res+time*61.)-.5)*.02; o*=.985+.015*sin(uv.y*res.y*1.5708);
  o*=smoothstep(1.05,.35,length(vUv-.5)*1.2)*em;
  gl_FragColor=vec4(o,1.);
  #include <colorspace_fragment>
}`, depthTest:false, depthWrite:false}));
const vPostScene = new THREE.Scene(); vPostScene.add(vPost); const vPostCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
// Bildschirm-uv <-> Quell-uv der Verzerrung (für Mausziel und TV-Rechteck)
function feSrc(u, v, as) { const cx = (u - .5) * as, cy = v - .5, f = FE0 + FE1 * (cx * cx + cy * cy); return [.5 + cx * f / as, .5 + cy * f]; }
function feScr(u, v, as) { let x = u, y = v; for (let n = 0; n < 6; n++) { const cx = (x - .5) * as, cy = y - .5, f = FE0 + FE1 * (cx * cx + cy * cy); x = .5 + (u - .5) / f; y = .5 + (v - .5) / f; } return [x, y]; }
// ---------- Untertitel im Stil des Shelf Hero: Zeilen gleiten durch eine Maske ----------
const capEls = ['vcapT', 'vcapS', 'vcapY'].map($); let capI = -1;
function capText(i) { const w = WORK[i]; return [w.t, w.k.toUpperCase() + ' / ' + (JP[i] || ''), vol(i) + ' · ' + String(i + 1).padStart(2, '0') + ' / ' + String(WORK.length).padStart(2, '0')]; }
function capSwap(i) {
  if (i === capI || i == null) return; const dir = capI < 0 || i > capI ? 1 : -1; capI = i;
  capText(i).forEach((txt, k) => {
    const m = capEls[k]; if (!m) return;
    const n = document.createElement('span'); n.textContent = txt;
    if (reduced || !n.animate) { m.replaceChildren(n); return; }
    for (const old of [...m.children]) { if (old.dataset.out) continue; old.dataset.out = 1; old.style.position = 'absolute'; old.style.left = old.style.right = '0'; old.style.top = '0';
      old.animate([{transform:getComputedStyle(old).transform === 'none' ? 'translateY(0)' : getComputedStyle(old).transform}, {transform:`translateY(${-dir * 105}%)`}], {duration:650, easing:'cubic-bezier(.2,.8,.2,1)', fill:'both'}).onfinish = () => old.remove(); }
    m.appendChild(n); n.animate([{transform:`translateY(${dir * 105}%)`}, {transform:'translateY(0)'}], {duration:650, delay:k * 60, easing:'cubic-bezier(.2,.8,.2,1)', fill:'both'});
  });
}
capSwap(0);
// ---------- Interaktion ----------
let vOn = false, VW = 1, VH = 1, active = null, hovT = null, dragT = null, downAt = null, inQ = 0;
const vray = new THREE.Raycaster(), vp = new THREE.Vector2(), dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.2), vhit = new THREE.Vector3();
const vMouse = new THREE.Vector2();
new IntersectionObserver(es => { vOn = es[0].isIntersecting; }).observe(tapesSec);
function resizeTapes() {
  VW = vc.clientWidth || innerWidth; VH = vc.clientHeight || innerHeight;
  const pr = Math.min(devicePixelRatio, 1.5); vr.setPixelRatio(pr); vr.setSize(VW, VH, false);
  vRT.setSize(Math.round(VW * pr), Math.round(VH * pr)); vPost.material.uniforms.res.value.set(Math.round(VW * pr), Math.round(VH * pr));
  vcam.aspect = VW / VH; vcam.fov = VW / VH < 1 ? 64 : 42; vcam.updateProjectionMatrix();
}
const camEnd = new THREE.Vector3(), camStart = new THREE.Vector3(), camLook = new THREE.Vector3();
function vPick(e) {
  const r = vc.getBoundingClientRect(), [u, v] = feSrc((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, r.width / r.height);
  vp.set(u * 2 - 1, v * 2 - 1); vray.setFromCamera(vp, vcam);
  vMouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
}
function caseAt(e) { vPick(e); const h = vray.intersectObjects(v_tapes.map(t => t.hit), false)[0]; return h ? v_tapes[h.object.userData.i] : null; }
vc.addEventListener('pointerdown', e => {
  if (active || inQ < .95) return;
  const t = caseAt(e); if (!t || t.state !== 'shelf') return;
  dragT = t; downAt = {x:e.clientX, y:e.clientY}; t.state = 'drag'; vc.setPointerCapture(e.pointerId); vc.classList.add('drag');
});
vc.addEventListener('pointermove', e => {
  if (dragT) { vPick(e); if (vray.ray.intersectPlane(dragPlane, vhit)) dragT.tgt.copy(vhit); $('vhint').style.opacity = 0; return; }
  const t = active || inQ < .95 ? (vPick(e), null) : caseAt(e); hovT = t && t.state === 'shelf' ? t : null;
  vc.style.cursor = hovT ? 'grab' : ''; if (hovT) capSwap(hovT.i);
});
vc.addEventListener('pointerleave', () => { hovT = null; });
vc.addEventListener('pointerup', e => {
  if (!dragT) return;
  const t = dragT; dragT = null; vc.classList.remove('drag');
  const click = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6;
  if (click || t.pos.x > -1.2) startPlay(t); else { t.state = 'return'; t.tgt.copy(t.home); t.tq.copy(HOME_Q); }
});
function startPlay(t) {
  if (active) return;
  active = t; paintCover(t.cov); t.state = 'present'; t.tgt.copy(PRESENT); t.tq.copy(PRESENT_Q); t.t = 0;
  hovT = null; $('vhint').style.opacity = 0; capSwap(t.i);
}
$('vlist').insertAdjacentHTML('beforeend', WORK.map((w, i) => `<button type="button" data-i="${i}">${w.t}</button>`).join(''));
$('vlist').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !active) startPlay(v_tapes[+b.dataset.i]); });
function v_screenRect() {
  const pw = v_screen.geometry.parameters.width / 2, ph = v_screen.geometry.parameters.height / 2, r = vc.getBoundingClientRect(), as = r.width / r.height || 1;
  const xs = [], ys = [];
  for (const [x, y] of [[-pw, ph], [pw, ph], [-pw, -ph], [pw, -ph]]) {
    const p = new THREE.Vector3(v_screen.position.x + x, v_screen.position.y + y, v_screen.position.z).project(vcam);
    const [u, v] = feScr(p.x * .5 + .5, p.y * .5 + .5, as); xs.push(r.left + u * r.width); ys.push(r.top + (1 - v) * r.height);
  }
  const l = Math.min(...xs), tp = Math.min(...ys); return {left:l, top:tp, width:Math.max(...xs) - l, height:Math.max(...ys) - tp};
}
const v_anyOpen = () => !!document.querySelector('#room.open,#sol.open,#em.open,#proj.open');
const tOverlay = [...document.querySelectorAll('#tstage .th,#tstage .vhint,#tstage .vcap,#tstage .vlist')], tLine = $('tline');
const casW = new THREE.Vector3(), casQ = new THREE.Quaternion(), casTgt = new THREE.Vector3(), casTq = new THREE.Quaternion();
const tiltE = new THREE.Euler(0, 0, 0, 'ZXY'), tiltQ = new THREE.Quaternion();
function stepTapes(time, dt) {
  if (!vOn) return;
  dt = dt || 1 / 60;
  const k = 1 - Math.exp(-dt * 7), kq = 1 - Math.exp(-dt * 6);
  // Einstieg: Kamera fährt von oben in den Raum, Schuber werden nacheinander ins Regal gestellt
  const r = tapesSec.getBoundingClientRect(), pv = -r.top / innerHeight, inT = clamp((pv - .12) / .45);
  inQ += (inT - inQ) * (reduced ? 1 : 1 - Math.exp(-dt * 4));
  const e = smooth(inQ), portrait = VW / VH < 1;
  camEnd.set(-.1, 2.0, portrait ? 13 : 8.4); camStart.set(-1.2, 6.5, portrait ? 17 : 13);
  vcam.position.lerpVectors(camStart, camEnd, e); camLook.set(mix(-1.5, 0, e), mix(1.2, 1.6, e), 0); vcam.lookAt(camLook);
  // Ausgang: wie ein Röhrenfernseher, der ausgeschaltet wird (Bild fällt zur Linie, dann zum Punkt)
  // Röhre an (beim Reinscrollen) und aus (beim Rausscrollen): Punkt -> Linie -> Bild und zurück
  const on = clamp(pv / .38), ex = clamp((pv - .85) / .5);
  let sx = 1, sy = 1, br = 1, lineOp = 0, ovOp = 1;
  if (ex > 0) {
    const ea = smooth(clamp(ex / .5)), eb = smooth(span(ex, .5, .82)), ec = span(ex, .82, 1);
    sy = mix(1, .003, ea); sx = mix(1, .015, eb); br = 1 + ea * 2.2; lineOp = ea > .9 ? 1 - ec : 0; ovOp = 1 - smooth(clamp(ex / .25));
  } else if (on < 1) {
    const oa = smooth(span(on, 0, .16)), ob = smooth(span(on, .14, .48)), oc = smooth(span(on, .48, 1));
    sx = mix(.015, 1, ob); sy = mix(.003, 1, oc); br = 1 + (1 - oc) * 2.2; lineOp = oa * (1 - smooth(span(oc, 0, .25))); ovOp = smooth(span(on, .8, 1));
  }
  const live = sx === 1 && sy === 1;
  vc.style.transform = live ? '' : `scale(${sx},${sy})`; vc.style.filter = br === 1 ? '' : `brightness(${br})`;
  vc.style.pointerEvents = live ? '' : 'none';
  tOverlay.forEach(el => el.style.opacity = ovOp === 1 ? '' : ovOp);
  tLine.style.opacity = lineOp; tLine.style.transform = `translate(-50%,-50%) scaleX(${sx})`;
  const noDraw = ex >= 1 || on <= 0;
  vKey.intensity = 40 * e; vNeon.intensity = (20 + (reduced ? 0 : Math.sin(time * 9) * Math.sin(time * 2.3) * 3)) * e;
  for (const t of v_tapes) {
    if (t.state === 'shelf') {
      t.hov += ((t === hovT ? 1 : 0) - t.hov) * (1 - Math.exp(-dt * 12));
      const d = easeIO(span(inQ, .25 + t.i * .06, .62 + t.i * .045));
      t.tgt.set(t.home.x, t.home.y + (1 - d) * 4.5 + t.hov * .07, t.home.z + (1 - d) * 2.5 + t.hov * .28);
      t.tq.setFromEuler(new THREE.Euler((1 - d) * .9, (1 - d) * (t.i % 2 ? .5 : -.5) - t.hov * .12, 0));
      if (inQ < .99) { t.pos.copy(t.tgt); t.q.copy(t.tq); }
    }
    if (t.state === 'drag') t.tq.setFromEuler(new THREE.Euler(0, -.7, clamp((t.pos.x - t.home.x) * -.04, -.25, .25)));
    if (t === active && (t.state === 'present' || t.state === 'slide')) {
      // Cover neigt sich zur Maus, wie eine Karte in der Hand
      tiltE.set(-vMouse.y * .09, vMouse.x * .14, 0, 'ZXY'); tiltQ.setFromEuler(tiltE); t.tq.copy(PRESENT_Q).multiply(tiltQ);
    }
    t.pos.lerp(t.tgt, t.state === 'drag' ? 1 - Math.exp(-dt * 16) : k); t.q.slerp(t.tq, kq);
    t.g.position.copy(t.pos); t.g.quaternion.copy(t.q);
    if (t.state === 'return' && t.pos.distanceTo(t.home) < .02) { t.state = 'shelf'; t.q.copy(HOME_Q); }
  }
  if (active) {
    const t = active; t.t += dt;
    if (t.state === 'present' && t.pos.distanceTo(PRESENT) < .08 && t.t > .6) { t.state = 'slide'; t.t = 0; }
    if (t.state === 'slide') {
      t.cas.position.z = t.casHome.z + easeIO(clamp((t.t - .35) / .8)) * SLIDE_Z;
      if (t.t > 1.25) { vs.attach(t.cas); casW.copy(t.cas.position); casQ.copy(t.cas.quaternion); t.state = 'toSlot'; t.t = 0; t.tgt.copy(PRESENT).add(new THREE.Vector3(-.4, -.1, -.4)); }
    }
    if (t.state === 'toSlot' || t.state === 'in' || t.state === 'playing' || t.state === 'eject') {
      if (t.state === 'toSlot') { casTgt.copy(SLOT_FRONT); casTq.copy(SLOT_Q); if (casW.distanceTo(SLOT_FRONT) < .05) { t.state = 'in'; t.t = 0; v_setLed('PLAY'); } }
      if (t.state === 'in') { casTgt.copy(SLOT_IN); casTq.copy(SLOT_Q); vTvL.intensity = Math.min(18, t.t * 30); v_drawScreen(t.t < .55 ? 'static' : 'play', t.i);
        if (t.t > 1.5) { t.state = 'playing'; t.t = 0; reduced ? openWork(t.i) : pullOpen(t.i, v_screenRect()); } }
      if (t.state === 'playing') { casTgt.copy(SLOT_IN); if (t.t > 1 && !v_anyOpen() && !pulling) { t.state = 'eject'; t.t = 0; v_drawScreen('off'); vTvL.intensity = 0; v_setLed('02:14'); t.tgt.copy(PRESENT); } }
      if (t.state === 'eject') { casTgt.copy(SLOT_FRONT); if (casW.distanceTo(SLOT_FRONT) < .06) { t.state = 'back'; t.t = 0; } }
      casW.lerp(casTgt, k); casQ.slerp(casTq, kq); t.cas.position.copy(casW); t.cas.quaternion.copy(casQ);
    }
    if (t.state === 'back') {
      // zurück vor die offene Seite des Schubers, dann hineinschieben
      t.g.updateMatrixWorld(true);
      casTgt.set(0, 0, t.casHome.z + SLIDE_Z); t.g.localToWorld(casTgt); t.g.getWorldQuaternion(casTq).multiply(CAS_LOCAL_Q);
      casW.lerp(casTgt, k); casQ.slerp(casTq, kq); t.cas.position.copy(casW); t.cas.quaternion.copy(casQ);
      if (casW.distanceTo(casTgt) < .03 && t.t > .5) { t.g.attach(t.cas); t.cas.position.set(0, 0, t.casHome.z + SLIDE_Z); t.cas.quaternion.copy(CAS_LOCAL_Q); t.state = 'settle'; t.t = 0; }
    }
    if (t.state === 'settle') { t.cas.position.z = t.casHome.z + (1 - easeIO(clamp(t.t / .7))) * SLIDE_Z; if (t.t > .85) { t.cas.position.copy(t.casHome); t.state = 'return'; t.tgt.copy(t.home); t.tq.copy(HOME_Q); active = null; } }
  }
  vPost.material.uniforms.time.value = time;
  if (noDraw) return;
  vr.setRenderTarget(vRT); vr.render(vs, vcam); vr.setRenderTarget(null); vr.render(vPostScene, vPostCam);
}

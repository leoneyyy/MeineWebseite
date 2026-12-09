// Gemeinsame Helfer, Projektliste und die Bilder der Projektkarten.
'use strict';

const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const span = (p, a, b) => clamp((p - a) / (b - a));
const out = t => 1 - (1 - t) ** 3;
const smooth = t => t * t * (3 - 2 * t);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Projekte */
const idle = (fn, t = 1200) => (window.requestIdleCallback ? requestIdleCallback(fn, {timeout:t}) : setTimeout(fn, 200));
const WORK = [
  {t:'Late Checkout', k:'Unity · Escape Room', tags:['Unity','Games'], c:'#8f6bff', c2:'#ff7a45', room:true},
  {t:'Videospielwelt', k:'Blender · Gruppenprojekt', tags:['Blender','3D'], c:'#3ad1b0', c2:'#3a6bff', d:'Blender-Projekt im Modul 3D-Modellierung, als Zweiergruppe: Wie entsteht eine Videospielwelt?'},
  {t:'2,5D-Spiel', k:'Computergrafik · Shader', tags:['Web','Shader','Games'], c:'#ff4f7a', c2:'#ffc94a', d:'Projekt aus dem Modul Computergrafik: ein Spiel in 2,5D mit eigenem Shading.'},
  {t:'Eventmate', k:'Android · Java', tags:['Java'], c:'#4aa8ff', c2:'#b59bff', em:true},
  {t:'Finance Manager', k:'Java', tags:['Java'], c:'#5ee08a', c2:'#2f7a8a', d:'Personal Finance Manager in Java. Der Code liegt auf GitHub unter leoneyyy.'},
  {t:'Sonnensystem', k:'Java · JavaFX', tags:['Java','3D'], c:'#ffb347', c2:'#ff5a36', sol:true},
  {t:'Charakter-Rig', k:'Blender · Modelling', tags:['Blender','3D'], c:'#ff6bd6', c2:'#6b7bff', d:'Einen Charakter in Blender modellieren und riggen.'},
  {t:'Quiz-App', k:'Angular · Web', tags:['Web'], c:'#e8e3d6', c2:'#5a8bff', d:'Quiz-App mit Angular aus dem Modul Webanwendungen.'},
];

function paintArt(g, w, h, w0, time, seed) {
  g.fillStyle = '#101012'; g.fillRect(0, 0, w, h);
  const s = w / 640;
  const x1 = w * (.35 + .2 * Math.sin(time * .5 + seed)), y1 = h * (.45 + .2 * Math.cos(time * .4 + seed * 2));
  let gr = g.createRadialGradient(x1, y1, 0, x1, y1, 300 * s); gr.addColorStop(0, w0.c); gr.addColorStop(1, 'rgba(16,16,18,0)');
  g.globalAlpha = .85; g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const x2 = w * (.7 + .15 * Math.cos(time * .35 + seed)), y2 = h * (.6 + .2 * Math.sin(time * .6 + seed));
  gr = g.createRadialGradient(x2, y2, 0, x2, y2, 220 * s); gr.addColorStop(0, w0.c2); gr.addColorStop(1, 'rgba(16,16,18,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1;
  for (let x = 40 * s; x < w; x += 40 * s) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
}
let roomShot = null, solShot = null;
// Vorschaubild von Eventmate: der Home-Screen der App als kleines Bild
var emLogo = new Image(); emLogo.src = './assets/img/eventmate-logo.png'; emLogo.onload = () => { const c = cards.find(x => WORK[x.i].em); if (c) drawCard(c, 0); };
function paintEm(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3A4C7A'); gr.addColorStop(1, '#4F65A0');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const pw = 170, ph = 340, px = w - pw - 60, py = 40;
  g.fillStyle = '#05070d'; g.beginPath(); g.roundRect(px - 8, py - 8, pw + 16, ph + 16, 26); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(px, py, pw, ph, 20); g.fill();
  g.save(); g.beginPath(); g.roundRect(px, py, pw, ph, 20); g.clip();
  g.fillStyle = '#3A4C7A'; g.fillRect(px, py, pw, 30);
  g.fillStyle = '#fff'; g.font = '600 12px "Space Grotesk", sans-serif'; g.fillText('Eventmate', px + 10, py + 19);
  g.fillStyle = '#000'; g.font = '700 10px "Space Grotesk", sans-serif'; g.fillText('Aktuell in Bearbeitung', px + 10, py + 48);
  g.fillStyle = '#3A4C7A'; g.beginPath(); g.roundRect(px + 10, py + 56, 130, 92, 10); g.fill();
  g.fillStyle = '#fff'; g.font = '700 11px "Space Grotesk", sans-serif'; g.fillText('Geburtstag von Lisa', px + 20, py + 76);
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(px + 20, py + 92, 108, 5); g.fillStyle = '#FF9800'; g.fillRect(px + 20, py + 92, 36, 5);
  for (let i = 0; i < 3; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 28 + i * 14, py + 118, 8, 0, 7); g.fill(); }
  g.fillStyle = '#000'; g.font = '700 10px "Space Grotesk", sans-serif'; g.fillText('deine Aufgaben heute', px + 10, py + 172);
  for (let i = 0; i < 3; i++) { g.strokeStyle = '#e6e6e6'; g.beginPath(); g.roundRect(px + 10, py + 180 + i * 44, pw - 20, 38, 8); g.stroke(); g.fillStyle = '#3A4C7A'; g.fillRect(px + 18, py + 192 + i * 44, 10, 10); g.fillStyle = '#8a8a8a'; g.fillRect(px + 36, py + 192 + i * 44, 80 - i * 12, 5); }
  g.fillStyle = '#FF9800'; g.beginPath(); g.roundRect(px + pw - 42, py + ph - 70, 30, 30, 8); g.fill();
  g.restore();
  if (emLogo && emLogo.complete && emLogo.naturalWidth) g.drawImage(emLogo, 40, 110, 220, 220 * emLogo.naturalHeight / emLogo.naturalWidth);
}

function drawCard(c, time) {
  const g = c.ctx, w = 640, h = 402, w0 = WORK[c.i];
  if (w0.room && roomShot) {
    g.imageSmoothingEnabled = false; g.drawImage(roomShot, 0, 0, w, h);
    const fl = .04 + Math.random() * .03; g.fillStyle = `rgba(110,150,255,${fl})`; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, h * .45, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.75)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  } else if (w0.em) {
    paintEm(g, w, h);
    const gr = g.createLinearGradient(0, h * .55, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.6)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  } else if (w0.sol && solShot) {
    g.drawImage(solShot, 0, 0, w, h);
    const gr = g.createLinearGradient(0, h * .45, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.75)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  } else paintArt(g, w, h, w0, time, c.i);
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '500 17px "IBM Plex Mono", monospace';
  g.fillText(String(c.i + 1).padStart(2, '0') + ' — ' + w0.k.toUpperCase(), 28, 44);
  g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '400 14px "IBM Plex Mono", monospace';
  g.fillText(w0.room ? 'KLICK ZUM BETRETEN' : 'KLICK ZUM ÖFFNEN', w - 28, 44); g.textAlign = 'left';
  g.fillStyle = '#fff'; g.font = '500 62px "Archivo", sans-serif'; g.fillText(w0.t, 26, h - 34);
}

const cards = WORK.map((w, i) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 402; const c = {i, ctx:cv.getContext('2d')}; drawCard(c, 0); return c; });
const nameEl = document.createElement('div');
const clock = new THREE.Clock(); let last = 0;

// Modelle liegen als glTF-JSON mit eingebettetem Puffer vor; daraus wird wieder ein GLB für den GLTFLoader.
async function loadGlbJson(url, progress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url.slice(2) + ': HTTP ' + res.status);
  const total = +res.headers.get('Content-Length') || 0, reader = res.body.getReader(), chunks = []; let got = 0;
  for (;;) { const {done, value} = await reader.read(); if (done) break; chunks.push(value); got += value.length;
    progress && progress('Lade Zimmer … ' + (total ? Math.round(got / total * 100) + ' %' : Math.round(got / 1024) + ' KB')); }
  const j = JSON.parse(new TextDecoder().decode(await new Blob(chunks).arrayBuffer()));
  const raw = atob(j.buffers[0].uri.slice(j.buffers[0].uri.indexOf(',') + 1)), bin = new Uint8Array(raw.length);
  for (let k = 0; k < raw.length; k++) bin[k] = raw.charCodeAt(k);
  delete j.buffers[0].uri;
  let js = new TextEncoder().encode(JSON.stringify(j)); const pad = (4 - js.length % 4) % 4;
  if (pad) { const t = new Uint8Array(js.length + pad); t.set(js); t.fill(32, js.length); js = t; }
  const binPad = (4 - bin.length % 4) % 4, binLen = bin.length + binPad, len = 12 + 8 + js.length + 8 + binLen;
  const out = new ArrayBuffer(len), dv = new DataView(out), u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, len, true);
  dv.setUint32(12, js.length, true); dv.setUint32(16, 0x4E4F534A, true); u8.set(js, 20);
  const o = 20 + js.length; dv.setUint32(o, binLen, true); dv.setUint32(o + 4, 0x004E4942, true); u8.set(bin, o + 8);
  return out;
}

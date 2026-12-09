// Hero: Nachtfahrt durch den Tunnel mit Nachbearbeitung (Fisheye, Farbränder, Lichtspuren).
'use strict';

/* ===================== Hero: Nachtfahrt durch den Tunnel ===================== */
const heroSec = $('hero'), hc = $('hc');
const dr = new THREE.WebGLRenderer({canvas:hc, antialias:false});
dr.setClearColor(0x000000, 1);
const hscene = new THREE.Scene(); hscene.fog = new THREE.Fog(0x03100a, 10, 80);
const hcam = new THREE.PerspectiveCamera(52, 1, .3, 300);
const dSnap = {value:new THREE.Vector2(320, 240)};
function psx(mat) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uSnap = dSnap;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'uniform vec2 uSnap;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + .5) / uSnap * gl_Position.w;');
  };
  return mat;
}
hscene.add(new THREE.HemisphereLight(0x8090a0, 0x050505, .35));
// Tunnel aus Segmenten, die am Auto vorbeiziehen
const SEG = 8, NSEG = 16, TL = SEG * NSEG, segs = [];
const mWall = new THREE.MeshLambertMaterial({color:0x34363a}), mRoad = new THREE.MeshLambertMaterial({color:0x18191b});
const mLine = new THREE.MeshBasicMaterial({color:0xe8d9a8}), mLamp = new THREE.MeshBasicMaterial({color:0xc9ffd9}), mBlue = new THREE.MeshBasicMaterial({color:0xff3b30});
const SIGNS_JP = [['出口', '#2BE38A'], ['深夜', '#FF3B30'], ['チェックアウト', '#FFB000'], ['ホテル', '#FF3B30'], ['東京', '#2BE38A'], ['非常口', '#2BE38A'], ['夜行', '#FFB000']];
function neonTex(txt, col) { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#0a0606'; g.fillRect(0, 0, 256, 96);
  g.strokeStyle = col; g.lineWidth = 3; g.shadowColor = col; g.shadowBlur = 14; g.strokeRect(8, 8, 240, 80); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 ${txt.length > 4 ? 30 : 46}px "Noto Serif JP", serif`; g.fillText(txt, 128, 50); g.fillText(txt, 128, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
for (let i = 0; i < NSEG; i++) {
  const g = new THREE.Group();
  const road = new THREE.Mesh(new THREE.PlaneGeometry(13, SEG), mRoad); road.rotation.x = -Math.PI / 2; g.add(road);
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(SEG, 6), mWall); wall.position.set(s * 6.5, 3, 0); wall.rotation.y = -s * Math.PI / 2; g.add(wall);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, SEG * .55), mLamp); lamp.position.set(s * 4.6, 5.6, 0); g.add(lamp);
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(.6, .25, SEG), mWall); kerb.position.set(s * 6.2, .12, 0); g.add(kerb);
    if (i % 4 === 0) { const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .35, .9), mBlue); b.position.set(s * 6.45, 1.3, 0); g.add(b); }
    if ((i + (s > 0 ? 2 : 0)) % 4 === 1) { const [t, col] = SIGNS_JP[(i * 2 + (s > 0 ? 1 : 0)) % SIGNS_JP.length]; const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({map:neonTex(t, col)})); sg.position.set(s * 6.4, 3.4, 0); sg.rotation.y = -s * Math.PI / 2; g.add(sg); }
  }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(13, SEG), mWall); ceil.rotation.x = Math.PI / 2; ceil.position.y = 6; g.add(ceil);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(.16, .02, SEG * .45), mLine); dash.position.y = .02; g.add(dash);
  for (const s of [-1, 1]) { const edge = new THREE.Mesh(new THREE.BoxGeometry(.1, .02, SEG), mLine); edge.position.set(s * 5.4, .02, 0); g.add(edge); }
  hscene.add(g); segs.push(g);
}
// Lichter: wandern mit den Deckenlampen über das Auto (der typische Tunnel-Effekt)
const sweep = [new THREE.PointLight(0xbfffd2, 0, 14, 1.4), new THREE.PointLight(0xbfffd2, 0, 14, 1.4)];
for (const l of sweep) hscene.add(l);
const fill = new THREE.PointLight(0xff3b30, 9, 12, 1.5); fill.position.set(-4, 1.2, 2); hscene.add(fill);
// Auto
const car = new THREE.Group(); hscene.add(car);
let carModel = null, wheels = [];
function setCarModel(obj) { if (carModel) car.remove(carModel); carModel = obj; car.add(carModel); }
{ const g = new THREE.Group(), m = psx(new THREE.MeshLambertMaterial({color:0x2a2a2e}));
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.1, .8, 4.4), m); b.position.y = .7; g.add(b);
  const c = new THREE.Mesh(new THREE.BoxGeometry(1.8, .6, 2.2), m); c.position.set(0, 1.4, .3); g.add(c); setCarModel(g); }
const headL = new THREE.SpotLight(0xfff4e0, 80, 40, .5, .5, 1.3); headL.position.set(0, .9, -2.2); car.add(headL);
const headT = new THREE.Object3D(); headT.position.set(0, 0, -16); car.add(headT); headL.target = headT;

// Nachbearbeitung: niedrige Auflösung, Fischauge, Schwarz-Weiß mit blauem Akzent, Bandrauschen
const FE0 = .86, FE1 = .26;                 // Fisheye: Mitte leicht gezoomt, Ränder gestaucht (Hero und Regal gleich)
const txtC = document.createElement('canvas'); txtC.width = txtC.height = 2;
const txtT = new THREE.CanvasTexture(txtC); txtT.colorSpace = THREE.SRGBColorSpace;
function drawHeroText(iw, ih, pr) {
  txtC.width = iw; txtC.height = ih; const g = txtC.getContext('2d'), W = iw / pr, mob = W < 700;
  g.setTransform(pr, 0, 0, pr, 0, 0); g.clearRect(0, 0, W, ih / pr);
  const fs = clamp(W * .17, 78, 280), kfs = clamp(W * .016, 14, 22), left = mob ? 14 : 24, bottom = mob ? 120 : 28;
  const base2 = ih / pr - bottom - kfs * 1.25 - 14 - fs * .06, base1 = base2 - fs * .8;
  g.font = `900 ${fs}px Archivo, sans-serif`; let sx = 1;
  if ('fontStretch' in g) g.fontStretch = 'extra-condensed';
  if (g.measureText('SCHLENDER').width > fs * 4.2) sx = .66;     // ohne schmalen Schnitt: per Skalierung stauchen
  g.fillStyle = 'rgba(242,236,220,.92)'; g.textBaseline = 'alphabetic';
  g.save(); g.translate(left, 0); g.scale(sx, 1); g.fillText('LEON', 0, base1); g.fillText('SCHLENDER', 0, base2); g.restore();
  if ('fontStretch' in g) g.fontStretch = 'normal';
  g.font = `700 ${kfs}px "Noto Serif JP", serif`; if ('letterSpacing' in g) g.letterSpacing = (kfs * .3) + 'px';
  g.fillStyle = '#FF3B30'; g.fillText('レオン・シュレンダー', left, base2 + 14 + kfs * 1.05);
  txtT.needsUpdate = true;
}
let heroQ = 1;                                  // wird kleiner, wenn der Rechner nicht hinterherkommt
const rt = new THREE.WebGLRenderTarget(2, 2, {samples:2});
const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms:{tex:{value:rt.texture}, prev:{value:null}, trail:{value:0}, time:{value:0}, res:{value:new THREE.Vector2(480, 270)}, glitch:{value:0}, txt:{value:txtT}, toff:{value:0}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D tex,prev,txt;uniform float time,glitch,trail,toff;uniform vec2 res;
float h(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 c=vUv-.5; c.x*=res.x/res.y; float r2=dot(c,c);
  vec2 d=c*(${FE0.toFixed(3)}+${FE1.toFixed(3)}*r2); d.x/=res.x/res.y; vec2 uv=.5+d;
  float em=smoothstep(0.,.015,uv.x)*smoothstep(1.,.985,uv.x)*smoothstep(0.,.02,uv.y)*smoothstep(1.,.98,uv.y); uv=clamp(uv,0.,1.);
  float line=floor(uv.y*res.y), fr=floor(time*24.);
  uv.x+=(h(line+fr)-.5)*.0003+glitch*step(.9,h(floor(uv.y*18.)+fr))*(h(fr)-.5)*.015;
  float ca=.0008+.0024*r2;
  vec3 col=vec3(texture2D(tex,uv+vec2(ca,0)).r,texture2D(tex,uv).g,texture2D(tex,uv-vec2(ca,0)).b);
  float l=dot(col,vec3(.299,.587,.114));
  vec3 sh=col*vec3(.62,1.08,.86)+vec3(.0,.05,.035);
  vec3 hi=col*vec3(1.2,.98,.72)+vec3(.04,.02,0.);
  vec3 o=mix(sh,hi,smoothstep(.3,.85,l));
  o=mix(vec3(dot(o,vec3(.3,.59,.11))),o,1.15);
  o=smoothstep(.02,.95,o);
  vec3 pv=texture2D(prev,vUv+vec2(trail*.002,0.)).rgb;
  o=max(o,pv*(.18+.22*trail)*step(.55,dot(pv,vec3(.33))));
  vec2 tu=uv+vec2(0.,toff); vec4 tg=texture2D(txt,tu); float tr=texture2D(txt,tu+vec2(ca*2.5,0.)).a, tb=texture2D(txt,tu-vec2(ca*2.5,0.)).a;
  o=mix(o,tg.rgb,vec3(tr,tg.a,tb)*.4);
  o+=(h2(uv*res+time*61.)-.5)*.03;
  o*=.985+.015*sin(uv.y*res.y*1.5708);
  o*=smoothstep(1.05,.35,length(vUv-.5)*1.2)*em;
  gl_FragColor=vec4(o,1.);
}`, depthTest:false, depthWrite:false}));
const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); postScene.add(post);
const fb = [new THREE.WebGLRenderTarget(2, 2), new THREE.WebGLRenderTarget(2, 2)]; let fbi = 0;
const blit = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({map:fb[0].texture, depthTest:false, depthWrite:false}));
const blitScene = new THREE.Scene(); blitScene.add(blit);

let hOn = true, hq = 0, hqT = 0, off = 0, HW = 1, HH = 1, subI = -1;
const SUBS = [['Jedes Projekt ist ein Tape.', 'どのプロジェクトも一本のテープ。'], ['Die Tapes liegen weiter unten.', 'テープはこの先に。']];
new IntersectionObserver(es => { hOn = es[0].isIntersecting; }).observe(heroSec);
function resizeHero() {
  HW = hc.clientWidth || innerWidth; HH = hc.clientHeight || innerHeight;
  const pr = Math.min(devicePixelRatio, 1.5) * heroQ; dr.setPixelRatio(pr); dr.setSize(HW, HH, false);
  const ih = Math.round(HH * pr), iw = Math.round(HW * pr); rt.setSize(iw, ih); for (const t of fb) t.setSize(iw, ih);
  post.material.uniforms.res.value.set(iw, ih);
  hcam.aspect = HW / HH; hcam.fov = HW / HH < 1 ? 70 : 52; hcam.updateProjectionMatrix();
  dSnap.value.set(iw * .7, ih * .7);
  drawHeroText(iw, ih, pr);
}
let slowT = 0, fastT = 0;
function adaptHero(dt) {
  // längere Zeit unter ~45 Bildern/s: Auflösung stufenweise senken (bis 60 %)
  if (dt > 1 / 45) { slowT += dt; fastT = 0; } else { fastT += dt; slowT = Math.max(0, slowT - dt * .5); }
  if (slowT > 1.2 && heroQ > .6) { heroQ = Math.max(.6, heroQ - .15); slowT = 0; resizeHero(); }
}

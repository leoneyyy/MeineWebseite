// Über mich: der große Röhrenfernseher, Ein- und Ausschalten.
'use strict';

{ // Über mich im Röhrenfernseher: einschalten, wenn er ins Bild kommt, dann gleiten die Zeilen herein
  const scr = $('tvscr'), set = $('tvset'), warp = $('tvwarp'), rvs = [...warp.querySelectorAll('.rv')];
  let onAt = 0, tvVis = false;
  const io = new IntersectionObserver(es => { tvVis = es[0].isIntersecting; }, {threshold:0});
  io.observe(scr);
  function powerOn() {
    if (scr.classList.contains('on')) return;
    scr.classList.add('on'); set.classList.add('on'); onAt = performance.now();
    rvs.forEach((el, n) => { el.style.setProperty('--d', (reduced ? 0 : .95 + n * .12) + 's'); el.classList.add('in'); });
  }
  // Anfahrt: der Fernseher kommt aus dem Dunkeln, kippt gerade und wird groß; erst dann geht er an
  const aboutSec = $('about'), glow = $('aglow'); let aq = 0;
  (function approach() {
    requestAnimationFrame(approach);
    const r = aboutSec.getBoundingClientRect(); if (r.top > innerHeight * 1.3 || r.bottom < 0) return;
    const tgt = reduced ? 1 : clamp((innerHeight - r.top) / (innerHeight * .85));
    aq += (tgt - aq) * .12; const e = smooth(aq);
    set.style.transform = e > .999 ? '' : `perspective(1600px) translateY(${(1 - e) * 26}vh) rotateX(${(1 - e) * 22}deg) scale(${.5 + e * .5})`;
    set.style.filter = e > .999 ? '' : `brightness(${.25 + e * .75})`;
    glow.style.opacity = e;
    if (e > .9) powerOn();
    // ganz unten geht der Fernseher aus, beim Hochscrollen wieder an
    if (scr.classList.contains('on') && performance.now() - onAt > 1600) {
      const left = document.documentElement.scrollHeight - (scrollY + innerHeight);
      if (left < 3 && !scr.classList.contains('off')) { scr.classList.add('off'); set.classList.add('off'); }
      else if (left > 60 && scr.classList.contains('off')) { scr.classList.remove('off', 'on'); set.classList.remove('off'); void scr.offsetWidth; scr.classList.add('on'); onAt = performance.now(); }
    }
  })();
  // Rauschen und Zählwerk laufen nur, solange der Fernseher sichtbar ist
  const nc = $('tvnoise'), ng = nc.getContext('2d'), nimg = ng && ng.createImageData ? ng.createImageData(nc.width, nc.height) : null; let nf = 0;
  (function tick(t) {
    requestAnimationFrame(tick); if (!tvVis || reduced || !nimg) return;
    if (nf++ % 2 === 0) { const d = nimg.data; for (let p = 0; p < d.length; p += 4) { const v = Math.random() * 255 | 0; d[p] = d[p + 1] = d[p + 2] = v; d[p + 3] = 255; } ng.putImageData(nimg, 0, 0); }
    if (onAt) { const sec = Math.floor((t - onAt) / 1000); $('tvtc').textContent = [sec / 3600, sec / 60 % 60, sec % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); }
  })(0);
  // Wölbung der Mattscheibe: Verschiebungskarte passend zur Größe, als SVG-Filter auf den Bildinhalt
  const fil = document.getElementById('crtwarp'), map = document.getElementById('crtmap'), disp = fil.querySelector('feDisplacementMap');
  let mapUrl = null, mapKey = '';
  function warpMap() {
    const w = warp.offsetWidth, h = warp.offsetHeight; if (!w || !h) return;
    const key = Math.round(w / 40) + 'x' + Math.round(h / 40); if (key === mapKey) return; mapKey = key;
    const S = Math.max(w, h) * .12, N = 128, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'); if (!g || !g.createImageData) return;
    const im = g.createImageData(N, N), as = w / h;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + .5) / N - .5, v = (y + .5) / N - .5, cx = u * Math.min(as, 1.8), cy = v, r2 = cx * cx + cy * cy, f = .955 + .2 * r2 - 1;
      const p = (y * N + x) * 4; im.data[p] = clamp(.5 + u * f * w / S) * 255; im.data[p + 1] = clamp(.5 + v * f * h / S) * 255; im.data[p + 2] = 128; im.data[p + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    c.toBlob && c.toBlob(b => { if (!b) return; if (mapUrl) URL.revokeObjectURL(mapUrl); mapUrl = URL.createObjectURL(b);
      for (const el of [fil, map]) { el.setAttribute('width', w); el.setAttribute('height', h); }
      map.setAttribute('href', mapUrl); disp.setAttribute('scale', S); warp.style.filter = 'url(#crtwarp)'; });
  }
  if (!reduced && !/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) { setTimeout(warpMap, 300); addEventListener('resize', () => { clearTimeout(warpMap.t); warpMap.t = setTimeout(() => { mapKey = ''; warpMap(); }, 200); }); }
}

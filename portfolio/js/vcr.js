// VCR-Filter über allen Projektansichten.
'use strict';

{ // VCR-Filter auch in den Projekten: Rauschen, Scanlines, gewölbte Ecken, Einschalt-Flackern
  const ovs = ['room', 'tvx', 'proj', 'sol', 'em'].map($).filter(Boolean);
  const layers = ovs.map(ov => {
    const v = document.createElement('div'); v.className = 'vcr'; v.setAttribute('aria-hidden', 'true');
    v.innerHTML = '<canvas width="320" height="180"></canvas><div class="fx"></div><div class="glass"></div><div class="mask"></div><div class="vosd">▶ PLAY</div><div class="flash"></div>';
    ov.appendChild(v); return {ov, v, c:v.querySelector('canvas'), shown:false};
  });
  const nimg = (() => { try { return document.createElement('canvas').getContext('2d').createImageData(320, 180); } catch (e) { return null; } })();
  let nf = 0;
  (function tick() {
    requestAnimationFrame(tick);
    for (const L of layers) {
      const vis = L.ov.getClientRects().length > 0;
      if (vis && !L.shown && !reduced) { L.v.classList.remove('boot'); void L.v.offsetWidth; L.v.classList.add('boot'); }
      L.shown = vis;
      if (vis && nimg && !reduced && nf % 2 === 0) { const d = nimg.data; for (let p = 0; p < d.length; p += 4) { const x = Math.random() * 255 | 0; d[p] = d[p + 1] = d[p + 2] = x; d[p + 3] = 255; } const g = L.c.getContext('2d'); g && g.putImageData(nimg, 0, 0); }
    }
    nf++;
  })();
}

// Übergang: in die Karte bzw. den Bildschirm hineingezogen werden.
'use strict';

/* ---------- Übergang: in die Karte hineingezogen ---------- */
const pullEl = $('pull'), pullBg = $('pullbg'), pullG = pullEl.getContext('2d');
let pullRect = null, pullI = -1, pulling = false;
function gridRect(g) {
  const w = g.w / g.vw * W, h = g.h / g.vh * H;
  return {left:(g.x / g.vw + .5) * W - w / 2, top:(.5 - g.y / g.vh) * H - h / 2, width:w, height:h};
}
const box = r => [r.left + 'px', r.top + 'px', r.width + 'px', r.height + 'px'];
const FULL = () => ({left:0, top:0, width:innerWidth, height:innerHeight});
function frameAt(r, radius) { const [l, t, w, h] = box(r); return {left:l, top:t, width:w, height:h, borderRadius:radius}; }
function pullOpen(i, rect) {
  if (pulling) return;
  if (reduced) return openWork(i);
  pulling = true; pullI = i; pullRect = rect;
  drawCard(cards[i], clock.getElapsedTime());
  pullG.imageSmoothingEnabled = false; pullG.drawImage(cards[i].ctx.canvas, 0, 0, 640, 402);
  Object.assign(pullEl.style, {display:'block', opacity:1}); pullBg.style.display = 'block';
  nameEl.style.opacity = 0;
  const ease = 'cubic-bezier(.7,0,.15,1)';
  pullBg.animate([{opacity:0}, {opacity:1}], {duration:700, easing:ease, fill:'forwards'});
  const a = pullEl.animate([frameAt(rect, '6px'), {...frameAt(FULL(), '0px'), offset:.85}, {...frameAt(FULL(), '0px'), transform:'scale(1.06)'}],
    {duration:820, easing:ease, fill:'forwards'});
  a.onfinish = () => {
    openWork(i);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      pullEl.animate([{opacity:1}, {opacity:0}], {duration:420, easing:'ease-out', fill:'forwards'}).onfinish = () => {
        pullEl.style.display = 'none'; pullBg.style.display = 'none'; pullEl.getAnimations().forEach(x => x.cancel()); pullBg.getAnimations().forEach(x => x.cancel()); pulling = false;
      };
    }));
  };
}
function pullClose(done) {
  if (reduced || !pullRect || pullI < 0) return done();
  pulling = true;
  Object.assign(pullEl.style, {display:'block'}); pullBg.style.display = 'block';
  pullBg.animate([{opacity:1}, {opacity:0}], {duration:620, easing:'cubic-bezier(.5,0,.2,1)', fill:'forwards'});
  done();
  const a = pullEl.animate([{...frameAt(FULL(), '0px'), opacity:0}, {...frameAt(FULL(), '0px'), opacity:1, offset:.15}, {...frameAt(pullRect, '6px'), opacity:1}],
    {duration:650, easing:'cubic-bezier(.5,0,.2,1)', fill:'forwards'});
  a.onfinish = () => { pullEl.style.display = 'none'; pullBg.style.display = 'none'; pullEl.getAnimations().forEach(x => x.cancel()); pullBg.getAnimations().forEach(x => x.cancel()); pulling = false; pullI = -1; };
}

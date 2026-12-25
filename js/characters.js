// مريم، بوبو، ملاك، ودودي: تركيب المجسمات وتحريكها.
import * as T from '../vendor/three.js';
import { geo } from './models.js';

// ---------- وجه مريم: مرسوم على قناع ملتصق بالجلد ----------
const S = 1024, X = x => (x + .25) / .5 * S, Y = y => (1 - (y - .93) / .46) * S;
function paintFace(mood) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  const glow = (x, y, r, col, sy = .7) => { g.save(); g.translate(X(x), Y(y)); g.scale(1, sy); const k = g.createRadialGradient(0, 0, 0, 0, 0, r); k.addColorStop(0, col); k.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = k; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); };
  for (const s of [-1, 1]) { glow(s * .168, 1.035, 112, 'rgba(247,110,130,.55)', .62); glow(s * .118, 1.195, 130, 'rgba(236,130,146,.32)', .5); }
  glow(0, 1.075, 30, 'rgba(226,120,110,.35)', .5);
  const DARK = '#21141B';
  for (const s of [-1, 1]) {
    g.save(); g.translate(X(s * .113), Y(1.14)); g.scale(s * 1.34, 1.3); // الجهة الخارجية = +x
    if (mood === 'happy' || mood === 'blink') {
      const up = mood === 'happy'; g.strokeStyle = DARK; g.lineWidth = 21; g.beginPath(); g.moveTo(-82, up ? 30 : 6); g.quadraticCurveTo(4, up ? -82 : 78, 86, up ? 22 : 2); g.stroke();
      g.lineWidth = 11; for (const [x, y, a, b] of up ? [[82, 18, 112, 10], [66, -8, 96, -26]] : [[84, 6, 112, 20], [62, 28, 84, 50], [32, 40, 42, 66]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); }
    } else {
      const eye = new Path2D('M-92 26C-88-58-46-122 14-124 66-124 98-70 98-12 96 50 62 104 6 106-52 106-88 74-92 26Z');
      g.save(); g.fillStyle = '#FFFDFC'; g.fill(eye); g.clip(eye);
      const ix = -4, iy = 2; let k = g.createRadialGradient(ix, iy + 34, 8, ix, iy, 100); k.addColorStop(0, '#A5673D'); k.addColorStop(.42, '#5E331D'); k.addColorStop(.8, '#2E170D'); k.addColorStop(1, '#190B07'); g.fillStyle = k; g.beginPath(); g.ellipse(ix, iy, 78, 98, 0, 0, 7); g.fill(); // جوزي غامق
      g.fillStyle = '#120705'; g.beginPath(); g.ellipse(ix, iy - 6, 37, 48, 0, 0, 7); g.fill();
      g.globalAlpha = .55; g.strokeStyle = '#D79A66'; g.lineWidth = 5; for (let i = 0; i < 9; i++) { const a = .5 + i * .27; g.beginPath(); g.moveTo(ix + Math.cos(a) * 46, iy + Math.sin(a) * 58); g.lineTo(ix + Math.cos(a) * 64, iy + Math.sin(a) * 82); g.stroke(); } g.globalAlpha = 1;
      k = g.createLinearGradient(0, -124, 0, -40); k.addColorStop(0, 'rgba(60,24,34,.62)'); k.addColorStop(1, 'rgba(60,24,34,0)'); g.fillStyle = k; g.fillRect(-110, -130, 220, 100);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - s * 28, iy - 44, 25, 31, s * .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(ix + s * 30, iy + 40, 13, 16, 0, 0, 7); g.fill(); g.globalAlpha = .8; g.beginPath(); g.arc(ix + s * 34, iy - 34, 7, 0, 7); g.fill(); g.restore();
      g.fillStyle = DARK; g.fill(new Path2D('M-98 34C-100-62-52-138 14-140 74-140 106-88 110-40L138-62C134-34 122-14 102-2 98-66 68-108 14-108-40-108-80-56-88 24-88 34-96 44-98 34Z')); // رمش علوي بجناح
      g.fill(new Path2D('M84-96L124-128C122-104 112-84 98-72ZM48-126L74-160C80-138 76-122 66-110Z'));
      g.strokeStyle = 'rgba(80,40,46,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-46, 96); g.quadraticCurveTo(10, 124, 62, 92); g.stroke();
      g.strokeStyle = 'rgba(176,96,96,.65)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-66, -134); g.quadraticCurveTo(6, -186, 84, -142); g.stroke();
    }
    g.restore();
    // حاجب ناعم ومرتب
    g.save(); g.translate(X(s * .119), Y(1.272 + (mood === 'happy' ? .014 : 0))); g.scale(s * .92, .92); g.fillStyle = '#2A1A20'; g.globalAlpha = .88; g.fill(new Path2D('M-70 6C-36-24 26-34 92 6 96 9 92 14 87 12 34-6-12-4-58 24-74 32-84 18-70 6Z')); g.restore();
  }
  // الفم
  g.save(); g.translate(X(0), Y(1.014)); g.scale(1.3, 1.25); 
  if (mood === 'happy' || mood === 'talk') { const h = mood === 'happy' ? 62 : 44, w = mood === 'happy' ? 60 : 36; g.fillStyle = '#A92A45'; const m = new Path2D(`M${-w}-14C${-w * .4}-4 ${w * .4}-4 ${w}-14C${w * .9} ${h * .8} ${w * .45} ${h} 0 ${h}S${-w * .9} ${h * .8} ${-w}-14Z`); g.fill(m); g.save(); g.clip(m); g.fillStyle = '#FF8DA0'; g.beginPath(); g.ellipse(0, h + 4, w * .7, h * .5, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-w * .62, -18, w * 1.24, 18); g.restore(); g.strokeStyle = '#8E2038'; g.lineWidth = 8; g.stroke(m); }
  else { g.fillStyle = 'rgba(232,92,116,.9)'; g.fill(new Path2D('M-44-2C-24-14-12-16 0-8 12-16 24-14 44-2 26 26 12 32 0 32S-26 26-44-2Z')); g.strokeStyle = '#A83048'; g.lineWidth = 7.5; g.beginPath(); g.moveTo(-58, -9); g.quadraticCurveTo(-30, 8, 0, 5); g.quadraticCurveTo(30, 8, 58, -9); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-8, 18, 13, 5, -.1, 0, 7); g.fill(); }
  g.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

// عظام الجسم: [الأب، المفصل]
const J = [[-1, 0, .45, 0], [0, 0, .66, 0], [1, -.165, .765, 0], [2, -.285, .615, .005], [1, .165, .765, 0], [4, .285, .615, .005], [0, -.092, .38, 0], [6, -.1, .225, .004], [0, .092, .38, 0], [8, .1, .225, .004]];
const lerp = (a, b, t) => a + (b - a) * t;

export function makeMaryam(mat, hairMat, faceMat, outfit = 'pink') {
  const g = new T.Group(), shadow = m => { m.castShadow = true; return m; };
  const bones = J.map(() => new T.Bone()); J.forEach(([p, x, y, z], i) => { const [, a, b, c] = p < 0 ? [0, 0, 0, 0] : J[p]; bones[i].position.set(x - a, y - b, z - c); if (p >= 0) bones[p].add(bones[i]); });
  const skin = new T.SkinnedMesh(geo('m.' + outfit), mat); skin.frustumCulled = false; shadow(skin); g.add(bones[0], skin); g.updateMatrixWorld(true); skin.bind(new T.Skeleton(bones), new T.Matrix4());
  const [hips, chest, aL, fL, aR, fR, tL, sL, tR, sR] = bones;
  const head = new T.Group(); head.position.set(0, .27, 0); head.scale.setScalar(.94); chest.add(head); // مفصل الرگبة عند 0.93
  const on = (name, m, pivot) => { const h = new T.Group(), k = shadow(new T.Mesh(geo(name), m)); h.position.set(pivot[0], pivot[1] - .93, pivot[2]); k.position.set(-pivot[0], -pivot[1], -pivot[2]); h.add(k); head.add(h); return h; };
  on('m.head', mat, [0, .93, 0]); on('m.hair', hairMat, [0, .93, 0]); const back = on('m.back', hairMat, [0, 1.3, -.1]), lockL = on('m.lockL', hairMat, [-.33, 1.2, .08]), lockR = on('m.lockR', hairMat, [.33, 1.2, .08]);
  const faces = {}, face = m => faces[m] ||= paintFace(m); faceMat.map = face('open'); const fm = on('m.face', faceMat, [0, .93, 0]); fm.children[0].castShadow = false; fm.children[0].renderOrder = 2; face('blink');
  let hat = null; const setHat = n => { hat?.removeFromParent(); hat = n ? on('h.' + n, mat, [0, .93, 0]) : null; };
  let walk = 0, run = 0, blink = 2, mood = 'open', moodT = 0, act = null, actT = 0, ph = 0, lean = 0;
  const acts = { hop: .9, cheer: 1.5, pull: .5, shake: .45, reap: .45, wave: 1.6, pick: .7 };
  return {
    group: g, head, hips, bones, faceMat, handR: fR,
    setOutfit(n) { skin.geometry = geo('m.' + n); }, setHat,
    mood(m, s = 1.6) { mood = m; moodT = s; }, act(a) { act = a; actT = 0; if (a === 'hop' || a === 'cheer' || a === 'wave') this.mood('happy', 1.5); }, get acting() { return !!act; },
    look: { x: 0, y: 0 },
    update(t, dt, speed = 0, swim = false) {
      const e = Math.min(1, dt * 9); walk = lerp(walk, speed > .15 ? 1 : 0, e); run = lerp(run, speed > 4.4 ? 1 : 0, e * .6); ph += dt * (6.4 + run * 4.2 + Math.min(speed, 6) * .5) * (walk > .02 ? 1 : 0); const s = Math.sin(ph), c = Math.cos(ph), idle = 1 - walk, br = Math.sin(t * 1.9);
      const amp = .55 + run * .35; tL.rotation.x = -s * amp * walk; tR.rotation.x = s * amp * walk; sL.rotation.x = Math.max(0, c) * (.7 + run * .7) * walk; sR.rotation.x = Math.max(0, -c) * (.7 + run * .7) * walk;
      const ax = .5 + run * .45; aL.rotation.set(s * ax * walk + idle * br * .02, 0, .30 - run * .1 + idle * br * .025); aR.rotation.set(-s * ax * walk + idle * br * .02, 0, -.30 + run * .1 - idle * br * .025); fL.rotation.set(-(.28 + run * .9) * walk - .1, 0, 0); fR.rotation.set(-(.28 + run * .9) * walk - .1, 0, 0);
      hips.position.y = .45 + Math.abs(c) * (.028 + run * .03) * walk + br * .004 * idle; hips.rotation.set(walk * (.05 + run * .12), s * .07 * walk + Math.sin(t * .7) * .03 * idle, s * .035 * walk + Math.sin(t * .7) * .025 * idle); chest.rotation.set(br * .012, -s * .1 * walk, -s * .03 * walk);
      let hx = -walk * (.04 + run * .1) + br * .012 + this.look.y, hy = this.look.x + Math.sin(t * .53) * .12 * idle, hz = Math.sin(t * .9) * .03 + s * .02 * walk, off = 0, roll = 0;
      if (act) { actT += dt; const k = Math.min(1, actT / acts[act]), b = Math.sin(k * Math.PI), q = Math.sin(k * 26);
        if (act === 'hop') { off = b * .34; for (const a of [aL, aR]) a.rotation.z += (a === aL ? -1 : 1) * b * 2.1; tL.rotation.x -= b * .5; tR.rotation.x += b * .3; sL.rotation.x += b * .9; }
        else if (act === 'cheer') { off = Math.abs(Math.sin(k * Math.PI * 3)) * .15 * (1 - k * .3); aL.rotation.z -= 2.25 * Math.min(1, b * 2); aR.rotation.z += 2.25 * Math.min(1, b * 2); fL.rotation.x = fR.rotation.x = -.3; roll = Math.sin(k * 12) * .09; }
        else if (act === 'wave') { aR.rotation.z += 2.2 * Math.min(1, b * 3); fR.rotation.z = Math.sin(t * 13) * .5 * Math.min(1, b * 3); hz += .1 * b; }
        else if (act === 'pull') { hips.rotation.x += .85 * (1 - k) + .1; chest.rotation.x += .35 * (1 - k); aL.rotation.x = aR.rotation.x = -1.15 - (1 - k) * .3; aL.rotation.z = .1; aR.rotation.z = -.1; tL.rotation.x = -.45 * (1 - k); tR.rotation.x = -.45 * (1 - k); sL.rotation.x = sR.rotation.x = .8 * (1 - k); hx -= .4 * (1 - k); }
        else if (act === 'shake') { aL.rotation.x = aR.rotation.x = -1.5; aL.rotation.z = .15; aR.rotation.z = -.15; hips.rotation.z += q * .12; aL.rotation.y = aR.rotation.y = q * .3; }
        else if (act === 'reap') { aR.rotation.x = -1.3 + b * .4; aR.rotation.y = lerp(-.9, .9, k); aR.rotation.z = -.1; hips.rotation.y += lerp(.3, -.35, k); hips.rotation.x += .3; }
        else if (act === 'pick') { hips.rotation.x += b * .9; chest.rotation.x += b * .3; aR.rotation.x = -1.2 * b; tL.rotation.x -= b * .5; tR.rotation.x -= b * .5; sL.rotation.x += b; sR.rotation.x += b; hips.position.y -= b * .06; }
        if (k >= 1) { act = null; } }
      if (swim) { tL.rotation.x = -.7 + s * .2; tR.rotation.x = -.7 - s * .2; sL.rotation.x = sR.rotation.x = .5; aL.rotation.z -= .55; aR.rotation.z += .55; }
      g.children[0].position.y += off; hips.rotation.z += roll; head.rotation.set(hx, hy, hz);
      lean = lerp(lean, -walk * (.16 + run * .3) - off * .8, Math.min(1, dt * 6)); back.rotation.set(lean + Math.sin(t * 2.3) * .025, 0, Math.sin(t * 1.5) * .025 - s * .06 * walk); lockL.rotation.set(-lean * .5 + Math.sin(t * 2.1) * .03, 0, Math.sin(t * 1.7) * .02 - s * .04 * walk); lockR.rotation.set(-lean * .5 + Math.sin(t * 2.2 + 1) * .03, 0, Math.sin(t * 1.8) * .02 - s * .04 * walk);
      if (moodT > 0) { moodT -= dt; if (moodT <= 0) mood = 'open'; } let f = mood; if (mood !== 'happy') { if (t > blink) f = 'blink'; if (t > blink + .13) { blink = t + 1.8 + Math.random() * 3.2; f = mood; } } faceMat.map = face(f);
    },
  };
}

export function makeBobo(mat) {
  const g = new T.Group(), inner = new T.Group(), k = new T.Mesh(geo('b.body'), mat); g.add(inner); inner.add(k); k.castShadow = true;
  const wings = [-1, 1].map(s => { const p = new T.Group(), m = new T.Mesh(geo(s < 0 ? 'b.wingL' : 'b.wingR'), mat); m.castShadow = true; p.position.set(s * .185, .06, -.02); p.add(m); inner.add(p); return p; }); let sit = 0;
  return { group: g, inner, peck: 0, sit: false, update(t, dt, fast) {
    sit += ((this.sit ? 1 : 0) - sit) * Math.min(1, dt * 7); const f = Math.sin(t * (fast ? 25 : 16)) * .8; wings[0].rotation.set(0, -.2 * sit, lerp(f * -1 - .1, 1.15 + Math.sin(t * 2) * .05, sit)); wings[1].rotation.set(0, .2 * sit, lerp(f + .1, -1.15 - Math.sin(t * 2) * .05, sit));
    inner.position.y = Math.sin(t * 3) * .055 * (1 - sit); inner.rotation.set((fast ? .4 : .06) + this.peck * .9, 0, Math.sin(t * 1.9) * .08);
  } };
}
export function makeMalak(mat) { const m = new T.Mesh(geo('k.body'), mat); m.castShadow = true; return m; }
// عيون دودي وحمرة خفيفة. الحواجب واللحية والشعر منحوتين (tools/sculpt/doody.py)
function paintDoody() {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    let k = g.createRadialGradient(X(s * .165), Y(1.128), 0, X(s * .165), Y(1.128), 95); k.addColorStop(0, 'rgba(226,96,84,.34)'); k.addColorStop(1, 'rgba(226,96,84,0)'); g.fillStyle = k; g.fillRect(0, 0, S, S);
    g.save(); g.translate(X(s * .108), Y(1.198)); g.scale(s * 1.2, 1.18);
    const eye = new Path2D('M-90 18C-78-46-42-84 8-88 56-90 90-54 98-8 82 42 50 72 2 74-48 74-82 52-90 18Z'), ix = -2, iy = -4;
    g.save(); g.fillStyle = '#FFFDFB'; g.fill(eye); g.clip(eye); k = g.createRadialGradient(ix, iy + 26, 6, ix, iy, 76); k.addColorStop(0, '#A2683C'); k.addColorStop(.45, '#623A20'); k.addColorStop(.85, '#2C170D'); k.addColorStop(1, '#170A06'); g.fillStyle = k; g.beginPath(); g.ellipse(ix, iy, 62, 74, 0, 0, 7); g.fill();
    g.fillStyle = '#120705'; g.beginPath(); g.ellipse(ix, iy - 2, 29, 36, 0, 0, 7); g.fill(); k = g.createLinearGradient(0, -90, 0, -26); k.addColorStop(0, 'rgba(46,20,20,.7)'); k.addColorStop(1, 'rgba(46,20,20,0)'); g.fillStyle = k; g.fillRect(-110, -96, 220, 76);
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - s * 22, iy - 30, 17, 21, s * .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(ix + s * 22, iy + 30, 9, 11, 0, 0, 7); g.fill(); g.restore();
    g.fillStyle = '#1C1011'; g.fill(new Path2D('M-98 26C-90-54-50-102 10-106 68-106 104-62 112-2 102 2 96-2 92-10 80-52 50-78 8-76-40-74-74-38-86 22-88 32-96 34-98 26Z')); // جفن ثخين
    g.strokeStyle = 'rgba(120,66,52,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-44, 82); g.quadraticCurveTo(8, 100, 56, 74); g.stroke(); g.restore();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function makeDoody(mat) {
  const g = new T.Group(), m = new T.Mesh(geo('d.body'), mat); m.castShadow = true; g.add(m);
  const h = new T.Mesh(geo('d.head'), mat); h.castShadow = true; g.add(h); const f = new T.Mesh(geo('d.face'), new T.MeshBasicMaterial({ map: paintDoody(), transparent: true, depthWrite: false })); f.renderOrder = 2; g.add(f);
  const glass = new T.Mesh(new T.SphereGeometry(.46, 30, 22), new T.MeshBasicMaterial({ color: '#DDF2FF', transparent: true, opacity: .13, depthWrite: false })); glass.position.y = 1.22; glass.renderOrder = 3; g.add(glass);
  const ring = new T.Mesh(new T.TorusGeometry(.462, .02, 10, 44), new T.MeshBasicMaterial({ color: '#fff' })); ring.position.y = 1.22; g.add(ring); return g;
}

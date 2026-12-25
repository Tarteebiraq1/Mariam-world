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

// إيد توصل لنقطة بالعالم: الكتف والعكس ينحسبون وحدهم. k = 0..1 شكد نمشي وية الحركة
const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion();
function reach(up, fore, hand, target, k, pole) {
  if (k <= .001) return; const par = up.parent; par.updateWorldMatrix(true, false); const d = par.worldToLocal(v1.copy(target)).sub(up.position), a = fore.position.length(), b = hand.length(), L = Math.min(a + b - .004, Math.max(Math.abs(a - b) + .01, d.length())); d.normalize();
  const p = v2.copy(pole).transformDirection(q0.copy(par.matrixWorld).invert()); p.addScaledVector(d, -p.dot(d)).normalize(); const c = Math.min(1, Math.max(-1, (a * a + L * L - b * b) / (2 * a * L))), e = v3.copy(d).multiplyScalar(c * a).addScaledVector(p, Math.sqrt(1 - c * c) * a);
  q1.setFromUnitVectors(v4.copy(fore.position).normalize(), v2.copy(e).normalize()); const w = d.multiplyScalar(L).sub(e).applyQuaternion(q2.copy(q1).invert()).normalize(); up.quaternion.slerp(q1, k); q2.setFromUnitVectors(v4.copy(hand).normalize(), w); fore.quaternion.slerp(q2, k);
}
const q0 = new T.Matrix4();
const rig = (name, mat, J, g) => { const bones = J.map(() => new T.Bone()); J.forEach(([p, x, y, z], i) => { const [, a, b, c] = p < 0 ? [0, 0, 0, 0] : J[p]; bones[i].position.set(x - a, y - b, z - c); if (p >= 0) bones[p].add(bones[i]); });
  const skin = new T.SkinnedMesh(geo(name), mat); skin.frustumCulled = false; skin.castShadow = true; g.add(bones[0], skin); g.updateMatrixWorld(true); skin.bind(new T.Skeleton(bones), new T.Matrix4()); return { bones, skin }; };

export function makeMaryam(mat, hairMat, faceMat, outfit = 'pink') {
  const g = new T.Group(), shadow = m => { m.castShadow = true; return m; };
  const { bones, skin } = rig('m.' + outfit, mat, J, g), HL = new T.Vector3(-.12, -.185, .065), HR = new T.Vector3(.12, -.185, .065);
  const [hips, chest, aL, fL, aR, fR, tL, sL, tR, sR] = bones;
  const head = new T.Group(); head.position.set(0, .27, 0); head.scale.setScalar(.94); chest.add(head); // مفصل الرگبة عند 0.93
  const on = (name, m, pivot) => { const h = new T.Group(), k = shadow(new T.Mesh(geo(name), m)); h.position.set(pivot[0], pivot[1] - .93, pivot[2]); k.position.set(-pivot[0], -pivot[1], -pivot[2]); h.add(k); head.add(h); return h; };
  on('m.head', mat, [0, .93, 0]); on('m.hair', hairMat, [0, .93, 0]);
  // الشعر الطويل: فوگه يتبع الراس، وجوه يتبع الصدر حتى ما يطب بالجسم من تركض أو تلتفت. وبالأخير الشيدر يدفع أي شعرة تلمس الجسم أو الإيد لبرا
  const restC = new T.Group(); restC.position.copy(head.position); restC.scale.copy(head.scale); chest.add(restC);
  const strand = (name, p) => { const G = geo(name); if (!G.attributes.skinWeight) { const y = G.attributes.position, w = new Float32Array(y.count * 4), ix = new Uint8Array(y.count * 4); for (let i = 0; i < y.count; i++) { let t = Math.min(1, Math.max(0, (1.24 - y.getY(i)) / .50)); t = t * t * (3 - 2 * t); w[i * 4] = 1 - t; w[i * 4 + 1] = t; ix[i * 4 + 1] = 1; } G.setAttribute('skinWeight', new T.BufferAttribute(w, 4)); G.setAttribute('skinIndex', new T.BufferAttribute(ix, 4)); }
    const top = new T.Bone(), low = new T.Bone(), inv = v => new T.Matrix4().makeTranslation(-v[0], -v[1], -v[2]); head.add(top); low.position.set(p[0], p[1] - .93, p[2]); restC.add(low); const k = shadow(new T.SkinnedMesh(G, hairMat)); k.frustumCulled = false; g.add(k); k.bind(new T.Skeleton([top, low], [inv([0, .93, 0]), inv(p)]), new T.Matrix4()); return low; };
  const back = strand('m.back', [0, 1.02, -.12]), lockL = strand('m.lockL', [-.30, 1.0, .12]), lockR = strand('m.lockR', [.30, 1.0, .12]);
  // كبسولات الجسم: [العظم، من، إلى، نصف القطر بالبداية والنهاية] بإحداثيات الوضع الأصلي
  const CAPS = [[0, [0, .50, .01], [0, .70, .0], .165, .148], [1, [-.11, .745, -.01], [.11, .745, -.01], .098, .098], [1, [-.075, .815, -.135], [.075, .815, -.135], .092, .092], [1, [0, .80, -.01], [0, .97, -.01], .10, .058],
    [2, [-.165, .765, -.005], [-.285, .615, .005], .083, .080], [3, [-.285, .615, .005], [-.385, .470, .055], .080, .066], [4, [.165, .765, -.005], [.285, .615, .005], .083, .080], [5, [.285, .615, .005], [.385, .470, .055], .080, .066]];
  const capA = { value: CAPS.map(c => new T.Vector4(0, 0, 0, c[3])) }, capB = { value: CAPS.map(c => new T.Vector4(0, 0, 0, c[4])) }, prev = hairMat.onBeforeCompile, key = hairMat.customProgramCacheKey(), mA = new T.Matrix4(), vA = new T.Vector3();
  hairMat.onBeforeCompile = (s, r) => { prev(s, r); Object.assign(s.uniforms, { capA, capB }); s.vertexShader = `uniform vec4 capA[${CAPS.length}]; uniform vec4 capB[${CAPS.length}];\n` + s.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>
    #ifdef USE_SKINNING
    for(int n=0;n<2;n++) for(int i=0;i<${CAPS.length};i++){ vec3 a=capA[i].xyz, ba=capB[i].xyz-a; float h=clamp(dot(transformed-a,ba)/dot(ba,ba),0.,1.); vec3 q=transformed-a-ba*h; float r=mix(capA[i].w,capB[i].w,h)+.010, d=length(q); if(d<r) transformed+=q/max(d,1e-4)*(r-d); }
    #endif`); }; hairMat.customProgramCacheKey = () => key + '|caps';
  const fitCaps = () => { g.updateWorldMatrix(true, true); const gi = new T.Matrix4().copy(g.matrixWorld).invert(); CAPS.forEach(([b, a, z], i) => { mA.multiplyMatrices(gi, bones[b].matrixWorld).multiply(skin.skeleton.boneInverses[b]); vA.set(...a).applyMatrix4(mA); capA.value[i].set(vA.x, vA.y, vA.z, capA.value[i].w); vA.set(...z).applyMatrix4(mA); capB.value[i].set(vA.x, vA.y, vA.z, capB.value[i].w); }); };
  const faces = {}, face = m => faces[m] ||= paintFace(m); faceMat.map = face('open'); const fm = on('m.face', faceMat, [0, .93, 0]); fm.children[0].castShadow = false; fm.children[0].renderOrder = 2; face('blink');
  let hat = null; const setHat = n => { hat?.removeFromParent(); hat = n ? on('h.' + n, mat, [0, .93, 0]) : null; };
  let walk = 0, run = 0, blink = 2, mood = 'open', moodT = 0, act = null, actT = 0, ph = 0, lean = 0;
  const acts = { hop: .9, cheer: 1.5, pull: .5, shake: .45, reap: .45, wave: 1.6, pick: .7 };
  return {
    group: g, head, hips, bones, faceMat, handR: fR,
    setOutfit(n) { skin.geometry = geo('m.' + n); }, setHat,
    mood(m, s = 1.6) { mood = m; moodT = s; }, act(a) { act = a; actT = 0; if (a === 'hop' || a === 'cheer' || a === 'wave') this.mood('happy', 1.5); }, get acting() { return !!act; },
    look: { x: 0, y: 0 }, pose: null, // pose: {L, R, k, lean, tilt, nod, tip, pop} لمشهد النهاية
    update(t, dt, speed = 0, swim = false) {
      const e = Math.min(1, dt * 9); walk = lerp(walk, speed > .15 ? 1 : 0, e); run = lerp(run, speed > 4.4 ? 1 : 0, e * .6); ph += dt * (6.4 + run * 4.2 + Math.min(speed, 6) * .5) * (walk > .02 ? 1 : 0); const s = Math.sin(ph), c = Math.cos(ph), idle = 1 - walk, br = Math.sin(t * 1.9);
      const amp = .55 + run * .35; tL.rotation.x = -s * amp * walk; tR.rotation.x = s * amp * walk; sL.rotation.x = Math.max(0, c) * (.7 + run * .7) * walk; sR.rotation.x = Math.max(0, -c) * (.7 + run * .7) * walk;
      const ax = .5 + run * .45; aL.rotation.set(s * ax * walk + idle * br * .02, 0, .30 - walk * .12 - run * .22 + idle * br * .025); aR.rotation.set(-s * ax * walk + idle * br * .02, 0, -.30 + walk * .12 + run * .22 - idle * br * .025); fL.rotation.set(-(.28 + run * .9) * walk - .1, 0, 0); fR.rotation.set(-(.28 + run * .9) * walk - .1, 0, 0);
      hips.position.y = .45 + Math.abs(c) * (.028 + run * .03) * walk + br * .004 * idle; hips.rotation.set(walk * (.05 + run * .12), s * .07 * walk + Math.sin(t * .7) * .03 * idle, s * .035 * walk + Math.sin(t * .7) * .025 * idle); chest.rotation.set(br * .012, -s * .1 * walk, -s * .03 * walk);
      let hx = -walk * (.04 + run * .1) + br * .012 + this.look.y, hy = this.look.x + Math.sin(t * .53) * .12 * idle, hz = Math.sin(t * .9) * .03 + s * .02 * walk, off = 0, roll = 0;
      if (act) { actT += dt; const k = Math.min(1, actT / acts[act]), b = Math.sin(k * Math.PI), q = Math.sin(k * 26);
        if (act === 'hop') { off = b * .34; for (const a of [aL, aR]) a.rotation.z += (a === aL ? -1 : 1) * b * 1.65; tL.rotation.x -= b * .5; tR.rotation.x += b * .3; sL.rotation.x += b * .9; }
        else if (act === 'cheer') { off = Math.abs(Math.sin(k * Math.PI * 3)) * .15 * (1 - k * .3); aL.rotation.z -= 1.8 * Math.min(1, b * 2); aR.rotation.z += 1.8 * Math.min(1, b * 2); fL.rotation.x = fR.rotation.x = -.3; roll = Math.sin(k * 12) * .09; }
        else if (act === 'wave') { aR.rotation.z += 1.85 * Math.min(1, b * 3); fR.rotation.z = Math.sin(t * 13) * .5 * Math.min(1, b * 3); hz += .1 * b; }
        else if (act === 'pull') { hips.rotation.x += .85 * (1 - k) + .1; chest.rotation.x += .35 * (1 - k); aL.rotation.x = aR.rotation.x = -1.15 - (1 - k) * .3; aL.rotation.z = -.22; aR.rotation.z = .22; tL.rotation.x = -.45 * (1 - k); tR.rotation.x = -.45 * (1 - k); sL.rotation.x = sR.rotation.x = .8 * (1 - k); hx -= .4 * (1 - k); }
        else if (act === 'shake') { aL.rotation.x = aR.rotation.x = -1.5; aL.rotation.z = -.2; aR.rotation.z = .2; hips.rotation.z += q * .12; aL.rotation.y = aR.rotation.y = q * .3; }
        else if (act === 'reap') { aR.rotation.x = -1.3 + b * .4; aR.rotation.y = lerp(-.9, .9, k); aR.rotation.z = -.1; hips.rotation.y += lerp(.3, -.35, k); hips.rotation.x += .3; }
        else if (act === 'pick') { hips.rotation.x += b * .9; chest.rotation.x += b * .3; aR.rotation.x = -1.2 * b; tL.rotation.x -= b * .5; tR.rotation.x -= b * .5; sL.rotation.x += b; sR.rotation.x += b; hips.position.y -= b * .06; }
        if (k >= 1) { act = null; } }
      if (swim) { tL.rotation.x = -.7 + s * .2; tR.rotation.x = -.7 - s * .2; sL.rotation.x = sR.rotation.x = .5; aL.rotation.z -= .55; aR.rotation.z += .55; }
      g.children[0].position.y += off; hips.rotation.z += roll; head.rotation.set(hx, hy, hz);
      if (this.pose) { const o = this.pose; chest.rotation.x += o.lean; head.rotation.x += o.nod; head.rotation.z += o.tilt; hips.position.y += o.tip; tR.rotation.x += o.pop * .25; sR.rotation.x += o.pop * 1.45; reach(aL, fL, HL, o.L, o.k, o.pole); reach(aR, fR, HR, o.R, o.k, o.pole); }
      lean = lerp(lean, walk * (.07 + run * .20) + off * .7, Math.min(1, dt * 6)); const bob = Math.abs(c) * walk * (.03 + run * .05); // الشعر يطير لوره بعكس الركض
      back.rotation.set(lean + bob + Math.sin(t * 2.3) * .02 * idle, 0, Math.sin(t * 1.5) * .02 - s * .05 * walk); lockL.rotation.set(-bob * .8 + Math.sin(t * 2.1) * .015 - .01, 0, -lean * .22 + Math.sin(t * 1.7) * .012); lockR.rotation.set(-bob * .8 + Math.sin(t * 2.2 + 1) * .015 - .01, 0, lean * .22 + Math.sin(t * 1.8) * .012); if (this.pose?.tuck) lockL.rotation.x += this.pose.tuck * .45; fitCaps();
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
// وجه دودي: عيون جوزية دافية، حمرة، وابتسامة فوگ اللحية. الشعر والحواجب واللحية منحوتين (tools/sculpt/doody.py)
function paintDoody(mood) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), DARK = '#2A1A18'; g.lineCap = g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    let k = g.createRadialGradient(X(s * .172), Y(1.095), 0, X(s * .172), Y(1.095), 92); k.addColorStop(0, 'rgba(244,112,112,.5)'); k.addColorStop(1, 'rgba(244,112,112,0)'); g.fillStyle = k; g.fillRect(0, 0, S, S);
    g.save(); g.translate(X(s * .112), Y(1.182)); g.scale(s * 1.36, 1.32);
    if (mood !== 'open') { g.strokeStyle = DARK; g.lineWidth = 20; g.beginPath(); g.moveTo(-68, mood === 'happy' ? 26 : 4); g.quadraticCurveTo(0, mood === 'happy' ? -66 : 44, 68, mood === 'happy' ? 26 : 4); g.stroke(); g.restore(); continue; }
    const eye = new Path2D('M-74 6C-74-58-40-94 2-94 46-94 76-56 76 4 76 58 44 88 2 88-42 88-74 58-74 6Z'); g.save(); g.fillStyle = '#FFFDFB'; g.fill(eye); g.clip(eye);
    k = g.createRadialGradient(0, 34, 6, 0, 0, 90); k.addColorStop(0, '#B57A4B'); k.addColorStop(.45, '#6E4327'); k.addColorStop(.85, '#341D12'); k.addColorStop(1, '#1D0F0A'); g.fillStyle = k; g.beginPath(); g.ellipse(-3, 0, 66, 84, 0, 0, 7); g.fill(); g.fillStyle = '#150907'; g.beginPath(); g.ellipse(-3, -4, 33, 43, 0, 0, 7); g.fill();
    k = g.createLinearGradient(0, -94, 0, -20); k.addColorStop(0, 'rgba(50,24,24,.6)'); k.addColorStop(1, 'rgba(50,24,24,0)'); g.fillStyle = k; g.fillRect(-90, -96, 180, 80);
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-3 - s * 23, -36, 21, 26, s * .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(-3 + s * 25, 34, 11, 14, 0, 0, 7); g.fill(); g.restore();
    g.strokeStyle = DARK; g.lineWidth = 15; g.beginPath(); g.moveTo(-76, -8); g.bezierCurveTo(-68, -70, -34, -99, 4, -99); g.bezierCurveTo(44, -99, 74, -68, 82, -12); g.stroke(); g.restore();
  }
  // ابتسامة: أسنان ولسان، بنفس رسمة مريم. وللبوسة شفايف صغيرة
  if (mood === 'kiss') { g.save(); g.translate(X(0), Y(1.046)); g.scale(1.2, 1.2); g.fillStyle = '#E08A86'; g.fill(new Path2D('M-30-4C-20-20-8-18 0-11 8-18 20-20 30-4 22 18 10 24 0 24S-22 18-30-4Z')); g.strokeStyle = '#A9504F'; g.lineWidth = 5; g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(0, 8, 24, 0); g.stroke(); g.restore(); }
  else { g.save(); g.translate(X(0), Y(1.052)); g.scale(1.5, 1.24); const m = new Path2D('M-70-16C-34-6 34-6 70-16 66 30 36 52 0 52S-66 30-70-16Z'); g.fillStyle = '#8E2A3A'; g.fill(m); g.save(); g.clip(m); g.fillStyle = '#FF8D98'; g.beginPath(); g.ellipse(0, 56, 40, 26, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-60, -30, 120, 32, 12); g.fill(); g.restore(); g.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const DJ = [[-1, 0, .45, 0], [0, 0, .62, 0], [1, -.17, .76, 0], [2, -.3, .57, .03], [1, .17, .76, 0], [4, .3, .57, .03], [0, -.1, .36, 0], [6, -.103, .25, .005], [0, .1, .36, 0], [8, .103, .25, .005]];
export function makeDoody(mat) {
  const g = new T.Group(), { bones } = rig('d.body', mat, DJ, g), [hips, chest, aL, fL, aR, fR, tL, sL, tR, sR] = bones, HL = new T.Vector3(-.078, -.16, .07), HR = new T.Vector3(.078, -.16, .07);
  const faces = {}, face = n => faces[n] ||= paintDoody(n), fm = new T.MeshBasicMaterial({ map: face('open'), transparent: true, depthWrite: false }), head = new T.Group(), P = .93, on = (n, mt) => { const o = new T.Mesh(geo(n), mt); o.position.y = -P; head.add(o); return o; };
  head.position.y = P - .62; chest.add(head); on('d.head', mat).castShadow = true; on('d.face', fm).renderOrder = 2; face('blink'); let blink = 2, walk = 0, ph = 0;
  const helmet = new T.Group(); helmet.position.y = 1.22 - .62; chest.add(helmet);
  // speed: سرعة المشي، mood: open|happy|blink|kiss، pose: مثل مريم
  g.userData.update = (t, dt = .016, { speed = 0, mood = 'open', pose } = {}) => {
    walk = lerp(walk, speed > .15 ? 1 : 0, Math.min(1, dt * 8)); ph += dt * (6 + speed * .8) * (walk > .02 ? 1 : 0); const s = Math.sin(ph), c = Math.cos(ph), idle = 1 - walk, br = Math.sin(t * 1.8);
    if (t > blink + .13) blink = t + 2 + Math.random() * 3; fm.map = face(mood !== 'open' ? mood : t > blink ? 'blink' : 'open');
    tL.rotation.x = -s * .55 * walk; tR.rotation.x = s * .55 * walk; sL.rotation.x = Math.max(0, c) * .75 * walk; sR.rotation.x = Math.max(0, -c) * .75 * walk; hips.position.y = .45 + Math.abs(c) * .03 * walk + br * .004 * idle; hips.rotation.set(.05 * walk, s * .06 * walk, s * .04 * walk + Math.sin(t * .8) * .02 * idle); chest.rotation.set(br * .012, -s * .08 * walk, 0);
    aL.rotation.set(s * .55 * walk, 0, .22 + br * .03 * idle); aR.rotation.set(-s * .55 * walk, 0, -.22 - br * .03 * idle); fL.rotation.set(-.35 * walk - .1, 0, 0); fR.rotation.set(-.35 * walk - .1, 0, 0);
    head.rotation.set(Math.sin(t * 1.3) * .025, Math.sin(t * .6) * .07 * (pose ? 0 : 1), Math.sin(t * .9) * .04);
    if (pose) { chest.rotation.x += pose.lean; head.rotation.x += pose.nod; head.rotation.z += pose.tilt; hips.position.y += pose.tip; reach(aL, fL, HL, pose.L, pose.k, pose.pole); reach(aR, fR, HR, pose.R, pose.k, pose.pole); }
  };
  g.userData.helmet = k => { helmet.visible = k > .01; helmet.scale.setScalar(Math.max(.01, k)); };
  const glass = new T.Mesh(new T.SphereGeometry(.46, 30, 22), new T.MeshBasicMaterial({ color: '#DDF2FF', transparent: true, opacity: .13, depthWrite: false })); glass.renderOrder = 3; helmet.add(glass);
  const ring = new T.Mesh(new T.TorusGeometry(.462, .02, 10, 44), new T.MeshBasicMaterial({ color: '#fff' })); helmet.add(ring); return g;
}

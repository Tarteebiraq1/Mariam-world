// المطبخ: كل وصفة خطوات باللمس (سحب، تقطيع، صب، تحريك، توقيت، خض، فرش، تزيين، وإطعام بوبو). ماكو خسارة.
import { icon, hand, bobo, heart, INK } from './art.js';
import { sfx, loop } from './audio.js';

const NS = 'http://www.w3.org/2000/svg', W = 390;
const g = (html = '', cls = '') => { const e = document.createElementNS(NS, 'g'); if (cls) e.setAttribute('class', cls); e.innerHTML = html; return e; };
const put = (e, x, y, r = 0, s = 1) => { e.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${s})`); return e; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const O = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const ease = t => 1 - (1 - t) ** 3;
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- أواني ----------
const grains = (n, r, c, seed = 3) => { let s = seed; const q = () => (s = s * 16807 % 2147483647) / 2147483647; return Array.from({ length: n }, () => { const a = q() * 6.28, d = Math.sqrt(q()) * r; return `<ellipse cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" rx="5.6" ry="2.6" transform="rotate(${(q() * 180) | 0} ${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)})" fill="${Array.isArray(c) ? c[(q() * c.length) | 0] : c}"/>`; }).join(''); };
const swirl = (r, n, c, w = 5) => Array.from({ length: n }, (_, i) => { const k = r * (i + 1) / n, a = i * 97; return `<circle r="${k.toFixed(1)}" fill="none" stroke="${i % 2 ? c[0] : c[1]}" stroke-width="${w}" stroke-dasharray="${(k * 2.1).toFixed(1)} ${(k * .35).toFixed(1)}" transform="rotate(${a})"/>`; }).join('');
const plate = `<circle r="124" fill="#fff" ${O}/><circle r="112" fill="none" stroke="#F9A9BD" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/><circle r="98" fill="#FFF6F3" stroke="#F3D3D6" stroke-width="2.5"/>`;
const stove = on => `<rect x="-142" y="-140" width="284" height="300" rx="34" fill="#FFF8F4" ${O}/><circle r="124" fill="${on ? '#FFB59E' : '#F2DDDD'}" stroke="${on ? '#FF8F73' : '#E3C5C8'}" stroke-width="7"/><circle cy="142" r="9" fill="${on ? '#E8476F' : '#fff'}" ${O}/>`;
const potBody = `<path d="M-134-22H-108V22H-134C-148 22-148-22-134-22ZM134-22H108V22H134C148 22 148-22 134-22Z" fill="#D93E64" ${O}/><circle r="112" fill="#F0708F" ${O}/><circle r="99" fill="#8E4A5C" ${O}/>`;
const panBody = `<path d="M92 70L186 142C196 150 184 170 172 164L70 96Z" fill="#C98F7E" ${O}/><circle r="114" fill="#F0708F" ${O}/><circle r="101" fill="#7C4152" ${O}/>`;
const bowlBody = `<circle r="116" fill="#fff" ${O}/><circle r="104" fill="#FFE4EA" stroke="#F3BFCB" stroke-width="3"/>`;
const GL = 'M-52-104H52L42 92C41 104-41 104-42 92Z'; // كلاص
const JUG = 'M-62-96H62L56 84C55 100-55 100-56 84Z';
const glassBack = `<path d="${GL}" fill="#F4FBFE" fill-opacity=".85" ${O}/>`;
const glassFront = `<path d="M-40-84L-33 74" stroke="#fff" stroke-width="7" opacity=".75" stroke-linecap="round" fill="none"/><path d="${GL}" fill="none" ${O}/>`;
const jugBack = `<path d="M60-66C110-74 112 46 55 46" fill="none" stroke="${INK}" stroke-width="19"/><path d="M60-66C110-74 112 46 55 46" fill="none" stroke="#F9A9BD" stroke-width="13"/><path d="${JUG}" fill="#F6FBFE" fill-opacity=".9" ${O}/>`;
const jugFront = `<path d="M-49-78L-45 66" stroke="#fff" stroke-width="8" opacity=".8" stroke-linecap="round"/><path d="${JUG}" fill="none" ${O}/><g transform="translate(0 40) scale(.9)" opacity=".85">${heart('#F9A9BD')}</g>`;
const liquid = (shape, level, c, top, h = 200) => `<clipPath id="clip-${shape === GL ? 'gl' : 'jg'}"><path d="${shape}"/></clipPath><g clip-path="url(#clip-${shape === GL ? 'gl' : 'jg'})"><rect x="-80" y="${100 - level * h}" width="160" height="260" fill="${c}"/><ellipse cy="${100 - level * h}" rx="${shape === GL ? 51 : 61}" ry="7" fill="${top}"/></g>`;
const teapot = `<path d="M-84 8C-126-4-124-62-146-66L-126-78C-98-66-104-24-76-24Z" fill="#F0708F" ${O}/><path d="M80-34C128-46 130 44 74 44" fill="none" stroke="${INK}" stroke-width="19"/><path d="M80-34C128-46 130 44 74 44" fill="none" stroke="#F0708F" stroke-width="13"/><path d="M-60-56H60C102-26 92 76 46 84H-46C-92 76-102-26-60-56Z" fill="#F791AD" ${O}/><path d="M-70-8C-70-26-60-36-50-42" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><g transform="translate(0 24) scale(1.6)">${heart('#fff')}</g>`;
const lidTea = `<path d="M-56 0C-50-34 50-34 56 0Z" fill="#F0708F" ${O}/><circle cy="-34" r="10" fill="#fff" ${O}/>`;
const cakeStand = `<path d="M-16 96H16L26 150H-26Z" fill="#fff" ${O}/><path d="M-60 150H60V162H-60Z" fill="#fff" ${O}/><path d="M-132 84H132C130 104-130 104-132 84Z" fill="#F9A9BD" ${O}/>`;
const CAKE = 'M-100-22C-100-34-60-44 0-44S100-34 100-22V74C100 90-100 90-100 74Z';
const sponge = `<path d="${CAKE}" fill="#F7B9B2" ${O}/><path d="M-100 14C-60 28 60 28 100 14V32C60 46-60 46-100 32Z" fill="#fff" stroke="none"/><path d="M-100 14C-60 28 60 28 100 14M-100 32C-60 46 60 46 100 32" fill="none" ${O}/><path d="M-100-22C-100-10-60 0 0 0S100-10 100-22" fill="none" ${O}/><g fill="#EE8E96">${[[-70, 2], [-40, 60], [10, 66], [52, 58], [76, 0], [-80, 56], [30, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`;
const creamShape = 'M-102-24C-102-38-60-47 0-47S102-38 102-24V8C100 34 84 34 80 14 76 2 66 4 64 18 60 52 38 50 36 24 34 10 22 10 20 24 16 44-4 44-6 26-8 12-20 12-22 26-26 62-48 60-50 30-52 12-62 10-66 20-72 42-100 38-102 8Z';
const cream = `<path d="${creamShape}" fill="#FFF3F6" ${O}/><path d="M-86-22C-80-32-40-38 0-38S80-32 86-22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M-102-24C-100-12-60-2 0-2S100-12 102-24" fill="none" stroke="#F6C7D2" stroke-width="3"/>`;
const pastaNest = k => `<circle r="${84 * k}" fill="#F5C15B" ${k > .1 ? O : ''}/>${k > .1 ? swirl(80 * k, 9, ['#FFE08A', '#E9AC44'], 6) : ''}`;
const sauce = k => k <= .02 ? '' : `<g transform="scale(${k})"><path d="M-46-20C-54-48-14-60 6-50 34-60 58-32 48-10 62 14 36 48 10 40-14 56-52 38-46 14-60 6-58-10-46-20Z" fill="#E2483C" ${O}/><path d="M-28-24C-18-36 0-38 12-34" fill="none" stroke="#FF8B76" stroke-width="6" stroke-linecap="round"/><g fill="#FF7B62"><circle cx="16" cy="6" r="6"/><circle cx="-16" cy="16" r="5"/><circle cx="26" cy="-18" r="4"/></g></g>`;

// الصحن النهائي، نستعمله بالتقديم والرسائل والكتاب
export function dishArt(id, deco = []) {
  const D = (Array.isArray(deco) ? deco : []).map(d => `<g transform="translate(${+d.x || 0} ${+d.y || 0}) rotate(${+d.r || 0}) scale(${+d.s || .6})">${icon(d.id)}</g>`).join('');
  return ({
    rice: () => plate + `<path d="M-84 6C-92-34-52-82-4-80 48-84 90-42 84 2 92 48 44 84 0 80-50 86-90 46-84 6Z" fill="#E4623C" ${O}/><g>${grains(130, 74, ['#F58A58', '#FFB07C', '#D94F2E', '#FFC79C'])}</g>` + D,
    laban: () => glassBack + liquid(GL, .82, '#FFFDFB', '#fff') + `<g fill="#fff" ${O}><circle cx="-34" cy="-68" r="13"/><circle cx="-10" cy="-74" r="15"/><circle cx="16" cy="-71" r="14"/><circle cx="38" cy="-66" r="11"/></g><rect x="-46" y="-66" width="92" height="16" fill="#fff"/>` + glassFront + D,
    tea: () => glassBack + liquid(GL, .84, '#E2913B', '#F3B764') + `<g opacity=".85"><g transform="translate(-16 -36) scale(.62)">${icon('ice')}</g><g transform="translate(18 -8) scale(.62) rotate(20)">${icon('ice')}</g><g transform="translate(-10 34) scale(.8)">${icon('lemonSlice')}</g></g>` + glassFront + D,
    cake: () => cakeStand + sponge + cream + D,
    spaghetti: () => plate + pastaNest(1) + sauce(1) + D,
  })[id]();
}
export const dishBox = { rice: '-130 -130 260 260', laban: '-110 -170 220 300', tea: '-110 -170 220 300', cake: '-140 -140 280 310', spaghetti: '-130 -130 260 260' };
export const dishSvg = (id, deco, cls = '') => `<svg class="${cls}" viewBox="${dishBox[id]}" aria-hidden="true">${dishArt(id, deco)}</svg>`;

// ---------- المرحلة ----------
class Stage {
  constructor(root, outfit) {
    this.outfit = outfit; this.root = root; this.dead = false;
    const b = root.querySelector('.k-stage').getBoundingClientRect(); this.H = Math.round(W * b.height / b.width); this.cy = Math.round((this.H - 200) * .55); this.cx = W / 2;
    this.svg = document.createElementNS(NS, 'svg'); this.svg.setAttribute('viewBox', `0 0 ${W} ${this.H}`); this.svg.setAttribute('class', 'k-svg'); root.querySelector('.k-stage').replaceChildren(this.svg);
    for (const k of ['bg', 'vessel', 'tray', 'items', 'fx', 'handL']) this.svg.append(this[k] = g());
    this.handL.setAttribute('pointer-events', 'none'); this.fx.setAttribute('pointer-events', 'none');
    this.svg.addEventListener('pointerdown', () => this.hint(null), true);
  }
  xy(e) { const m = this.svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; }
  tip(t) { const e = this.root.querySelector('.k-tip p'); e.textContent = t; e.parentElement.classList.remove('pop'); void e.offsetWidth; e.parentElement.classList.add('pop'); }
  background(kind) {
    const H = this.H, ty = H - 178;
    const trayB = `<rect x="16" y="${ty}" width="358" height="150" rx="30" fill="#FFFBF8" ${O}/><rect x="26" y="${ty + 10}" width="338" height="130" rx="22" fill="#FFEFF2"/>`;
    this.bg.innerHTML = kind === 'counter' ? `<defs><pattern id="ging" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#FFF3F5"/><rect width="18" height="36" fill="#F9B6C6" opacity=".5"/><rect width="36" height="18" fill="#F9B6C6" opacity=".5"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="#FCE6E6"/><g fill="none" stroke="#fff" stroke-width="5" opacity=".8"><path d="M-10 ${H * .1}C80 ${H * .16} 120 ${H * .06} 220 ${H * .13}S330 ${H * .2} 400 ${H * .1}M-10 ${H * .42}C40 ${H * .36} 30 ${H * .5} 90 ${H * .56}M400 ${H * .38}C350 ${H * .46} 370 ${H * .52} 320 ${H * .6}"/></g><g fill="none" stroke="#F4CDD2" stroke-width="2.5"><path d="M-10 ${H * .14}C90 ${H * .2} 150 ${H * .1} 230 ${H * .17}M400 ${H * .43}C360 ${H * .5} 380 ${H * .54} 340 ${H * .63}"/></g>
      <rect y="${H - 222}" width="${W}" height="240" fill="url(#ging)"/><path d="M0 ${H - 222}${Array.from({ length: 13 }, () => 'q15 -16 30 0').join('')}V${H - 214}H0Z" fill="#fff" ${O}/>` + trayB
      : `<rect width="${W}" height="${H}" fill="#FBDCE3"/><g fill="#F9CBD6">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i % 5) * 88 + (i / 5 | 0) % 2 * 44}" cy="${(i / 5 | 0) * 62 + 20}" r="5"/>`).join('')}</g>
      <g transform="translate(${W / 2} ${this.cy - 60})"><rect x="-150" y="-128" width="300" height="236" rx="120" fill="#fff" ${O}/><clipPath id="win"><rect x="-136" y="-114" width="272" height="208" rx="106"/></clipPath><g clip-path="url(#win)"><rect x="-140" y="-120" width="280" height="240" fill="#BDE6F3"/><rect x="-140" y="-10" width="280" height="140" fill="#FFE1E0"/><rect x="-140" y="18" width="280" height="110" fill="#8FD3E2"/><path d="M-140 72C-60 40 40 66 140 44V130H-140Z" fill="#FFE9CF"/><g fill="#fff"><ellipse cx="-70" cy="-60" rx="34" ry="12"/><ellipse cx="-50" cy="-70" rx="20" ry="12"/><ellipse cx="76" cy="-34" rx="28" ry="9"/></g></g></g>
      <rect x="-10" y="${this.cy + 108}" width="${W + 20}" height="${H}" fill="#F6CDBB" ${O}/><rect x="-10" y="${this.cy + 108}" width="${W + 20}" height="16" fill="#FFE7DB" ${O}/><g stroke="#EDB9A4" stroke-width="3" fill="none" stroke-linecap="round"><path d="M30 ${this.cy + 160}H120M210 ${this.cy + 146}H330M280 ${this.cy + 190}H360M-10 ${H - 30}H60"/></g>` + trayB;
    this.trayY = ty + 75;
  }
  set(html, x = this.cx, y = this.cy, s = 1) { const e = g(html); put(e, x, y, 0, s); this.vessel.append(e); e.animate?.([{ opacity: 0 }, { opacity: 1 }], 260); return e; }
  clear() { this.vessel.replaceChildren(); this.items.replaceChildren(); this.fx.replaceChildren(); this.tray.replaceChildren(); this.handAt(null); }
  handAt(x, y, pose = 'pinch', s = 1) { if (x == null) { this.handL.innerHTML = ''; this.pose = null; return; } if (this.pose !== pose) { this.handL.innerHTML = hand(pose, this.outfit); this.pose = pose; } put(this.handL, x, y, 0, s); }
  hint(kind, x = this.cx, y = this.cy) { this.hintE?.remove(); this.hintE = null; if (!kind) return; const e = this.hintE = g(`<g class="hint h-${kind}">${kind === 'up' ? `<path d="M0-46L34-8H14V34H-14V-8H-34Z" fill="#E8476F" ${O}/>` : kind !== 'drag' ? `<circle r="30" fill="#fff" opacity=".5"/><circle r="19" fill="#E8476F" ${O}/>` : `<circle r="17" fill="#fff" opacity=".75"/><g transform="translate(4 4) scale(.8)">${hand('pinch', this.outfit)}</g>`}</g>`); e.setAttribute('pointer-events', 'none'); put(e, x, y); this.svg.append(e); }
  spark(x, y, n = 7, c) { const cs = c ? [c] : ['#F0708F', '#FFD35C', '#fff', '#F9A9BD']; for (let i = 0; i < n; i++) { const e = g(i % 3 ? heart(cs[i % cs.length], .5) : `<circle r="5" fill="${cs[i % cs.length]}"/>`); this.fx.append(e); const a = rand(0, 6.28), d = rand(36, 90); this.anim(620, t => { put(e, x + Math.cos(a) * d * ease(t), y + Math.sin(a) * d * ease(t) - 20 * t, t * 90, 1.2 - t); e.style.opacity = 1 - t * t; }).then(() => e.remove()); } }
  anim(ms, f) { return new Promise(r => { const t0 = performance.now(); const k = now => { if (this.dead) return; const t = Math.min(1, Math.max(0, (now - t0) / ms)); f(t); t < 1 ? requestAnimationFrame(k) : r(); }; requestAnimationFrame(k); }); }
  steam(x, y) { const e = g([-26, 0, 26].map((d, i) => `<path class="steam" style="animation-delay:${i * .5}s" d="M${d} 0c-14-18 14-26 0-46s12-24 2-40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`).join('')); put(e, x, y); this.fx.append(e); return e; }

  // سحب مكونات للوعاء
  drop(list, onDrop, { r = 125, x = this.cx, y = this.cy } = {}) {
    return new Promise(done => {
      const n = list.length, gap = Math.min(84, 330 / n), els = []; let left = n;
      list.forEach((id, i) => {
        const hx = W / 2 + (i - (n - 1) / 2) * gap, hy = this.trayY, s = n > 4 ? .72 : .85, e = g(`<rect x="-46" y="-52" width="92" height="104" fill="transparent"/>${icon(id)}`, 'grab'); put(e, hx, hy, 0, s); this.items.append(e); els.push(e);
        e.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: i * 60, fill: 'backwards' });
        let drag = null, used = false;
        const land = async (px, py) => { used = true; e.style.pointerEvents = 'none'; const tx = x + rand(-26, 26), ty = y + rand(-20, 16); await this.anim(300, t => put(e, px + (tx - px) * t, py + (ty - py) * t - Math.sin(t * Math.PI) * 46, t * 60, s * (1.1 - t * .45))); e.remove(); sfx.plop(); this.spark(tx, ty, 5); onDrop?.(id, i); if (!--left) { await wait(320); done(); } };
        e.addEventListener('pointerdown', ev => { if (used || drag) return; this.items.append(e); e.setPointerCapture(ev.pointerId); /* النقل قبل المسك، وإلا يضيع السحب */ const [px, py] = this.xy(ev); drag = { x: px, y: py, moved: 0 }; sfx.pick(); put(e, px, py, 0, s * 1.15); this.handAt(px + 6, py + 6); });
        e.addEventListener('pointermove', ev => { if (!drag || used) return; const [px, py] = this.xy(ev); drag.moved = Math.max(drag.moved, Math.hypot(px - drag.x, py - drag.y)); put(e, px, py, (px - drag.x) * .06, s * 1.15); drag.lx = px; drag.ly = py; this.handAt(px + 6, py + 6); });
        const end = () => { if (!drag || used) return; const px = drag.lx ?? drag.x, py = drag.ly ?? drag.y, d = drag; drag = null; this.handAt(null); if (d.moved < 10 || Math.hypot(px - x, py - y) < r) land(px, py); else this.anim(260, t => put(e, px + (hx - px) * ease(t), py + (hy - py) * ease(t), 0, s)); };
        e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
      });
      setTimeout(() => !this.dead && left === n && this.hint('drag', W / 2 + (0 - (n - 1) / 2) * gap, this.trayY), 900);
    });
  }
  // تقطيع: كل لمسة قصّة
  chop(id, cuts, bitsHtml) {
    return new Promise(done => {
      const board = this.set(`<rect x="-150" y="-104" width="300" height="208" rx="34" fill="#E9B48F" ${O}/><rect x="-138" y="-92" width="276" height="184" rx="25" fill="#F6CDA9"/><path d="M-110-54H-20M20-66H110M-90 60H10M50 50H116" stroke="#E5AE86" stroke-width="4" stroke-linecap="round"/><circle cx="126" cy="0" r="9" fill="#C98962" ${O}/>`);
      const S = 2.5, n = cuts + 1, w = 100 / n, art = icon(id); const strips = Array.from({ length: n }, (_, i) => { const e = g(`<clipPath id="st${i}"><rect x="${-50 + i * w - (i ? 0 : 20)}" y="-60" width="${w + (i === n - 1 || !i ? 20 : 0)}" height="120"/></clipPath><g clip-path="url(#st${i})">${art}</g>`); put(e, 0, 0, 0, S); board.append(e); return e; });
      const knife = g(icon('knife')); this.fx.append(knife); const kx = i => this.cx + (-50 + (i + 1) * w) * S * .72, ky = this.cy; let c = 0, busy = false; const rest = () => { put(knife, kx(Math.min(c, cuts - 1)) - 4, ky - 30, 0, 1.35); this.handAt(kx(Math.min(c, cuts - 1)) + 4, ky + 10); }; rest();
      const zone = g(`<rect x="0" y="${this.cy - 170}" width="${W}" height="${this.H - this.cy + 170}" fill="transparent"/>`, 'grab'); this.items.append(zone); this.hint('tap', this.cx + 92, this.cy + 56);
      const cut = async () => { if (busy || c >= cuts) return; busy = true; const x = kx(c); await this.anim(90, t => { put(knife, x - 4, ky - 30 + t * 74, 0, 1.35); this.handAt(x + 4, ky + 10 + t * 74); }); sfx.chop(); c++; strips.forEach((e, i) => { const from = +(e.dataset.x || 0), to = (i - (n - 1) / 2) * 5.2 * Math.min(1, Math.max(0, c - Math.abs(0))) * (c / cuts) * 2.4; e.dataset.x = to; this.anim(150, t => put(e, from + (to - from) * t, 0, 0, S)); }); this.spark(x, ky, 3, '#fff'); await this.anim(110, t => { put(knife, x - 4, ky + 44 - t * 74, 0, 1.35); this.handAt(x + 4, ky + 84 - t * 74); }); busy = false;
        if (c >= cuts) { zone.remove(); knife.remove(); this.handAt(null); strips.forEach(e => e.remove()); if (bitsHtml) { const b = g(bitsHtml); board.append(b); } this.spark(this.cx, this.cy, 9); sfx.good(); await wait(650); await this.anim(260, t => { board.style.opacity = 1 - t; }); board.remove(); done(); } else rest(); };
      zone.addEventListener('pointerdown', cut);
    });
  }
  // صب: ضغطة مطولة
  hold(onLevel, { x = this.cx, y = this.cy - 150, color = '#BFE8F6', art = 'jug', len = 110, time = 1900 } = {}) {
    return new Promise(done => {
      const src = g({ jug: `<path d="M34-32C66-38 66 32 30 34" fill="none" stroke="${INK}" stroke-width="15"/><path d="M34-32C66-38 66 32 30 34" fill="none" stroke="#fff" stroke-width="9"/><path d="M-44-44L-34-50H36L32 44C31 52-31 52-32 44L-36-28Z" fill="${color}" ${O}/><path d="M-22-30L-18 30" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`, teapot: `<g transform="scale(.62)">${teapot}<g transform="translate(0 -56)">${lidTea}</g></g>`, pan: `<g transform="scale(.5)"><path d="M100 0L210 20C222 24 218 46 206 44L96 30Z" fill="#C98F7E" ${O}/><path d="M-110-12H110C104 60-104 60-110-12Z" fill="#F0708F" ${O}/><ellipse cy="-12" rx="110" ry="18" fill="${color}" ${O}/></g>` }[art]);
      const px = x + (art === 'teapot' ? 78 : art === 'pan' ? 60 : 50), stream = g(); this.fx.append(stream, src); put(src, px, y, 0); let lv = 0, on = false, tilt = 0, stop; this.handAt(px + 42, y + 8);
      const zone = g(`<rect width="${W}" height="${this.H}" fill="transparent"/>`, 'grab'); this.items.append(zone); this.hint('hold', this.cx, this.trayY); let last = performance.now();
      zone.addEventListener('pointerdown', e => { zone.setPointerCapture(e.pointerId); on = true; stop?.(); stop = loop('pour'); }); const off = () => { on = false; stop?.(); stop = null; }; zone.addEventListener('pointerup', off); zone.addEventListener('pointercancel', off);
      const tick = now => { if (this.dead) return stop?.(); const dt = now - last; last = now; tilt += ((on ? 1 : 0) - tilt) * Math.min(1, dt * .012); put(src, px, y + tilt * 4, -tilt * (art === 'pan' ? 24 : 38)); this.handAt(px + 42 - tilt * 6, y + 8 - tilt * 22);
        if (on && tilt > .6) { lv = Math.min(1, lv + dt / time); onLevel(lv); }
        stream.innerHTML = tilt > .55 && on ? `<path d="M${x - 2} ${y + 14}C${x - 8} ${y + 24} ${x - 6 + Math.sin(now * .02) * 2} ${y + 40} ${x - 5} ${y + len}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M${x - 2} ${y + 14}C${x - 8} ${y + 24} ${x - 6 + Math.sin(now * .02) * 2} ${y + 40} ${x - 5} ${y + len}" fill="none" stroke="${color}" stroke-width="9.5" stroke-linecap="round"/>` : '';
        if (lv >= 1) { off(); stream.remove(); zone.remove(); sfx.good(); this.spark(this.cx, this.cy, 8); this.handAt(null); this.anim(320, t => { put(src, px + t * 200, y - t * 60, 0); src.style.opacity = 1 - t; }).then(() => { src.remove(); done(); }); return; } requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    });
  }
  // تحريك دائري
  stir(tool, turns, onP, { R = 50 } = {}) {
    return new Promise(done => {
      const t = g(icon(tool)); this.fx.append(t); const ring = g(); this.fx.append(ring); let acc = 0, pa = null, a = -.8; const zone = g(`<rect width="${W}" height="${this.H}" fill="transparent"/>`, 'grab'); this.items.append(zone);
      const draw = () => { const x = this.cx + Math.cos(a) * R, y = this.cy + Math.sin(a) * R; put(t, x + 30, y + 36, -34, 1.25); this.handAt(x + 76, y + 98, 'pinch', .95); const p = Math.min(1, acc / (turns * 6.283)), C = 2 * Math.PI * 138; ring.innerHTML = `<circle r="138" cx="${this.cx}" cy="${this.cy}" fill="none" stroke="#fff" stroke-width="11"/><circle r="138" cx="${this.cx}" cy="${this.cy}" fill="none" stroke="#E8476F" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C * p} ${C}" transform="rotate(-90 ${this.cx} ${this.cy})"/>`; return p; }; draw(); this.hint('circle');
      let sTick = 0; zone.addEventListener('pointerdown', e => { zone.setPointerCapture(e.pointerId); const [x, y] = this.xy(e); pa = Math.atan2(y - this.cy, x - this.cx); a = pa; draw(); });
      zone.addEventListener('pointermove', e => { if (pa === null) return; const [x, y] = this.xy(e), n = Math.atan2(y - this.cy, x - this.cx); let d = n - pa; d = Math.atan2(Math.sin(d), Math.cos(d)); pa = n; a = n; acc += Math.abs(d); sTick += Math.abs(d); if (sTick > 1.6) { sTick = 0; sfx.stir(); } const p = draw(); onP?.(p, acc); if (p >= 1) { zone.remove(); pa = null; t.remove(); ring.remove(); this.handAt(null); this.spark(this.cx, this.cy, 10); sfx.good(); setTimeout(done, 350); } });
      const off = () => { pa = null; }; zone.addEventListener('pointerup', off); zone.addEventListener('pointercancel', off);
    });
  }
  // توقيت: المسي من يوصل السهم للوردي
  timing({ R = 138, speed = 1.5 } = {}) {
    return new Promise(done => {
      const e = g(); this.fx.append(e); let a = 0, last = performance.now(), wide = .62, ok = false; const mid = 5.2; const arc = (r, f, t) => `M${this.cx + Math.sin(f) * r} ${this.cy - Math.cos(f) * r}A${r} ${r} 0 0 1 ${this.cx + Math.sin(t) * r} ${this.cy - Math.cos(t) * r}`;
      const zone = g(`<rect width="${W}" height="${this.H}" fill="transparent"/>`, 'grab'); this.items.append(zone); const stop = loop('sizzle');
      zone.addEventListener('pointerdown', () => { if (ok) return; const d = Math.abs(a - mid); if (d < wide) { ok = true; stop(); zone.remove(); sfx.ding(); this.spark(this.cx, this.cy, 14); this.tip('بالضبط! شاطرة.'); setTimeout(() => { e.remove(); done(); }, 750); } else { wide = Math.min(1.3, wide + .22); sfx.soft(); this.tip(a < mid ? 'بعد شوية... اصبري لحد الوردي.' : 'قريب! نلفها مرة ثانية.'); } });
      const tick = now => { if (this.dead) return stop(); if (ok) return; a += (now - last) / 1000 * speed; last = now; if (a > 6.283) a -= 6.283; const near = Math.abs(a - mid) < wide; e.innerHTML = `<circle r="${R}" cx="${this.cx}" cy="${this.cy}" fill="none" stroke="${INK}" stroke-width="22"/><circle r="${R}" cx="${this.cx}" cy="${this.cy}" fill="none" stroke="#fff" stroke-width="16"/><path d="${arc(R, mid - wide, Math.min(6.2, mid + wide))}" stroke="${near ? '#E8476F' : '#F9A9BD'}" stroke-width="16" fill="none"/><circle cx="${this.cx + Math.sin(a) * R}" cy="${this.cy - Math.cos(a) * R}" r="${near ? 17 : 13}" fill="${near ? '#E8476F' : '#fff'}" ${O}/>`; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    });
  }
  // خض فوگ وجوه
  shake(el, onP) {
    return new Promise(done => { let acc = 0, py = null, off = 0; const zone = g(`<rect width="${W}" height="${this.H}" fill="transparent"/>`, 'grab'); this.items.append(zone); this.hint('updown'); const bar = g(); this.fx.append(bar); let s = 0;
      const draw = () => { const p = Math.min(1, acc / 1500); bar.innerHTML = `<rect x="30" y="${this.cy - 100}" width="18" height="200" rx="9" fill="#fff" ${O}/><rect x="33" y="${this.cy + 97 - 194 * p}" width="12" height="${194 * p}" rx="6" fill="#E8476F"/>`; return p; }; draw(); this.handAt(this.cx + 60, this.cy + 10);
      zone.addEventListener('pointerdown', e => { zone.setPointerCapture(e.pointerId); py = this.xy(e)[1]; });
      zone.addEventListener('pointermove', e => { if (py === null) return; const y = this.xy(e)[1], d = y - py; py = y; acc += Math.abs(d); s += Math.abs(d); if (s > 90) { s = 0; sfx.shake(); } off = Math.max(-46, Math.min(46, off * .8 + d)); put(el, this.cx, this.cy + off, off * .1); this.handAt(this.cx + 60, this.cy + 10 + off); const p = draw(); onP?.(p); if (p >= 1) { zone.remove(); bar.remove(); this.handAt(null); put(el, this.cx, this.cy); this.spark(this.cx, this.cy, 12); sfx.good(); py = null; setTimeout(done, 350); } });
      const up = () => { py = null; put(el, this.cx, this.cy); this.handAt(this.cx + 60, this.cy + 10); }; zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up); });
  }
  // فرش الكريمة
  spread(el) {
    return new Promise(done => { const m = g(`<mask id="crm" maskUnits="userSpaceOnUse" x="-160" y="-120" width="320" height="260"><g fill="#fff"></g></mask><g mask="url(#crm)">${cream}</g>`); el.append(m); const dots = m.querySelector('mask g'), cells = new Set(), tool = g(icon('spatula')); this.fx.append(tool); put(tool, this.cx + 60, this.cy + 40, -30, 1.2); this.handAt(this.cx + 92, this.cy + 92);
      const zone = g(`<rect width="${W}" height="${this.H}" fill="transparent"/>`, 'grab'); this.items.append(zone); this.hint('side', this.cx, this.cy - 20); let on = false, s = 0; const all = []; for (let x = -90; x <= 90; x += 30) for (let y = -34; y <= 16; y += 25) all.push([x, y]);
      const rub = e => { if (!on) return; const [px, py] = this.xy(e), x = px - this.cx, y = py - this.cy; put(tool, px + 14, py + 22, -30, 1.2); this.handAt(px + 46, py + 74); dots.insertAdjacentHTML('beforeend', `<circle cx="${x}" cy="${y}" r="36"/>`); all.forEach((c, i) => { if (Math.hypot(c[0] - x, c[1] - y) < 34) cells.add(i); }); if (++s % 9 === 0) sfx.stir(); if (cells.size >= all.length * .8) { on = false; zone.remove(); tool.remove(); this.handAt(null); dots.innerHTML = '<rect x="-160" y="-120" width="320" height="260"/>'; this.spark(this.cx, this.cy, 12); sfx.good(); setTimeout(done, 450); } };
      zone.addEventListener('pointerdown', e => { zone.setPointerCapture(e.pointerId); on = true; rub(e); }); zone.addEventListener('pointermove', rub); const up = () => { on = false; }; zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up); });
  }
  // تزيين حر
  decorate(id, items, area) {
    return new Promise(done => { const el = this.set(dishArt(id)), deco = [], btn = this.root.querySelector('.k-done'), n = items.length, gap = Math.min(78, 330 / n); this.sparkIn = 0;
      const spawn = (it, i) => { const [kid, sc = .6, rot = 20] = it, hx = W / 2 + (i - (n - 1) / 2) * gap, hy = this.trayY; const base = g(`<rect x="-40" y="-60" width="80" height="120" fill="transparent"/><g transform="scale(${kid === 'straw' ? .62 : .8})">${icon(kid)}</g>`, 'grab'); put(base, hx, hy); this.items.append(base); let f = null;
        base.addEventListener('pointerdown', e => { base.setPointerCapture(e.pointerId); const [x, y] = this.xy(e); f = { e: g(icon(kid)), x, y, mv: 0, r: rand(-rot, rot) }; this.fx.append(f.e); put(f.e, x, y - 14, f.r, sc * 1.25); this.handAt(x + 6, y - 6); sfx.pick(); });
        base.addEventListener('pointermove', e => { if (!f) return; const [x, y] = this.xy(e); f.mv = Math.max(f.mv, Math.hypot(x - f.x, y - f.y)); f.lx = x; f.ly = y; put(f.e, x, y - 14, f.r, sc * 1.25); this.handAt(x + 6, y - 6); });
        const end = () => { if (!f) return; const c = f; f = null; c.e.remove(); this.handAt(null); let x = (c.lx ?? c.x) - this.cx, y = (c.ly ?? c.y) - 14 - this.cy; if (c.mv < 10) { const p = area.rand(); x = p[0]; y = p[1]; } else if (!area.ok(x, y)) { sfx.soft(); return; } if (deco.length > 40) return; const d = { id: kid, x: Math.round(x), y: Math.round(y), r: Math.round(c.r), s: sc }; deco.push(d); const p = g(icon(kid)); el.append(p); this.anim(260, t => put(p, d.x, d.y, d.r, sc * (1 + Math.sin(t * Math.PI) * .3))); sfx.plop(); this.spark(this.cx + x, this.cy + y, 3); if (deco.length >= 3) btn.hidden = false; };
        base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end); };
      items.forEach(spawn); this.hint('drag', W / 2 - (n - 1) / 2 * gap, this.trayY);
      btn.onclick = () => { btn.hidden = true; btn.onclick = null; sfx.ding(); done(deco); }; });
  }
  // بوبو ياكل من إيدها
  async feed(id, deco) {
    this.clear(); const H = this.H; this.bg.innerHTML = `<rect width="${W}" height="${H}" fill="#CFEBF5"/><circle cx="${W / 2}" cy="${H * .36}" r="190" fill="#fff" opacity=".4"/><g fill="#fff"><ellipse cx="60" cy="${H * .2}" rx="60" ry="20"/><ellipse cx="96" cy="${H * .185}" rx="36" ry="20"/><ellipse cx="340" cy="${H * .3}" rx="56" ry="17"/></g><path d="M0 ${H * .66}C90 ${H * .58} 280 ${H * .58} 390 ${H * .66}V${H}H0Z" fill="#BFE8B0"/><path d="M0 ${H * .74}C120 ${H * .68} 290 ${H * .7} 390 ${H * .76}V${H}H0Z" fill="#A6DDA0"/>${[[40, .7], [330, .69], [80, .86], [350, .88], [20, .93]].map(([x, y], i) => `<g transform="translate(${x} ${H * y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a / 57.3) * 8}" cy="${Math.sin(a / 57.3) * 8}" r="6.5" fill="${i % 2 ? '#fff' : '#F9A9BD'}"/>`).join('')}<circle r="5" fill="#FFD35C"/></g>`).join('')}`;
    this.tip('افتحي إيدج وارفعيها، بوبو جوعان!'); const by = H * .5, B = g(bobo('idle'), 'bob'); const bw = g(); bw.append(B); this.vessel.append(bw); sfx.chirp(); await this.anim(700, t => put(bw, W / 2, -40 + (by + 40) * ease(t), Math.sin(t * 9) * 8, 1.08));
    const bite = `<g transform="translate(0 ${id === 'cake' || id === 'laban' || id === 'tea' ? 6 : 22}) scale(${id === 'laban' || id === 'tea' ? .46 : id === 'cake' ? .36 : .34})">${dishArt(id, deco)}</g>`; let hy = H + 26; const top = by + 96; const food = g(bite); const place = y => { this.handAt(W / 2, y, 'open', 1.16); put(food, W / 2, y - 4, 0, 1); }; this.svg.append(food); food.setAttribute('pointer-events', 'none'); place(hy);
    await this.anim(420, t => place(hy + 60 - 100 * ease(t))); hy -= 40; const zone = g(`<rect width="${W}" height="${H}" fill="transparent"/>`, 'grab'); this.items.append(zone); this.hint('up', W / 2, H - 210);
    await new Promise(ok => { let py = null; zone.addEventListener('pointerdown', e => { zone.setPointerCapture(e.pointerId); py = this.xy(e)[1]; }); zone.addEventListener('pointermove', e => { if (py === null) return; const y = this.xy(e)[1]; hy = Math.max(top, Math.min(H + 10, hy + (y - py) * 1.25)); py = y; place(hy); if (hy <= top + 2) { py = null; zone.remove(); ok(); } }); const up = () => { py = null; }; zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up); });
    this.tip('هم هم هم...');
    for (let i = 0; i < 3; i++) { B.innerHTML = bobo('eat'); await this.anim(170, t => put(bw, W / 2, by + t * 34, t * 7, 1.08)); sfx.peck(); this.spark(W / 2, top + 10, 5); put(food, W / 2, hy - 4, 0, 1 - (i + 1) * .3); await this.anim(190, t => put(bw, W / 2, by + 34 - t * 34, 7 - t * 7, 1.08)); await wait(110); }
    food.remove(); B.innerHTML = bobo('happy'); this.tip('إيدج أحلى صحن بالكوكب!'); sfx.win(); for (let i = 0; i < 4; i++) { this.spark(W / 2 + rand(-60, 60), by - 90, 8, '#E8476F'); await this.anim(260, t => put(bw, W / 2, by - Math.sin(t * Math.PI) * 30, 0, 1.08)); } await wait(500);
  }
}

// ---------- محتوى الوعاء ----------
class Pot {
  constructor(stage, el, r = 97) { this.s = stage; this.r = r; this.g = g(); el.append(this.g); this.liq = g(); this.bits = g(); this.g.append(this.liq, this.bits); this.rot = 0; }
  liquid(c, k = 1) { this.liq.innerHTML = k > .02 ? `<circle r="${this.r * k}" fill="${c}"/><path d="M${-this.r * .6 * k} ${-this.r * .45 * k}A${this.r * .75 * k} ${this.r * .75 * k} 0 0 1 ${this.r * .05} ${-this.r * .74 * k}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>` : ''; }
  add(html, n = 1, sc = .5, spread = .62) { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), d = Math.sqrt(Math.random()) * this.r * spread, e = g(html); put(e, Math.cos(a) * d, Math.sin(a) * d, rand(0, 360), sc); this.bits.append(e); e.animate?.([{ opacity: 0 }, { opacity: 1 }], 200); } }
  spin(a) { this.g.setAttribute('transform', `rotate(${a * 30})`); }
  fade(o) { this.bits.style.opacity = o; }
}
const bit = (c, d = 'M-14-10L12-14 16 8-8 14Z') => `<path d="${d}" fill="${c}" ${O}/>`;
const round = { ok: (x, y) => Math.hypot(x, y) < 112, rand: () => { const a = rand(0, 6.28), d = Math.sqrt(Math.random()) * 70; return [Math.cos(a) * d, Math.sin(a) * d]; } };
const glassA = { ok: (x, y) => Math.abs(x) < 84 && y > -150 && y < 96, rand: () => [rand(-38, 38), rand(-92, -70)] };
const cakeA = { ok: (x, y) => Math.abs(x) < 112 && y > -100 && y < 92, rand: () => [rand(-78, 78), rand(-46, -20)] };

const RECIPES = {
  async rice(s) {
    s.background('counter'); s.tip('قطّعي البصل، المسي اللوح.'); await s.chop('onion', 4, [-60, -30, 0, 30, 60].map((x, i) => `<g transform="translate(${x} ${i % 2 * 14 - 7}) rotate(${i * 31})">${bit('#EBC3DA')}</g>`).join('')); s.step();
    const pot = s.set(stove(true) + potBody), p = new Pot(s, pot); p.liquid('#F6CF72', .55); s.tip('اسحبي البصل والطماطة للجدر.');
    await s.drop(['onion', 'tomato', 'tomato'], id => { sfx.sizzle(); id === 'onion' ? p.add(bit('#EBC3DA'), 7, .7) : p.add(bit('#EE4B4B'), 5, .9); }); s.step();
    s.tip('حرّكي بشكل دائرة حتى تصير صلصة.'); await s.stir('spoon', 3, (k, a) => { p.liquid(mix('#F6CF72', '#E2502F', k), .55 + .45 * k); p.spin(a * .3); p.fade(1 - k * .75); }); s.step();
    s.tip('هسه الرز!'); await s.drop(['rice', 'rice', 'rice'], (id, i) => { const e = g(grains(46, 74, ['#fff', '#FFF3DE'], 11 + i * 7)); p.bits.append(e); p.fade(1); }); s.step();
    s.tip('اضغطي مطولاً وصبّي المي.'); await s.hold(k => p.liquid(mix('#E2502F', '#EF7A55', k), 1)); s.step();
    const lid = s.set(`<circle r="108" fill="#F9A9BD" ${O}/><circle r="88" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/><circle r="17" fill="#fff" ${O}/>`); const st = s.steam(s.cx, s.cy - 40); s.tip('غطيناه. المسي من يوصل للوردي!'); await s.timing(); st.remove(); lid.remove(); s.step();
    s.clear(); s.tip('زيّني الصحن بمزاجج.'); return s.decorate('rice', [['almond', .62, 180], ['raisin', .6, 180], ['parsley', .75, 40], ['heart', .7, 15]], round);
  },
  async laban(s) {
    s.background('bar'); const el = s.set(jugBack), body = g(), pieces = g(), front = g(jugFront); el.append(body, pieces, front); let lv = 0; const show = (c = '#FFFDFB') => { body.innerHTML = lv > 0 ? liquid(JUG, lv, c, '#fff') : ''; }; const cl = `<clipPath id="jgp"><path d="${JUG}"/></clipPath>`; pieces.innerHTML = cl; pieces.setAttribute('clip-path', 'url(#jgp)');
    s.tip('حطي الروبة والنعناع ورشة ملح.'); await s.drop(['yogurt', 'yogurt', 'mint', 'salt'], id => { if (id === 'yogurt') lv += .2; if (id === 'mint') for (let i = 0; i < 4; i++) { const e = g(icon('mintTop')); put(e, rand(-32, 32), rand(20, 70), rand(0, 360), .42); pieces.append(e); } show(); }, { r: 135 }); s.step();
    s.tip('اضغطي مطولاً وصبّي مي بارد.'); await s.hold(k => { lv = .4 + k * .34; show(); }, { y: s.cy - 158, len: 170 }); s.step();
    s.tip('خضّيها فوگ وجوه لحد ما ترغي!'); await s.shake(el, k => { front.innerHTML = `<g fill="#fff" ${O}>${[-42, -18, 8, 34].map((x, i) => `<circle cx="${x}" cy="${-50 - (i % 2) * 7}" r="${2 + 13 * k}"/>`).join('')}</g>` + jugFront; }); s.step();
    s.clear(); const gl = s.set(glassBack), b2 = g(); gl.append(b2, g(glassFront)); s.tip('صبّي بالكلاص.'); await s.hold(k => { b2.innerHTML = liquid(GL, k * .82, '#FFFDFB', '#fff'); }, { color: '#FFFDFB', y: s.cy - 160, len: 180 }); s.step();
    s.clear(); s.tip('آخر لمسة، زيّني الكلاص.'); return s.decorate('laban', [['mintTop', .72, 30], ['ice', .5, 40], ['straw', 1, 8], ['heart', .7, 15]], glassA);
  },
  async tea(s) {
    s.background('bar'); const el = s.set(teapot, s.cx + 6, s.cy + 14, 1.05); const lid = g(lidTea); put(lid, 0, -118, 14); el.append(lid); s.tip('ورق الچاي والسكر بالقوري.');
    await s.drop(['tealeaf', 'tealeaf', 'sugar', 'sugar'], null, { y: s.cy - 40, r: 150 }); s.step(); s.tip('اضغطي مطولاً وصبّي مي حار.'); const st = s.steam(s.cx, s.cy - 70); await s.hold(() => {}, { y: s.cy - 168, len: 112, color: '#D8F1F8' }); st.remove(); await s.anim(260, t => put(lid, 0, -118 + 62 * t, 14 - 14 * t)); sfx.plop(); await wait(300); s.step();
    s.clear(); s.background('counter'); s.tip('قطّعي الليمون شرايح.'); await s.chop('lemon', 4, [-62, 0, 62].map((x, i) => `<g transform="translate(${x} ${i % 2 * 22 - 11}) scale(1.25)">${icon('lemonSlice')}</g>`).join('')); s.step();
    s.background('bar'); const gl = s.set(glassBack), b = g(), ices = g(); gl.append(b, ices, g(glassFront)); s.tip('الثلج والليمون بالكلاص.'); const pos = [[-14, 62, .62], [16, 40, .6], [-8, 14, .85]]; await s.drop(['ice', 'ice', 'lemonSlice'], (id, i) => { const e = g(icon(id)); put(e, pos[i][0], pos[i][1], i * 24, pos[i][2]); ices.append(e); sfx.ice(); }, { r: 135 }); s.step();
    s.tip('صبّي الچاي عليها بالهداوة.'); await s.hold(k => { b.innerHTML = liquid(GL, k * .84, '#E2913B', '#F3B764'); ices.setAttribute('transform', `translate(0 ${-46 * k})`); ices.style.opacity = 1 - k * .15; }, { art: 'teapot', color: '#E2913B', y: s.cy - 176, x: s.cx - 4, len: 190 }); s.step();
    s.clear(); s.tip('زيّنيه، دودي عطشان!'); return s.decorate('tea', [['straw', 1, 8], ['parasol', .85, 18], ['lemonSlice', .75, 40], ['mintTop', .72, 30]], glassA);
  },
  async cake(s) {
    s.background('counter'); const el = s.set(bowlBody), p = new Pot(s, el, 96); s.tip('كلشي بالطاسة.'); await s.drop(['wheat', 'wheat', 'egg', 'egg', 'strawberry'], id => { if (id === 'wheat') { p.add('<circle r="34" fill="#fff"/><circle cx="22" cy="10" r="22" fill="#FFFAF4"/>', 1, 1.1, .35); } else if (id === 'egg') p.add(`<path d="M0-26C22-30 32-6 24 12 14 30-20 28-26 8-32-14-18-26 0-26Z" fill="#fff" ${O}/><circle r="12" fill="#FFC43F" ${O}/>`, 1, .9, .5); else p.add(icon('berryHalf'), 5, .75); }); s.step();
    s.tip('اخفقي بسرعة لحد ما يصير وردي!'); await s.stir('whisk', 4, (k, a) => { p.liquid(mix('#FFF1D6', '#F9A9BD', k), .5 + .5 * k); p.spin(a * .3); p.fade(1 - k); if (k > .5) p.bits.innerHTML = ''; p.liq.insertAdjacentHTML('beforeend', swirl(70 * Math.min(1, k + .3), 4, ['#FFC4D1', '#F792AC'], 5)); }); s.step();
    s.clear(); s.set(`<rect x="-150" y="-140" width="300" height="290" rx="36" fill="#F791AD" ${O}/><rect x="-116" y="-88" width="232" height="196" rx="28" fill="#6A3247" ${O}/><rect x="-104" y="-76" width="208" height="172" rx="20" fill="#FFB66E"/><path d="M-104 58H104" stroke="#6A3247" stroke-width="5"/><g fill="#fff" ${O}><circle cx="-90" cy="-114" r="11"/><circle cx="-54" cy="-114" r="11"/></g><rect x="20" y="-122" width="96" height="16" rx="8" fill="#fff" ${O}/>`); const ck = s.set(''); s.tip('بالفرن! المسي من يوصل للوردي.'); s.anim(5200, t => { ck.innerHTML = `<path d="M-72 56L-64 ${20 - 34 * ease(t)}C-60 ${-6 - 40 * ease(t)} 60 ${-6 - 40 * ease(t)} 64 ${20 - 34 * ease(t)}L72 56Z" fill="${mix('#F9B9C4', '#F2A08F', t)}" ${O}/><path d="M-78 12H78L70 56H-70Z" fill="#DCE5EE" ${O}/>`; }); await s.timing({ R: 172 > s.cx - 14 ? s.cx - 18 : 172, speed: 1.15 }); s.step();
    s.clear(); const c = s.set(cakeStand + sponge); s.tip('افرشي الكريمة على كل الكيك.'); await s.spread(c); s.step();
    s.clear(); s.tip('هسه إنتي الفنانة. زيّنيه!'); return s.decorate('cake', [['berryHalf', .72, 20], ['cherry', .7, 12], ['heart', .7, 15], ['candle', .85, 4], ['star', .62, 25], ['dots', .7, 180]], cakeA);
  },
  async spaghetti(s) {
    s.background('counter'); let el = s.set(stove(true) + potBody), p = new Pot(s, el); p.liquid('#BFE8F6', 1); const st = s.steam(s.cx, s.cy - 50); s.tip('السبگتي بالمي الحار، ورشة ملح.'); await s.drop(['pasta', 'pasta', 'salt'], id => { if (id === 'pasta') for (let i = 0; i < 9; i++) p.add('<path d="M-52 0Q0-12 52 4" fill="none" stroke="#C98A2E" stroke-width="8" stroke-linecap="round"/><path d="M-52 0Q0-12 52 4" fill="none" stroke="#FFD97A" stroke-width="4.5" stroke-linecap="round"/>', 1, 1, .4); else p.add('<circle r="3" fill="#fff"/>', 12, 1, .8); }); s.step();
    s.tip('المسي من يوصل للوردي حتى تطلع مضبوطة.'); await s.timing(); st.remove(); s.step(); s.clear(); s.tip('قطّعي الطماطة للصلصة.'); await s.chop('tomato', 4, [-60, -20, 20, 60].map((x, i) => `<g transform="translate(${x} ${i % 2 * 20 - 10}) rotate(${i * 40}) scale(1.4)">${bit('#EE4B4B')}</g>`).join('')); s.step();
    el = s.set(stove(true) + panBody); p = new Pot(s, el, 99); p.liquid('#F6CF72', .5); s.tip('الطماطة والريحان وكرات اللحم.'); await s.drop(['tomato', 'basil', 'meatball', 'meatball'], id => { sfx.sizzle(); id === 'tomato' ? p.add(bit('#EE4B4B'), 9, .9) : id === 'basil' ? p.add(icon('basilLeaf'), 4, .5) : p.add(icon('meatball'), 2, .85); }); s.step();
    s.tip('حرّكي الصلصة بحب.'); await s.stir('spoon', 3, (k, a) => { p.liquid(mix('#F6CF72', '#E2483C', k), .5 + .5 * k); p.spin(a * .3); }); s.step();
    s.clear(); el = s.set(plate); const nest = g(), sc = g(); el.append(nest, sc); s.tip('لفّي السبگتي على الصحن.'); await s.stir('spoon', 3, (k, a) => { nest.innerHTML = pastaNest(k); nest.setAttribute('transform', `rotate(${a * 24})`); }, { R: 40 }); s.step();
    s.tip('صبّي الصلصة بالنص.'); await s.hold(k => { sc.innerHTML = sauce(k); }, { art: 'pan', color: '#E2483C', y: s.cy - 140, len: 128 }); s.step();
    s.clear(); s.tip('آخر أكلة. خليها أحلى وحدة.'); return s.decorate('spaghetti', [['basilLeaf', .75, 40], ['meatball', .75, 20], ['cheese', .55, 30], ['heart', .75, 15], ['parsley', .6, 40]], round);
  },
};
const STEPS = { rice: 7, laban: 5, tea: 6, cake: 5, spaghetti: 8 };

export function cook(id, { outfit, onClose, onDone }) {
  const root = document.createElement('section'); root.className = 'screen kitchen'; root.setAttribute('aria-label', 'المطبخ');
  root.innerHTML = `<div class="k-stage"></div><header class="k-top"><button class="round k-x" aria-label="رجوع للكوكب"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="k-dots" role="progressbar" aria-label="خطوات الطبخ" aria-valuemin="0" aria-valuemax="${STEPS[id]}"></div></header><div class="k-tip"><svg viewBox="-75 -212 150 150" aria-hidden="true">${bobo('talk')}</svg><p role="status"></p></div><button class="btn k-done" hidden>خلصت التزيين</button>`;
  document.getElementById('app').append(root); const s = new Stage(root, outfit), dots = root.querySelector('.k-dots'); let n = 0; const draw = () => { dots.innerHTML = Array.from({ length: STEPS[id] }, (_, i) => `<i class="${i < n ? 'on' : i === n ? 'now' : ''}"></i>`).join(''); dots.setAttribute('aria-valuenow', n); }; s.step = () => { n++; draw(); }; draw();
  const close = () => { s.dead = true; loop.stopAll(); root.classList.add('out'); setTimeout(() => root.remove(), 260); };
  root.querySelector('.k-x').onclick = () => { sfx.soft(); close(); onClose(); };
  (async () => { const deco = await RECIPES[id](s); if (s.dead) return; n = STEPS[id]; draw(); root.querySelector('.k-top').classList.add('hide'); await s.feed(id, deco); if (s.dead) return; close(); onDone(deco); })();
}

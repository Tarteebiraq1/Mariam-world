// بيت مريم: تأثثه بنفسها. كل أكلة تفتح قطعتين.
import { INK, bobo, heart, icon } from './art.js';
import { save, store } from './save.js';
import { sfx } from './audio.js';
const O = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const r = (x, y, w, h, rx, c, e = O) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" ${e}/>`;
const p = (d, c, e = O) => `<path d="${d}" fill="${c}" ${e}/>`;
const hrt = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${heart(c)}</g>`;
// كل قطعة: [الاسم، بعد كم أكلة تنفتح، المكان الأول (x نسبة، y من خط الأرضية)، الرسمة حول (0,0) من الأسفل]
export const furniture = {
  rug: ['سجادة گلب', 1, .5, 150, p('M0 34C-86-4-78-52-36-54-14-55 0-42 0-32 0-42 14-55 36-54 78-52 86-4 0 34Z', '#F9A9BD') + p('M0 20C-62-8-58-42-32-43-14-44 0-32 0-20 0-32 14-44 32-43 58-42 62-8 0 20Z', 'none', 'stroke="#fff" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"'), 'floor'],
  bed: ['سرير', 1, .24, 66, r(-78, -96, 156, 74, 26, '#F0708F') + r(-70, -52, 140, 48, 16, '#fff') + r(-60, -66, 50, 28, 13, '#FFF6F8') + r(10, -66, 50, 28, 13, '#FFF6F8') + p('M-72-38C-40-46 40-46 72-38V-8H-72Z', '#F9B6C6') + hrt(-36, -20, .5, '#fff') + hrt(0, -22, .5, '#fff') + hrt(36, -20, .5, '#fff') + r(-66, -8, 12, 14, 4, '#C98F7E') + r(54, -8, 12, 14, 4, '#C98F7E')],
  lamp: ['لمبة', 2, .5, 26, `<circle cy="-128" r="56" fill="#FFE9A8" opacity=".35"/>` + p('M-4-100H4V-6H-4Z', '#C98F7E') + p('M-26 0C-26-10 26-10 26 0Z', '#C98F7E') + p('M-22-152H22L38-100H-38Z', '#FFD98A') + p('M-38-100q9.5 10 19 0q9.5 10 19 0q9.5 10 19 0q9.5 10 19 0', 'none')],
  plant: ['زرعة', 2, .88, 44, [-40, -14, 14, 40].map((a, i) => `<g transform="translate(0 -44) rotate(${a}) scale(1.7)">${p('M0 0C-14-8-15-26 0-38 15-26 14-8 0 0Z', i % 2 ? '#74C98B' : '#93DBA0', `stroke="${INK}" stroke-width="1.8"`)}</g>`).join('') + p('M-28-46H28L21 0H-21Z', '#F9A9BD') + r(-32, -54, 64, 14, 6, '#FFD3DE') + hrt(0, -20, .6, '#fff')],
  sofa: ['قنفة', 3, .7, 78, r(-76, -78, 152, 62, 28, '#C9A7EB') + r(-62, -44, 124, 34, 14, '#DDC6F4') + p('M0-44V-10', 'none') + r(-88, -56, 32, 52, 15, '#C9A7EB') + r(56, -56, 32, 52, 15, '#C9A7EB') + hrt(-28, -56, .8, '#F0708F') + r(-70, -6, 10, 12, 3, '#C98F7E') + r(60, -6, 10, 12, 3, '#C98F7E')],
  frame: ['لوحة البحر', 3, .2, -150, r(-46, -66, 92, 66, 10, '#fff') + `<clipPath id="fr"><rect x="-38" y="-58" width="76" height="50" rx="5"/></clipPath><g clip-path="url(#fr)">` + r(-40, -60, 80, 60, 0, '#FFE1E0', '') + r(-40, -34, 80, 40, 0, '#8FD3E2', '') + `<circle cx="16" cy="-36" r="11" fill="#FFC24E"/>` + p('M-40-12C-10-24 14-8 40-18V0H-40Z', '#FFE9CF', '') + '</g>' + r(-38, -58, 76, 50, 5, 'none')],
  bear: ['دبدوب', 4, .5, 86, `<circle cx="-20" cy="-74" r="11" fill="#D9A27C" ${O}/><circle cx="20" cy="-74" r="11" fill="#D9A27C" ${O}/><ellipse cy="-22" rx="28" ry="26" fill="#E3B08C" ${O}/><circle cy="-56" r="26" fill="#E3B08C" ${O}/><ellipse cy="-48" rx="12" ry="9" fill="#FFF1E4"/><circle cx="-10" cy="-60" r="3" fill="${INK}"/><circle cx="10" cy="-60" r="3" fill="${INK}"/><path d="M-4-52H4L0-48Z" fill="${INK}"/><ellipse cx="-24" cy="-4" rx="12" ry="9" fill="#E3B08C" ${O}/><ellipse cx="24" cy="-4" rx="12" ry="9" fill="#E3B08C" ${O}/>` + p('M-14-32L0-26 14-32 12-20 0-25-12-20Z', '#F0708F')],
  lights: ['حبل أضوية', 4, .5, -214, p('M-170-20C-90 24-60-16 0 4S100 20 170-20', 'none') + [[-140, -4], [-104, 5], [-66, -1], [-28, -2], [10, 6], [50, 10], [92, 6], [132, -4]].map(([x, y], i) => `<circle cx="${x}" cy="${y + 12}" r="16" fill="#FFE9A8" opacity=".45"/><circle cx="${x}" cy="${y + 11}" r="7.5" fill="${['#FFD35C', '#F9A9BD', '#fff'][i % 3]}" ${O}/>`).join('')],
  shelf: ['رف الكتب', 5, .82, -104, r(-50, -8, 100, 11, 5, '#C98F7E') + [['#F0708F', 40], ['#A9C8F0', 46], ['#FFD98A', 36], ['#C9A7EB', 44]].map(([c, h], i) => r(-42 + i * 15, -8 - h, 14, h, 3, c)).join('') + `<g transform="translate(34 -26) scale(.5)">${icon('basil')}</g>`],
  perch: ['مرجوحة بوبو', 5, .86, -20, p('M-34-150V-20M34-150V-20', 'none') + r(-44, -24, 88, 10, 5, '#E3B08C') + `<g transform="translate(0 -30) scale(.5)">${bobo('happy')}</g>`],
};
export const opened = () => Object.keys(furniture).filter(k => save.stage >= furniture[k][1]);

export function openHouse(onClose) {
  const root = document.createElement('section'); root.className = 'screen house'; root.setAttribute('aria-label', 'بيت مريم');
  root.innerHTML = `<div class="h-stage"></div><header class="k-top"><button class="round k-x" aria-label="رجوع للكوكب"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 class="chip">بيت مريم</h2></header><p class="h-note"></p>`;
  document.getElementById('app').append(root); const st = root.querySelector('.h-stage'), b = st.getBoundingClientRect(), W = 390, H = Math.round(W * b.height / b.width), fl = Math.round(H * .56), list = opened();
  root.querySelector('.h-note').textContent = list.length ? 'اسحبي أي قطعة وحطيها وين ما يعجبج.' : 'البيت فارغ وينتظرج. كل أكلة تطبخيها تفتحلج قطعتين.';
  st.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#FFE3E9"/><g fill="#FBD0DA">${Array.from({ length: 70 }, (_, i) => { const y = (i / 7 | 0) * 54 + 30; return y < fl ? `<g transform="translate(${(i % 7) * 62 + (i / 7 | 0) % 2 * 31} ${y}) scale(.36)">${heart('#FBD0DA')}</g>` : ''; }).join('')}</g>
    <rect y="${fl}" width="${W}" height="${H}" fill="#F5CDB6"/><g stroke="#E9B99D" stroke-width="3">${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${fl + 34 + i * i * 6 + i * 26}H${W}"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M${(i - 1) * 56 + 20} ${fl}L${(i - 1) * 56 + (i - 4) * 46 + 20} ${H}"/>`).join('')}</g><rect y="${fl - 12}" width="${W}" height="15" fill="#fff" ${O}/>
    <g transform="translate(195 ${fl - 176})"><path d="M-66 72V-10C-66-88 66-88 66-10V72Z" fill="#fff" ${O}/><clipPath id="hw"><path d="M-55 62V-8C-55-74 55-74 55-8V62Z"/></clipPath><g clip-path="url(#hw)"><rect x="-60" y="-80" width="120" height="150" fill="#BDE6F3"/><rect x="-60" y="4" width="120" height="70" fill="#8FD3E2"/><path d="M-60 44C-20 24 20 40 60 28V70H-60Z" fill="#BFE8B0"/><circle cx="26" cy="-32" r="13" fill="#FFE9A8"/><g fill="#fff"><ellipse cx="-22" cy="-30" rx="20" ry="7"/></g></g><path d="M0-58V62M-55 4H55" fill="none" ${O}/><path d="M-82-70H82" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-78-68C-86 0-70 40-82 78-64 82-50 78-46 70-60 30-34-20-32-68ZM78-68C86 0 70 40 82 78 64 82 50 78 46 70 60 30 34-20 32-68Z" fill="#F9A9BD" ${O}/></g><g class="items"></g></svg>`;
  const svg = st.firstChild, layer = svg.querySelector('.items'); const els = {};
  const sort = () => Object.entries(els).sort(([a, x], [b, y]) => (furniture[a][5] ? -1e4 : 0) + x.y - ((furniture[b][5] ? -1e4 : 0) + y.y)).forEach(([, e]) => layer.append(e.el));
  if (!list.includes('perch')) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = `<g class="bob" transform="scale(.62)">${bobo('idle')}</g>`; e.setAttribute('transform', `translate(${list.length ? 330 : 195} ${fl + (list.length ? 170 : 130)})`); svg.append(e); }
  for (const k of list) {
    const [name, , fx, dy, art] = furniture[k], pos = save.house[k] || [fx, dy], el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.setAttribute('class', 'grab'); el.innerHTML = art; el.setAttribute('role', 'img'); el.setAttribute('aria-label', name);
    const it = els[k] = { el, x: pos[0] * W, y: fl + pos[1] }; const draw = (s = 1) => el.setAttribute('transform', `translate(${it.x} ${it.y}) scale(${s})`); draw(); layer.append(el); let d = null;
    const xy = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
    el.addEventListener('pointerdown', e => { layer.append(el); el.setPointerCapture(e.pointerId); const [x, y] = xy(e); d = [it.x - x, it.y - y]; draw(1.06); sfx.pick(); });
    el.addEventListener('pointermove', e => { if (!d) return; const [x, y] = xy(e); it.x = Math.max(24, Math.min(W - 24, x + d[0])); it.y = Math.max(110, Math.min(H - 16, y + d[1])); draw(1.06); });
    const up = () => { if (!d) return; d = null; draw(); sort(); sfx.plop(); save.house[k] = [+(it.x / W).toFixed(3), Math.round(it.y - fl)]; store(); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  sort(); root.querySelector('.k-x').onclick = () => { sfx.soft(); root.classList.add('out'); setTimeout(() => root.remove(), 260); onClose(); };
}

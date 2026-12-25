// كل الرسومات 2D (SVG): المكونات، الأواني، الإيد، والشخصيات. كلها مرسومة حول النقطة (0,0).
export const INK = '#5A3244';
const L = (d, w = 3, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const F = (d, c, extra = '') => `<path d="${d}" fill="${c}" ${extra}/>`;
const N = 'stroke="none"';
const E = (x, y, rx, ry, c, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${extra}/>`;
const shine = (x, y, rx, ry, r = -30, o = .55) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" stroke="none" transform="rotate(${r} ${x} ${y})"/>`;
const T = (x, y, r, s, inner) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;
const wrap = inner => `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
export const heart = (c = '#E8476F', s = 1) => `<path transform="scale(${s})" d="M0 16C-22 2-20-16-9-17-3-17 0-12 0-9 0-12 3-17 9-17 20-16 22 2 0 16Z" fill="${c}"/>`;

const leaf = (c, c2) => F('M0 0C-14-8-15-26 0-38 15-26 14-8 0 0Z', c) + L('M0-3V-28', 2, c2);
const mintLeaf = F('M0 0C-5-3-12-5-11-11-16-14-14-20-10-22-12-29-5-33 0-40 5-33 12-29 10-22 14-20 16-14 11-11 12-5 5-3 0 0Z', '#6CCBA0') + L('M0-3V-30M0-12L-6-17M0-12L6-17M0-20L-5-25M0-20L5-25', 1.8, '#2F8F6B');
const berry = F('M0 30C-22 16-28-6-18-16-10-23-4-20 0-17 4-20 10-23 18-16 28-6 22 16 0 30Z', '#F0466A') + shine(-11, -3, 4, 8, 20) +
  `<g fill="#FFE3A0" ${N}>${[[-4, 2], [8, -4], [6, 10], [-9, 12], [0, 20], [-14, -6], [15, 5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.6"/>`).join('')}</g>` + F('M0-14C-8-22-16-20-20-12-12-12-8-8-6-4-4-10-2-12 0-14 2-12 4-10 6-4 8-8 12-12 20-12 16-20 8-22 0-14ZM0-14V-26', '#74C98B');
const lemonSlice = `<circle r="26" fill="#FFD84D"/><circle r="21" fill="#FFF7CF" stroke-width="1.6"/>` + [0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a})" d="M0-3L-7-16A17 17 0 0 1 7-16Z" fill="#FFE272" ${N}/>`).join('');

const RAW = {
  rice: F('M-34-2C-34-30-14-38 0-38S34-30 34-2Z', '#FFFDF6') + L('M-14-24l4 5M2-30l3 5M14-20l5 3M-22-10l5 3M-2-14l4 4M10-8l5 2', 2.6, '#D9C7B4') + F('M-42-4H42C40 22 26 36 0 36S-40 22-42-4Z', '#F9A9BD') + shine(-24, 12, 4, 10, 25) + T(6, 16, 0, .55, `<g ${N}>${heart('#fff')}</g>`),
  tomato: F('M0 34C-26 34-38 18-36 0-34-20-16-24 0-20 16-24 34-20 36 0 38 18 26 34 0 34Z', '#EE4B4B') + shine(-20, -2, 5, 10, 25) + F('M0-18C-8-12-18-12-24-18-14-20-8-22-6-26L0-38 6-26C8-22 14-20 24-18 18-12 8-12 0-18Z', '#6BC082'),
  onion: F('M0-38C4-26 6-22 18-16 34-8 40 4 34 18 28 32 14 36 0 36S-28 32-34 18C-40 4-34-8-18-16-6-22-4-26 0-38Z', '#D183B0') + L('M-8-14C-22 0-20 20-8 34M8-14C22 0 20 20 8 34M0-20V34', 2, '#A4558A') + shine(-24, 6, 4, 9, 15) + L('M-6 37l-3 5M0 37v6M6 37l3 5', 2.4),
  yogurt: F('M-26-14H26L30 24C30 34 22 38 0 38S-30 34-30 24Z', '#FFFFFF') + F('M-30-24H30V-12H-30Z', '#F9A9BD') + F('M-28-24C-26-36 26-36 28-24Z', '#FFD3DE') + T(0, 12, 0, .8, `<g ${N}>${heart()}</g>`) + shine(-22, 6, 3, 12, 0, .9),
  mint: L('M0 40C2 20-2 4 0-10', 4, '#3C9C74') + T(0, 16, -68, .8, mintLeaf) + T(0, 16, 68, .8, mintLeaf) + T(0, 0, -38, .9, mintLeaf) + T(0, 0, 38, .9, mintLeaf) + T(0, -6, 0, .85, mintLeaf),
  basil: L('M0 40C-2 22 2 8 0-6', 4, '#3C8C54') + T(0, 18, -72, .9, leaf('#5DB46C', '#2F7D45')) + T(0, 18, 72, .9, leaf('#5DB46C', '#2F7D45')) + T(0, 2, -36, 1, leaf('#74C97C', '#2F7D45')) + T(0, 2, 36, 1, leaf('#74C97C', '#2F7D45')) + T(0, -2, 0, .95, leaf('#8FD98F', '#2F7D45')),
  tealeaf: L('M0 40C4 22-2 10 0-4', 4, '#6E8F3E') + T(0, 14, -52, 1.1, leaf('#8DBF56', '#547A2B')) + T(0, 14, 50, 1.1, leaf('#8DBF56', '#547A2B')) + T(0, 0, 0, 1, leaf('#CDE98C', '#86A84A')),
  lemon: `<g transform="rotate(-28)">` + F('M-42 0C-36-4-34-8-28-16-16-30 16-30 28-16 34-8 36-4 42 0 36 4 34 8 28 16 16 30-16 30-28 16-34 8-36 4-42 0Z', '#FFD84D') + shine(-10, -12, 10, 4, -12) + '</g>' + T(16, -24, 40, .55, leaf('#6BC082', '#2F7D45')),
  wheat: [-18, 0, 18].map(a => `<g transform="rotate(${a} 0 30)">` + L('M0 40V-8', 3.4, '#C8903C') + [[-6, 0, -28], [6, 0, 28], [-6, -12, -28], [6, -12, 28], [-5, -23, -22], [5, -23, 22], [0, -34, 0]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="9" transform="rotate(${r} ${x} ${y})" fill="#FBCB62" stroke-width="2.4"/>`).join('') + '</g>').join('') + F('M-13 18H13V28H-13Z', '#F0708F'),
  egg: `<g transform="translate(14 4) rotate(14)">` + F('M0-30C14-30 24-6 24 8 24 22 14 30 0 30S-24 22-24 8C-24-6-14-30 0-30Z', '#FFE6D6') + '</g><g transform="translate(-13 2) rotate(-10)">' + F('M0-32C15-32 25-7 25 8 25 23 15 32 0 32S-25 23-25 8C-25-7-15-32 0-32Z', '#FFF8F2') + shine(-9, -8, 5, 10, 18, 1) + '</g>',
  strawberry: T(0, 4, 0, 1.25, berry),
  salt: F('M-18-14H18L22 32C22 38-22 38-22 32Z', '#EAF4FB') + F('M-18-14C-18-34 18-34 18-14Z', '#C3CCE0') + `<g fill="${INK}" ${N}><circle cx="-7" cy="-22" r="2"/><circle cy="-26" r="2"/><circle cx="7" cy="-22" r="2"/></g>` + F('M-19 6H19L21 28H-21Z', '#FFFFFF') + shine(-12, 0, 3, 10, 0, .9),
  sugar: F('M-24-6L0-16 24-6V20L0 32-24 20Z', '#FFFFFF') + L('M-24-6L0 6 24-6M0 6V32', 2.4) + F('M-10-22L6-29 22-22V-10', '#FFF3F6', 'opacity=".0"') + shine(-14, 12, 3, 6, 0, 0),
  pasta: `<g transform="rotate(24)">` + F('M-16-44H16L13 44H-13Z', '#FFDD86') + L('M-9-44L-7 44M-2-44V44M6-44L5 44', 2, '#E0A640') + F('M-18-7H18V8H-18Z', '#F0708F') + '</g>',
  ice: `<g transform="rotate(-10)">` + F('M-24-22C-24-27-20-28-16-28H18C24-28 26-24 26-20V16C26 22 22 26 16 26H-16C-22 26-26 22-26 16Z', '#CBEFFA', 'opacity=".95"') + L('M-16-18H0M-16-18V-4', 3.4, '#FFFFFF') + shine(10, 12, 6, 4, -30, .8) + '</g>',
  meatball: `<circle r="21" fill="#B2624A"/>` + shine(-7, -8, 6, 4, -30, .4) + L('M4 4l4 3M-8 8l3 3M8-8l3 2', 2.4, '#7E3D2E'),
  cheese: F('M-30 16L24-20C32-12 34 2 32 16Z', '#FFD768') + F('M-30 16H32V28H-30Z', '#FFC43F') + `<circle cx="10" cy="4" r="5" fill="#F0A92F"/><circle cx="-6" cy="21" r="3" fill="#F0A92F" stroke-width="2"/><circle cx="20" cy="-6" r="3" fill="#F0A92F" stroke-width="2"/>`,
  almond: `<g transform="rotate(35)">` + F('M0-24C14-14 16 8 0 24-16 8-14-14 0-24Z', '#E8B982') + L('M0-14V14M-5-6V8M5-6V8', 1.8, '#B97F4B') + '</g>',
  raisin: `<ellipse rx="13" ry="10" fill="#6D3A4E" transform="rotate(-20)"/>` + L('M-5-2l5 3M2-4l4 4', 1.8, '#3E1E2B'),
  parsley: L('M0 24V-4', 3, '#3C8C54') + [[0, -16], [-13, -6], [13, -6], [-9, 6], [9, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#78CB80" stroke-width="2.4"/>`).join(''),
  berryHalf: F('M0 28C-20 14-24-6-14-16-6-22 0-18 0-18S6-22 14-16C24-6 20 14 0 28Z', '#F0466A') + F('M0 18C-12 8-14-4-8-10-3-13 0-10 0-10S3-13 8-10C14-4 12 8 0 18Z', '#FFC4CF', N) + F('M0 10C-5 5-6-1-3-4L0-6 3-4C6-1 5 5 0 10Z', '#FFFFFF', N),
  lemonSlice, mintTop: T(0, 16, -34, .8, mintLeaf) + T(0, 16, 34, .8, mintLeaf) + T(0, 14, 0, .8, mintLeaf),
  basilLeaf: T(0, 18, -26, .95, leaf('#5DB46C', '#2F7D45')) + T(0, 18, 26, .95, leaf('#74C97C', '#2F7D45')),
  heart: heart('#E8476F', 1.05), heartW: heart('#FFFFFF', 1.05),
  star: F('M0-22L6-7 22-6 10 5 14 21 0 12-14 21-10 5-22-6-6-7Z', '#FFD35C'),
  candle: F('M-6-10H6V30H-6Z', '#FFFFFF') + L('M-6 0L6-7M-6 11L6 4M-6 22L6 15', 3, '#F583A0') + F('M0-34C8-25 7-14 0-13-7-14-8-25 0-34Z', '#FFC24E') + F('M0-26C3-21 3-17 0-16-3-17-3-21 0-26Z', '#FFF3C4', N),
  cherry: L('M0-6C2-20 8-28 16-32', 3, '#5B9C55') + `<circle cy="8" r="17" fill="#D92C4A"/>` + shine(-6, 2, 4, 6, 30),
  dots: `<g stroke-width="2">${[[-14, -8, '#F0708F'], [2, -14, '#FFD35C'], [14, -2, '#8FB3F2'], [-6, 6, '#7ED3A6'], [8, 12, '#F0708F'], [-16, 14, '#FFD35C']].map(([x, y, c], i) => `<rect x="${x - 6}" y="${y - 2.5}" width="12" height="5" rx="2.5" fill="${c}" transform="rotate(${i * 47} ${x} ${y})"/>`).join('')}</g>`,
  straw: `<g transform="rotate(14)">` + F('M-5-78H5V44H-5Z', '#FFFFFF') + [-70, -52, -34, -16, 2, 20].map(y => F(`M-5 ${y + 8}L5 ${y}V${y + 9}L-5 ${y + 17}Z`, '#F0708F', N)).join('') + `<path d="M-5-78H5V44H-5Z" fill="none"/></g>`,
  parasol: L('M0-26V48', 3, '#C98F7E') + F('M-36-14C-30-40 30-40 36-14 24-20 14-20 12-14 6-20-6-20-12-14-14-20-24-20-36-14Z', '#F583A0') + F('M-12-14C-10-26-4-32 0-34 4-32 10-26 12-14 6-20-6-20-12-14Z', '#FFFFFF'),
  knife: F('M-6 0L-4-86C-4-96 12-92 13-78L14 0Z', '#EEF3F8') + L('M-1-10L1-76', 2, '#C3CFDB') + F('M-8 0H15V52C15 62-8 62-8 52Z', '#F0708F') + `<circle cx="3.5" cy="16" r="2.6" fill="#fff" stroke-width="2"/><circle cx="3.5" cy="38" r="2.6" fill="#fff" stroke-width="2"/>`,
  spoon: F('M-6-14H6L5 100C5 108-5 108-5 100Z', '#E2AC7C') + F('M0-64C20-64 24-40 18-26 14-14-14-14-18-26-24-40-20-64 0-64Z', '#EDBE92') + F('M0-56C12-56 15-40 11-30 8-23-8-23-11-30-15-40-12-56 0-56Z', '#D49A68', N),
  whisk: F('M-7 0H7L6 92C6 100-6 100-6 92Z', '#F0708F') + L('M0 0C-34-26-24-74 0-76 24-74 34-26 0 0M0 0C-16-26-12-72 0-76 12-72 16-26 0 0M0 0V-76', 3.2, '#9AA9BE'),
  spatula: F('M-6 0H6V84C6 92-6 92-6 84Z', '#F0708F') + F('M-20-58C-20-66 20-66 20-58L16-4C16 4-16 4-16-4Z', '#FFFFFF') + shine(-9, -36, 3, 14, 0, .9),
};
export const icon = id => wrap(RAW[id] || '');
export const symbols = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.keys(RAW).map(k => `<symbol id="i-${k}" viewBox="-50 -50 100 100" overflow="visible">${icon(k)}</symbol>`).join('')}</svg>`;
export const use = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

// ---------- الإيد: مناكير أحمر وسوار وردي ----------
const SK = '#F9D2BA';
const finger = (d, w = 19) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 5.5}"/><path d="${d}" fill="none" stroke="${SK}" stroke-width="${w}"/>`;
const nail = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-6 8C-7-1-5-8 0-9 5-8 7-1 6 8 3 10-3 10-6 8Z" fill="#D3122F" stroke="${INK}" stroke-width="2"/><path d="M-2.4 4C-3 0-2-4 0-5" fill="none" stroke="#FF9AAA" stroke-width="1.8"/></g>`;
const sleeve = (d, c) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="67" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${c}" stroke-width="61.5" stroke-linecap="butt"/>`;
export function hand(pose, outfit = 'pink') {
  const c = outfit === 'black' ? '#3B3543' : '#F791AD', c2 = outfit === 'black' ? '#55505F' : '#FFB9CA';
  if (pose === 'open') return `<g stroke-linecap="round" stroke-linejoin="round">` + finger('M0 60V130', 46) +
    `<path d="M-25 104H25" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="butt"/><path d="M-23 104H23" stroke="#FF8FAB" stroke-width="8.5" fill="none" stroke-linecap="butt"/>` +
    sleeve('M0 128V340', c) + `<path d="M-37 128H37V146H-37Z" fill="${c2}" stroke="${INK}" stroke-width="3"/>` +
    nail(-46, -74, -16) + nail(-17, -94, -5) + nail(15, -93, 6) + nail(43, -70, 18) + nail(75, 6, 52) +
    finger('M-28 10L-43-58', 21) + finger('M-10 0L-16-78', 22) + finger('M10 0L14-77', 22) + finger('M28 10L39-54', 20) + finger('M24 52C46 44 56 30 64 16', 23) +
    `<path d="M-40 12C-42-10-20-16 0-16S42-10 40 12C40 44 30 72 0 72S-38 44-40 12Z" fill="${SK}" stroke="${INK}" stroke-width="2.8"/><path d="M-37 2C-30-14 30-14 37 2 38 20 36 40 28 52L-24 58C-34 44-38 22-37 2Z" fill="${SK}"/>` +
    `<path d="M-24 14C-10 24 12 22 26 8M-18 36C-8 24-6 10-22-2" fill="none" stroke="#E7A78B" stroke-width="2.6"/></g>`;
  // pinch: أطراف الأصابع على (0,0)
  return `<g stroke-linecap="round" stroke-linejoin="round">` + finger('M74 100L104 158', 44) +
    `<path d="M80 152L122 130" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="butt"/><path d="M81 151L121 131" stroke="#FF8FAB" stroke-width="8.5" fill="none" stroke-linecap="butt"/>` +
    sleeve('M104 158L190 330', c) + `<path d="M72 170L134 138L143 154L80 187Z" fill="${c2}" stroke="${INK}" stroke-width="3"/>` +
    finger('M96 84C104 62 98 48 82 46', 18) + nail(76, 44, -78, .85) + finger('M88 74C90 48 80 34 62 34', 19) + nail(55, 33, -80, .9) + finger('M78 66C76 38 62 24 42 24', 19) + nail(35, 23, -80, .92) +
    `<path d="M40 70C46 48 76 46 94 66 108 84 106 112 90 122 72 132 48 122 42 104 38 92 36 82 40 70Z" fill="${SK}" stroke="${INK}" stroke-width="2.8"/>` +
    finger('M62 74C52 40 34 18 12 6', 19) + nail(6, 2, -60) + finger('M50 96C30 78 16 50 6 22', 20) + nail(3, 14, -22) +
    `<path d="M58 70C62 60 78 60 88 72L84 104C70 110 56 104 52 94Z" fill="${SK}"/></g>`;
}

// ---------- الشخصيات 2D ----------
export function bobo(mood = 'idle') {
  const puff = mood === 'puff', eye = (x) => mood === 'happy' ? L(`M${x - 11}-124Q${x}-137 ${x + 11}-124`, 5) : mood === 'eat' ? L(`M${x - 10}-126Q${x}-117 ${x + 10}-126`, 5) :
    `<circle cx="${x}" cy="-126" r="17" fill="#fff"/><g ${N}><circle cx="${x + (x < 0 ? 3 : -3)}" cy="-125" r="9.5" fill="#35202A"/><circle cx="${x + (x < 0 ? 6 : 0)}" cy="-129" r="3.4" fill="#fff"/></g>` + (puff ? L(x < 0 ? 'M-44-147L-9-135' : 'M44-147L9-135', 6) : '');
  return wrap(`<g class="b-tail">` + F('M-10-20C-22 6-18 30-8 34 0 30 0 30 0 30S0 30 8 34C18 30 22 6 10-20Z', '#E8476F') + L('M0-10V28', 2.4) + '</g>' +
    L('M-14-2V12M-20 13H-8M14-2V12M8 13H20', 5, '#E88A3A') +
    F('M0-162C40-162 58-134 54-104 62-72 58-34 38-14 22 0-22 0-38-14-58-34-62-72-54-104-58-134-40-162 0-162Z', '#F9A0B8') +
    F('M0-88C28-88 38-62 34-40 30-18 16-8 0-8S-30-18-34-40C-38-62-28-88 0-88Z', '#FFFFFF', N) +
    `<g class="b-crest">` + F('M-6-158C-26-172-22-190-14-194-8-186-2-174-2-160Z', '#FF9DB3') + F('M6-158C26-172 22-190 14-194 8-186 2-174 2-160Z', '#FF9DB3') + F('M0-156C-13-176-9-200 0-206 9-200 13-176 0-156Z', '#E8476F') + '</g>' +
    `<g class="b-wing-l">` + F('M-50-92C-72-78-78-44-62-26-50-32-40-50-40-72Z', '#E8476F') + F('M-62-26C-60-40-52-52-44-58', '#fff', 'fill-opacity="0" stroke-width="2.4"') + '</g>' + `<g class="b-wing-r">` + F('M50-92C72-78 78-44 62-26 50-32 40-50 40-72Z', '#E8476F') + F('M62-26C60-40 52-52 44-58', '#fff', 'fill-opacity="0" stroke-width="2.4"') + '</g>' +
    `<g class="b-face">` + (puff ? `<circle cx="-40" cy="-101" r="21" fill="#FF8C8C"/><circle cx="40" cy="-101" r="21" fill="#FF8C8C"/>` : `<g fill="#FFB08A" ${N}><ellipse cx="-39" cy="-104" rx="9" ry="6.5"/><ellipse cx="39" cy="-104" rx="9" ry="6.5"/></g>`) + eye(-21) + eye(21) +
    F('M0-124C12-124 16-114 13-104 11-95 5-88 0-86-5-88-11-95-13-104-16-114-12-124 0-124Z', '#FFC65C') + (mood === 'talk' ? F('M-8-92C-4-84 4-84 8-92L4-76H-4Z', '#D9475F') : '') + L('M-6-108V-107M6-108V-107', 3.4) + '</g>');
}

export function maryam(outfit = 'pink', mood = 'smile') {
  const [c, c2, str] = outfit === 'black' ? ['#3B3543', '#55505F', '#F583A0'] : ['#F791AD', '#FFB9CA', '#fff'], H = '#2A1F2A', H2 = '#5B4656';
  return wrap(F('M0-130C-60-134-72-92-72-66-74-46-88-34-84-12-82 10-66 12-58 6-44 20-20 14 0 14S44 20 58 6C66 12 82 10 84-12 88-34 74-46 72-66 72-92 60-134 0-130Z', H) +
    F('M-58 40C-60-4-34-18 0-18S60-4 58 40Z', c) + F('M-12-34H12V-14C12-4-12-4-12-14Z', '#F3C0A6') + F('M-34-12C-24-22-14-14 0-10 14-14 24-22 34-12 26 6 12 8 0 8S-26 6-34-12Z', c2) + L('M-13 6V28M13 6V28', 3.4, str) + L('M-11-14Q0-4 11-14', 2, '#D9A032') +
    F('M0-128C34-128 46-102 44-78 42-50 22-32 0-32S-42-50-44-78C-46-102-34-128 0-128Z', '#FBD9C4') +
    `<g ${N}><ellipse cx="-27" cy="-62" rx="9.5" ry="6" fill="#F48AA0" opacity=".6"/><ellipse cx="27" cy="-62" rx="9.5" ry="6" fill="#F48AA0" opacity=".6"/></g>` +
    [-1, 1].map(s => `<g transform="scale(${s} 1)"><path d="M10-95Q22-101 33-95" fill="none" stroke-width="5" stroke="${H}"/>` + (mood === 'happy' ? L('M11-76Q20-88 30-76', 4.5, H) : `<ellipse cx="20" cy="-77" rx="8.6" ry="10.5" fill="#3B2015" ${N}/><ellipse cx="20" cy="-72" rx="5" ry="4.4" fill="#7A4A2E" ${N}/><circle cx="${20 + s * 2.6}" cy="-81" r="3.1" fill="#fff" ${N}/><path d="M10-83Q19-93 30-84L35-88" fill="none" stroke-width="4" stroke="${H}"/>`) + '</g>').join('') +
    L('M-3-63Q0-61 3-63', 2.6, '#DB9A80') + (mood === 'happy' ? F('M-10-54Q0-52 10-54 7-42 0-42T-10-54Z', '#D64A62') : L('M-10-53Q0-45 10-53', 4, '#D64A62')) +
    F('M2-130C-36-138-62-112-58-76-56-60-58-44-66-30-44-34-42-60-42-72-40-92-22-104 2-118Z', H) + F('M-2-130C36-138 62-112 58-76 56-60 58-44 66-30 44-34 42-60 42-72 40-92 22-104-2-118Z', H) +
    L('M-46-104C-36-118-20-122-8-122M46-104C36-118 20-122 8-122', 4, H2) + L('M-68-26C-72-12-68-4-62 0M68-26C72-12 68-4 62 0', 3, H2) + `<circle cx="-44" cy="-56" r="2.6" fill="#F2C14E" stroke-width="1.6"/><circle cx="44" cy="-56" r="2.6" fill="#F2C14E" stroke-width="1.6"/>`);
}
export function doody() {
  return wrap(F('M-58 40C-60-6-34-22 0-22S60-6 58 40Z', '#F4F7FF') + F('M-34-14C-20-2 20-2 34-14L30-30H-30Z', '#7F9BE0') + `<g ${N} transform="translate(0 22) scale(.62)">${heart()}</g>` +
    `<circle cy="-80" r="58" fill="#E3F3FF"/>` + F('M0-124C30-124 40-102 38-78 36-54 20-40 0-40S-36-54-38-78C-40-102-30-124 0-124Z', '#FBD9C4') + F('M-40-84C-46-122-18-132 4-130 32-130 46-112 40-84 34-96 30-104 18-106-2-100-24-104-32-100-36-96-38-90-40-84Z', '#2B2028') +
    `<g ${N}><ellipse cx="-14" cy="-78" rx="6" ry="8" fill="#2B1810"/><ellipse cx="14" cy="-78" rx="6" ry="8" fill="#2B1810"/><circle cx="-12" cy="-81" r="2.2" fill="#fff"/><circle cx="16" cy="-81" r="2.2" fill="#fff"/><ellipse cx="-24" cy="-65" rx="7" ry="4" fill="#F9A9A0"/><ellipse cx="24" cy="-65" rx="7" ry="4" fill="#F9A9A0"/></g>` + L('M-20-92Q-14-96-8-93M8-93Q14-96 20-92', 4.4, '#2B2028') + L('M-9-59Q0-50 9-59', 3.6, '#B8455A') +
    `<circle cy="-80" r="58" fill="none" stroke="#fff" stroke-width="9"/><circle cy="-80" r="62.5" fill="none"/><circle cy="-80" r="53.5" fill="none" stroke-width="2"/>` + `<path d="M-38-108Q-28-124-10-128" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/>`);
}
export function mishmish() { // القطة الجارة
  return wrap(F('M-54 40C-58-14-32-32 0-32S58-14 54 40Z', '#A9C8F0') + F('M-50-96L-46-138-18-118ZM50-96L46-138 18-118Z', '#FFC58A') + F('M0-124C38-124 56-98 54-72 52-40 28-26 0-26S-52-40-54-72C-56-98-38-124 0-124Z', '#FFD9AE') + F('M-16-123L-10-104 0-122 10-104 16-123Z', '#F2A55E', 'stroke-width="2.4"') +
    `<g ${N}><ellipse cx="0" cy="-54" rx="24" ry="17" fill="#fff"/><ellipse cx="-34" cy="-58" rx="8" ry="5" fill="#F9A9A0"/><ellipse cx="34" cy="-58" rx="8" ry="5" fill="#F9A9A0"/></g>` + [-1, 1].map(s => `<ellipse cx="${s * 22}" cy="-78" rx="8" ry="10" fill="#4C8A6E" ${N}/><circle cx="${s * 22 + 2}" cy="-82" r="3" fill="#fff" ${N}/>` + L(`M${s * 13}-88Q${s * 24}-94 ${s * 36}-86`, 3.6) + L(`M${s * 40}-54L${s * 62}-58M${s * 40}-48L${s * 60}-46`, 2.4)).join('') +
    F('M-6-62H6L0-55Z', '#E8708A') + L('M0-55V-50M-9-50Q-4-44 0-50 4-44 9-50', 3) + F('M-18-22L0-13 18-22 14-3 0-11-14-3Z', '#FFD35C'));
}
export function malak() {
  return wrap(L('M-12 26V38M-20 39H-6M12 26V38M6 39H20', 4, '#E88A3A') + F('M0-108C28-108 38-88 34-68 52-56 56-28 44-6 32 28-32 28-44-6-56-28-52-56-34-68-38-88-28-108 0-108Z', '#FFDC6E') + F('M-46-34C-62-30-62-10-48-6M46-34C62-30 62-10 48-6', '#FBC542') +
    `<g ${N}><circle cx="-14" cy="-78" r="6.4" fill="#35202A"/><circle cx="14" cy="-78" r="6.4" fill="#35202A"/><circle cx="-12" cy="-80.5" r="2.2" fill="#fff"/><circle cx="16" cy="-80.5" r="2.2" fill="#fff"/><ellipse cx="-24" cy="-67" rx="7" ry="4.4" fill="#FFA98C"/><ellipse cx="24" cy="-67" rx="7" ry="4.4" fill="#FFA98C"/></g>` + F('M-8-70H8L0-59Z', '#F2934A') + F('M0-108C-18-124-28-114-24-102-16-98-6-102 0-108ZM0-108C18-124 28-114 24-102 16-98 6-102 0-108Z', '#F0708F') + `<circle cy="-108" r="5" fill="#E8476F"/>`);
}
export const portraits = { bobo: () => bobo('talk'), puff: () => bobo('puff'), happy: () => bobo('happy'), maryam: o => maryam(o), doody, mishmish, malak };
export const faceBox = { bobo: '-75 -212 150 150', puff: '-75 -212 150 150', happy: '-75 -212 150 150', maryam: '-80 -142 160 160', doody: '-78 -150 156 156', mishmish: '-74 -146 148 148', malak: '-68 -128 136 136' };

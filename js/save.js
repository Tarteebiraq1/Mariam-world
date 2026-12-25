// حفظ التقدم بنفس الموبايل. أي تحديث للعبة يحافظ على القديم ويكمل الناقص من BASE.
const KEY = 'mariam-world';
const BASE = { v: 1, woke: false, stage: 0, asked: false, pending: -1, basket: {}, cooks: 0, ans: [], qDay: '', qToday: 0, house: {}, news: [], read: [], badge: false, deco: {}, outfit: 'pink', sound: true, party: '', daily: null, ended: false };
const clean = o => ({ ...structuredClone(BASE), ...(o && typeof o === 'object' && !Array.isArray(o) ? o : {}) });
function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return clean(); } }
export const save = load();
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); return true; } catch { return false; } }
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))), dec = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
export const exportCode = () => 'MW1.' + enc(JSON.stringify(save));
export function importCode(code) { // يرجع true إذا الكود صحيح
  try {
    const t = code.trim(); if (!t.startsWith('MW1.')) return false; const o = JSON.parse(dec(t.slice(4)));
    if (o?.v !== 1 || !Number.isInteger(o.stage) || o.stage < 0 || o.stage > 5) return false;
    for (const k in BASE) if (k in o && BASE[k] !== null && (typeof o[k] !== typeof BASE[k] || Array.isArray(o[k]) !== Array.isArray(BASE[k]))) return false;
    Object.assign(save, clean(o)); return store();
  } catch { return false; }
}
const q = new URLSearchParams(location.search).get('day'); // للتجربة: ?day=08-04
export function today() { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${/^\d\d-\d\d$/.test(q || '') ? q : p(d.getMonth() + 1) + '-' + p(d.getDate())}`; }

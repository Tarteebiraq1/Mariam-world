// فحص المحتوى قبل أي رفع: node tools/check.mjs
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { recipes, ingredients, harvest } from '../content/recipes.js';
import { stars, finale } from '../content/letters.js';
import { questions } from '../content/questions.js';
import * as bobo from '../content/bobo.js';
import { hoodies, hats } from '../content/looks.js';
import { news } from '../content/news.js';
import { days } from '../content/days.js';
const uniq = (a, n) => assert.equal(new Set(a).size, a.length, 'id مكرر بـ ' + n);
uniq(questions.map(q => q.id), 'questions'); uniq(news.map(n => n.id), 'news'); uniq(stars.map(s => s.id), 'stars');
assert.equal(recipes.length, 5); assert.equal(stars.length, 8); assert.ok(finale.line);
for (const r of recipes) { assert.ok(r.name && r.order && r.bloom, r.id); for (const k in r.need) assert.ok(ingredients[k], `${r.id}: ${k}`); assert.ok(stars.some(s => s.id === r.id), 'نجمة ناقصة: ' + r.id); }
for (const q of questions) { assert.ok(q.q && q.say && q.a.length >= 2, 'سؤال ناقص: ' + q.id); if ('right' in q) assert.ok(q.a[q.right], 'right غلط: ' + q.id); }
for (const n of news) assert.ok(n.id && n.text); for (const d in days) assert.match(d, /^\d\d-\d\d$/);
const ui = n => assert.ok(existsSync(new URL(`../assets/ui/${n}.webp`, import.meta.url)), 'صورة ناقصة: ' + n);
for (const k in ingredients) { ui(k); assert.ok(['pull', 'shake', 'reap', 'tap'].includes(harvest[k]?.[0]) && harvest[k][1], 'قطف ناقص: ' + k); }
recipes.forEach(r => ui('dish-' + r.id)); Object.keys(hats).forEach(h => ui('hat-' + h)); for (const [n, need] of Object.values({ ...hoodies, ...hats })) assert.ok(n && need >= 0);
// الدلع بس لدودي: بوبو والباقين يحترموها
const pet = /بيبي|باباتي|مريمي/, not = (who, t) => assert.ok(!pet.test(t) || t.includes('دودي'), `الدلع بس لدودي، مو ${who}: ${t}`);
[...bobo.hello, ...bobo.chatter, ...questions.map(q => q.say)].forEach(t => not('بوبو', t)); [...bobo.jealousy, ...bobo.malak.intro, ...bobo.malak.outro, ...['meet', 'face', 'hand', 'thanks', 'before', 'after'].flatMap(k => finale[k])].forEach(([who, t]) => who !== 'doody' && not(who, t));
console.log(`تمام: ${questions.length} سؤال، ${stars.length} نجوم، ${news.length} رسائل جديدة`);

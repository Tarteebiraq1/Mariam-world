// فحص المحتوى قبل أي رفع: node tools/check.mjs
import assert from 'node:assert/strict';
import { recipes, ingredients } from '../content/recipes.js';
import { stars, finale } from '../content/letters.js';
import { questions } from '../content/questions.js';
import { news } from '../content/news.js';
import { days } from '../content/days.js';
const uniq = (a, n) => assert.equal(new Set(a).size, a.length, 'id مكرر بـ ' + n);
uniq(questions.map(q => q.id), 'questions'); uniq(news.map(n => n.id), 'news'); uniq(stars.map(s => s.id), 'stars');
assert.equal(recipes.length, 5); assert.equal(stars.length, 8); assert.ok(finale.line);
for (const r of recipes) { assert.ok(r.name && r.order && r.bloom, r.id); for (const k in r.need) assert.ok(ingredients[k], `${r.id}: ${k}`); assert.ok(stars.some(s => s.id === r.id), 'نجمة ناقصة: ' + r.id); }
for (const q of questions) { assert.ok(q.q && q.say && q.a.length >= 2, 'سؤال ناقص: ' + q.id); if ('right' in q) assert.ok(q.a[q.right], 'right غلط: ' + q.id); }
for (const n of news) assert.ok(n.id && n.text); for (const d in days) assert.match(d, /^\d\d-\d\d$/);
console.log(`تمام: ${questions.length} سؤال، ${stars.length} نجوم، ${news.length} رسائل جديدة`);

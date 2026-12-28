import test from 'node:test';
import assert from 'node:assert/strict';
import { allTemplates, createQuestion, questionFromId, templatesFor, TOPICS } from '../js/content/index.js';
import { fanFigure, NETS } from '../js/content/templates/puzzles.js';

const SEEDS = 250;
const BAD = /undefined|NaN|\[object Object\]|Infinity/;

function* everyQuestion() {
  for (const t of allTemplates()) {
    for (const [g, pts] of Object.entries(t.levels)) {
      for (const p of pts) {
        const n = t.id.startsWith('pz.') ? 20 : SEEDS;
        for (let s = 1; s <= n; s++) yield { t, q: createQuestion(t.id, s, Number(g), p) };
      }
    }
  }
}

test('every template builds valid 5-choice questions for every grade and point level', () => {
  let count = 0;
  for (const { t, q } of everyQuestion()) {
    count++;
    const where = `${q.id}`;
    assert.equal(q.choices.length, 5, `${where}: 5 choices`);
    assert.ok(q.answer >= 0 && q.answer < 5, `${where}: answer index`);
    const keys = q.choices.map((c) => c.text ?? c.svg);
    assert.equal(new Set(keys).size, 5, `${where}: choices must be distinct: ${keys.join(' | ')}`);
    assert.ok(!BAD.test(q.prompt), `${where}: prompt has a bad value: ${q.prompt}`);
    assert.ok(!BAD.test(q.why), `${where}: explanation has a bad value: ${q.why}`);
    assert.ok(q.hints.length >= 2 && q.hints.every((h) => h && !BAD.test(h)), `${where}: hints`);
    for (const c of q.choices) assert.ok(!BAD.test(c.text ?? '') && !BAD.test(c.speech ?? ''), `${where}: choice text`);
    if (q.figure) assert.ok(q.figure.includes('<svg') && !/NaN|undefined/.test(q.figure), `${where}: figure`);
    assert.ok(TOPICS.some((x) => x.id === t.topic), `${where}: topic`);
  }
  assert.ok(count > 10000, `built ${count} questions`);
});

test('answer letters are balanced (no "always B or C")', () => {
  const pos = [0, 0, 0, 0, 0];
  let n = 0;
  for (const { q } of everyQuestion()) { pos[q.answer]++; n++; }
  const share = pos.map((x) => x / n);
  for (const [i, s] of share.entries()) assert.ok(s > 0.14 && s < 0.26, `letter ${'ABCDE'[i]} is ${(s * 100).toFixed(1)}% of answers: ${share.map((x) => (x * 100).toFixed(1)).join(', ')}`);
});

test('ids rebuild the exact same question', () => {
  for (const t of allTemplates()) {
    const [g, pts] = Object.entries(t.levels)[0];
    const q = createQuestion(t.id, 12345, Number(g), pts[0]);
    const again = questionFromId(q.id);
    assert.deepEqual(again, q);
  }
});

test('enough variety for a full mock contest at every grade (8 different templates per point level)', () => {
  for (const grade of [1, 2]) {
    for (const points of [3, 4, 5]) {
      const ts = templatesFor({ grade, points });
      assert.ok(ts.length >= 8, `grade ${grade}, ${points}-point: only ${ts.length} templates`);
    }
    for (const topic of TOPICS) {
      assert.ok(allTemplates().some((t) => t.topic === topic.id && t.levels[grade]), `grade ${grade} has no ${topic.id} questions`);
    }
  }
});

test('hand-checked puzzle answers', () => {
  // triangle fans: k lines from the apex make C(k+2, 2) triangles
  for (const [id, k] of [['pz.fan1', 1], ['pz.fan2', 2], ['pz.fan3', 3]]) {
    const t = allTemplates().find((x) => x.id === id).make();
    assert.equal(t.answer, ((k + 2) * (k + 1)) / 2);
    assert.ok(fanFigure(k).split('<line').length - 1 === k);
  }
  const net = allTemplates().find((x) => x.id === 'pz.net').make();
  assert.deepEqual(net.answer, NETS.cross);
  // squares in a grid
  const q = createQuestion('sh.squares', 7, 2, 5);
  assert.ok([14, 11, 20].includes(Number(q.choices[q.answer].text)));
});
